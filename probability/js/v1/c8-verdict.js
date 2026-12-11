/* =========================================================
   《偶然》卷一 · 第八章 存疑（终章：被标记的作文）
   ---------------------------------------------------------
   幕表：
    1 dossier   · story              · 再看一次红灯
    2 one       · lesson             · 一个红灯                     （揭晓 v1.flagged.post）
    3 three     · lesson（两节）     · 三个红灯                     → 卡 o8-dep（揭晓 v1.flagged.three、v1.indep.three）
      film      · film               · 长镜头：两种三个红灯（js/v1/films/f8-verdict.js，插在 three 之后）
    4 who       · lesson             · 换一个写作者                 （猜 v1.verdict.who）
    5 bound     · proof              · 红灯越多，越像 AI 写的吗
    6 collins   · case · 法律        · 人民诉柯林斯                 → 卡 o8-collins（猜 v1.verdict.collins）
    7 clark2    · case · 法律        · 萨莉·克拉克案的复盘
    8 policy    · world · 教育       · 学校怎么用检测器
    9 trial     · boss（3 星）       · 终章试炼
   10 epilogue  · story              · 存疑（纸带、"存疑"印章）     → 卡 o8-verdict
   11 milestone · reward             · 里程碑：存疑
   终极问题：先验 20% → 1 个红灯 41.9%；3 个红灯若独立 85.8%，相依模型（示意）57.9%；
             非母语写作者 1 个红灯 9.6%、3 个红灯 6.8%。所有数字由 PR 实时算出。
   规格见 ouran/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   长镜头要用的几个小工具挂在 window.O8Verdict 上。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const DET = PR.DET, LH = PR.LATENT.human, LAI = PR.LATENT.ai, LNN = PR.LATENT.nonnative;
  const PRIOR = 0.2;
  const LR1 = DET.tpr / DET.fpr;
  /** 一个红灯后的后验 */
  const post1 = (prior, human) => PR.bayes(prior, DET.tpr, human ? PR.allFlag(human, 1) : DET.fpr);
  /** k 个红灯，若独立 */
  const postInd = (prior, k) => PR.bayes(prior, Math.pow(DET.tpr, k), Math.pow(DET.fpr, k));
  /** k 个红灯，相依的示意模型（人写时按 human，默认 PR.LATENT.human） */
  const postDep = (prior, k, human) => PR.bayes(prior, PR.allFlag(LAI, k), PR.allFlag(human || LH, k));
  const lrDep = (k, human) => PR.allFlag(LAI, k) / PR.allFlag(human || LH, k);
  const pc = (x, d = 1) => PR.pct(x, d);
  const pt = (x, d = 1) => PR.pctTex(x, d);
  const f2 = x => U.fmt(x, 2, { fixed: true });
  const f3 = x => U.fmt(x, 3, { fixed: true });
  const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = n => (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map(d => SUPD[+d]).join('');
  /** 7.3×10⁷ 这样的纯文本科学计数法 */
  const sciTxt = x => { const e = Math.floor(Math.log10(x)); const m = x / Math.pow(10, e); return (Math.abs(m - 1) < 0.05 ? '' : U.fmt(m, 1) + '×') + '10' + sup(e); };

  /* ---------- 直觉记录：揭晓别的章节里锁定的猜测 ---------- */
  const guessOf = id => { const S = Book.data(); return (S.guesses && S.guesses[id]) || null; };
  const pctScale = g => !!(g && g.scale && g.scale[1] > 1.5);          // 刻度是 0–100（百分数）还是 0–1
  const inUnits = (g, x) => (pctScale(g) ? x * 100 : x);
  const showV = (g, v) => (typeof v !== 'number' ? String(v) : pctScale(g) ? U.fmt(v, 0) + '%' : PR.pct(v, v < 0.1 ? 1 : 0));
  /** 揭晓：返回一段 md（你的猜测 vs 真相）。force：总是写入 truth；否则只在没有 truth 时补上 */
  function revealGuess(ctx, id, truth, o = {}) {
    const g = guessOf(id);
    if (!g) return o.none || '（你没有在' + (o.where || '前面') + '锁定这个猜测。）';
    if (!g.scale) { PR.reveal(ctx, id); return '你在' + (o.where || '前面') + '选的是：' + U.md(String(g.v)) + '。真相：' + pc(truth) + '。'; }
    let t = inUnits(g, truth);
    if (!o.force && g.truth != null) { t = g.truth; PR.reveal(ctx, id); }      // 别处存好的真值：只解除 defer
    else PR.reveal(ctx, id, t);
    const gap = Math.abs(g.v - t) / ((g.scale[1] - g.scale[0]) || 1);
    return '你在' + (o.where || '前面') + '的猜测：{s|' + showV(g, g.v) + '}；真相：{a|' + showV(g, t) + '}。' +
      (gap < 0.06 ? '很准。' : g.v > t ? '你猜高了——红灯给人的确定感，比它真正提供的证据多。' : '你猜低了。');
  }

  /** 第六章的 v1.indep.three 问的若是"被冤枉"（仍是人写）的概率，真相取 1 − 后验 */
  const indepWronged = () => { const g = guessOf('v1.indep.three'); return !!(g && /冤|人写|无辜/.test(String(g.label || ''))); };
  /** 终章的三处揭晓（序章两题、第六章一题）；里程碑画直觉记录之前再补一次，保证 defer 都已解除 */
  function revealAll(ctx) {
    const t3 = postDep(PRIOR, 3);
    revealGuess(ctx, 'v1.flagged.post', post1(PRIOR), { force: true });
    revealGuess(ctx, 'v1.flagged.three', t3, { force: true });
    revealGuess(ctx, 'v1.indep.three', indepWronged() ? 1 - t3 : t3);
  }

  /* ---------- 样式 ---------- */
  if (!document.getElementById('css-o8-verdict')) {
    document.head.appendChild(el('style', {
      id: 'css-o8-verdict', text: `
.v8-keys { grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 5px; }
.v8-keys .ck { font-size: 13px; }
.v8-keys .ck.v8-wide { grid-column: span 2; letter-spacing: .06em; font-family: var(--sans); }
.v8-keys .ck.v8-fresh { animation: v8-lit 1.8s var(--ease) both; }
@keyframes v8-lit {
  0% { transform: scale(1); }
  28% { transform: scale(1.18); box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 30%, transparent), 0 0 42px color-mix(in srgb, var(--accent) 90%, transparent); }
  100% { transform: none; }
}
@media (max-width: 560px) { .calc-keys.v8-keys { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
.tape.v8-tape { max-height: 206px; }
.v8-tape .tp-line:not(.tp-x) { grid-template-columns: 40px minmax(0, 1fr) auto; }
.v8-tape .tp-t { color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; }
.v8-tape .tp-s { color: var(--ink); }
.v8-tape .tp-line.v8-a .tp-s, .v8-tape .tp-line.v8-a .tp-k { color: var(--accent); }
.v8-tape .tp-line.v8-b .tp-s, .v8-tape .tp-line.v8-b .tp-k { color: var(--green); }
.v8-tape .tp-line.v8-p .tp-s, .v8-tape .tp-line.v8-p .tp-k { color: var(--blue); }
.v8-tape .tp-line.v8-e .tp-s, .v8-tape .tp-line.v8-e .tp-k { color: var(--violet); }
.v8-trial-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 18px 0; }
.v8-trial-body { padding: 14px 18px 18px; }
.v8-trial-body .num-input { margin-top: 6px; }
.v8-boon-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
.v8-boon { text-align: left; padding: 16px; border: 1px solid var(--rule); border-radius: 12px; background: var(--panel); cursor: pointer; font: inherit; color: var(--ink-2); transition: border-color .15s, transform .08s; }
.v8-boon:hover:not(:disabled) { border-color: var(--gold); }
.v8-boon:disabled { opacity: .45; cursor: not-allowed; }
.v8-boon b { display: block; font: 700 16px/1.5 var(--serif); color: var(--ink); margin-bottom: 4px; }
.v8-boon svg.ic { width: 15px; height: 15px; vertical-align: -2px; }
.v8-feat { display: flex; flex-wrap: wrap; gap: 6px; }
.v8-feat button.on { border-color: var(--gold); color: var(--ink); }
@media (max-width: 640px) {
  .v8-boon-row { grid-template-columns: 1fr; }
  .tape.v8-tape { margin: 8px 8px 0; font-size: 11px; }
  .v8-tape .tp-line { gap: 6px; padding: 3px 6px; }
  .v8-tape .tp-line:not(.tp-x) { grid-template-columns: 30px minmax(0, 1fr) auto; }
}
`,
    }));
  }

  /* ---------- 小件 ---------- */
  /** 进度键：七块拼图 + "? 存疑" */
  function verdictKeys(lit) {
    const keys = el('div', { class: 'calc-keys v8-keys' });
    const vol = Book.volById('v1');
    ((vol && vol.quest) || []).forEach(q => {
      const last = q.ch === 'verdict';
      const on = last ? !!lit : true;
      keys.appendChild(el('span', { class: 'ck ' + (on ? 'lit' : 'off') + (last ? ' v8-wide' : ''), text: last ? q.key + ' 存疑' : q.key, dataset: { k: q.key }, title: q.title }));
    });
    return keys;
  }
  /**
   * 朱色印章"存疑"（像素坐标）：中心 (cx, cy)，边长 s；k ∈ [0,1] 盖下去的进度（0 = 只有虚线框）。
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
    // 朱底白字（阳刻的反面：阴刻），四周一道粗边
    rr(-s / 2, -s / 2, s, s, r); c.fillStyle = col; c.fill();
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = Theme.a(C().panel, 1);
    c.font = '900 ' + Math.round(s * 0.36) + 'px "Noto Serif SC", "Songti SC", serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    // 两字横排，左"存"右"疑"（现代读者的读法）
    c.fillText('存', -s * 0.2, 0);
    c.fillText('疑', s * 0.2, 0);
    c.lineWidth = s * 0.025; c.strokeStyle = Theme.a(C().panel, 1);
    rr(-s / 2 + s * 0.08, -s / 2 + s * 0.08, s * 0.84, s * 0.84, r * 0.6); c.stroke();
    // 斑驳：固定种子的小斑点（印泥没吃满的地方）
    const rg = PR.rng(880);
    for (let i = 0; i < 70; i++) {
      const x = (rg() - 0.5) * s, y = (rg() - 0.5) * s, rad = s * (0.004 + rg() * 0.016);
      c.globalAlpha = (0.25 + rg() * 0.5) * U.clamp(k * 2.2, 0, 1) * p.ga;
      c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    c.restore();
  }
  /** 1000 篇作文按"格"排好：[AI 报警][AI 不报警][人写 报警][人写 不报警]，返回 i → 'AB'|'AN'|'NB'|'NN' */
  function cells(nA, aB, hB, n = 1000) {
    return i => (i < nA ? (i < aB ? 'AB' : 'AN') : (i - nA < hB ? 'NB' : 'NN'));
  }
  /** PR.people 在小人很小时画成方块、不画描边：这里自己补一圈绿色的环 */
  function ringPeople(p, pos, pred, color, cols, rows) {
    const r = Math.max(2.2, Math.min(p.W * 0.96 / cols, p.H * 0.94 / rows) * 0.46);
    p.px(c => {
      c.strokeStyle = color; c.lineWidth = 1.1;
      pos.forEach(([x, y], i) => { if (!pred(i)) return; c.beginPath(); c.arc(p.X(x), p.Y(y), r, 0, Math.PI * 2); c.stroke(); });
    });
  }
  window.O8Verdict = { drawSeal, post1, postInd, postDep, lrDep };

  /* ---------- 公式卡 ---------- */
  Book.card({
    id: 'o8-dep', chapter: 'verdict', name: '相依证据：先找出类型再相乘',
    formula: 'P(\\cB{E_1E_2E_3}\\mid H)=\\sum_{t}P(t\\mid H)\\prod_{i=1}^{3}P(\\cB{E_i}\\mid t,H)',
    desc: '几个检测器的报警不独立时，不能直接把误报率相乘。先按看不见的"类型" $t$ 分开（全概率公式），类型内部才可以相乘。示意模型里，人写的作文被三个检测器都误报的概率是 ' + pc(PR.allFlag(LH, 3), 2) + '，不是 $0.09^3\\approx' + pc(Math.pow(DET.fpr, 3), 2).replace('%', '\\%') + '$。',
  });
  Book.card({
    id: 'o8-collins', chapter: 'verdict', name: '相乘之前先问独立',
    formula: 'P(A_1\\cap\\cdots\\cap A_n)=P(A_1)\\,P(A_2\\mid A_1)\\cdots P(A_n\\mid A_1\\cdots A_{n-1})',
    desc: '乘法公式永远成立；只有各事件相互独立时，条件才可以去掉，变成 $P(A_1)\\cdots P(A_n)$。人民诉柯林斯案（1968）：六个特征相乘得"1200 万分之一"，可特征并不独立，这个数也不是"他们无辜的概率"。',
  });
  Book.card({
    id: 'o8-verdict', chapter: 'verdict', name: '终极问题的答案：存疑',
    formula: '\\begin{aligned}P(\\cA{\\text{AI}}\\mid\\cB{1\\text{ 个红灯}})&\\approx' + pt(post1(PRIOR)) + '\\\\P(\\cA{\\text{AI}}\\mid\\cB{3\\text{ 个红灯}})&\\approx' + pt(postDep(PRIOR, 3)) + '\\ (\\text{若独立 }' + pt(postInd(PRIOR, 3)) + ')\\end{aligned}',
    desc: '先验 20%、真阳性 26%、假阳性 9%：似然比只有 ' + f2(LR1) + '，一个红灯后仍是人写的可能更大。三个红灯按相依的示意模型只到 ' + pc(postDep(PRIOR, 3)) + '；写作者是非母语者时只有 ' + pc(postDep(PRIOR, 3, LNN)) + '。检测分数是线索，不是判决。',
  });

  Book.chapter({
    id: "verdict",
    title: "存疑",
    subtitle: "终章：被标记的作文",
    blurb: "把整卷的工具合在一起：一个红灯、三个红灯，各意味着什么。",
    question: "把这一卷的工具全部用上：**被标记的作文，究竟该怎么判？**",
    outro: "",
    scenes: [
      /* ================= 1 叙事：再看一次红灯 ================= */
      {
        id: 'dossier', kind: 'story', title: '再看一次红灯',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到序章：你的作文被放进检测器，屏幕上亮起"可能是 AI 写的"。老师说：这个检测器只有 9% 的误报率。',
            '这个检测器的成绩单是真实的：OpenAI 在 2023 年 1 月 31 日发布自己的 AI 文本分类器时公布，AI 写的文本被它标出 {a|26%}，人写的文本被它误标 {p|9%}。同年 7 月 20 日，OpenAI 以准确率低为由下线了它。',
            '这一卷走了七章，每章给这桩案子添了一块拼图。右边是一千篇作文的**面积图**：横向切出两成"AI 写的"，竖向切出"报警"的部分。点一块拼图，看它在图上说了什么。',
            '这一章把七块拼图合在一起，回答三个问题：一个红灯说明多少？三个红灯呢？换一个写作者呢？',
          ]);
          const KEYS = [
            { k: 'Ω', ch: '第一章', cap: '**样本空间**：每篇作文落在四格之一：AI 写或人写 × 报警或不报警。每句话（"被标记了"、"是人写的"）都是其中几格组成的事件。' },
            { k: 'C', ch: '第二章', cap: '**数一数**：一千篇作文，按两成用了 AI、检出 26%、误报 9%：四格分别是 52、148、72、728 篇。' },
            { k: 'P', ch: '第三章', cap: '**频率**：26% 是"AI 写的文本里被标记的比例"，9% 是"人写的文本里被标记的比例"：在来源已知的文本上数出来的。' },
            { k: '∪', ch: '第四章', cap: '**或者**："报警" = "AI 写且报警"或"人写且报警"，两块互斥，面积相加：$0.052+0.072=0.124$。' },
            { k: '|', ch: '第五章', cap: '**知道了以后**：已知报警，绿色以外的部分压暗，绿色的条带成了新的整体。朱色只占其中 $52/124$。' },
            { k: '⊥', ch: '第六章', cap: '**独立吗**：若"报警"与"AI 写"独立，两列的绿色应一样高（虚线）。不一样高，检测器才有用。可几个检测器的**误报之间**也不独立。' },
            { k: '⇄', ch: '第七章', cap: '**倒过来**：$P(\\text{报警}\\mid\\text{人写})=9\\%$ 是竖着看蓝列；$P(\\text{人写}\\mid\\text{报警})$ 是横着看绿带，约 58%。' },
          ];
          let key = 'Ω';
          const N = 1000, pA = PRIOR, n = { AB: N * pA * DET.tpr, AN: N * pA * (1 - DET.tpr), NB: N * (1 - pA) * DET.fpr, NN: N * (1 - pA) * (1 - DET.fpr) };
          const F = W.figure(fig, { title: '一千篇作文的面积图', legend: [['accent', 'AI 写'], ['blue', '人写'], ['green', '报警']] });
          const p = new Plot(F.body, {
            xmin: -0.12, xmax: 1.12, ymin: -0.16, ymax: 1.1, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C();
              const hl = key === '∪' ? ['AB', 'NB'] : key === '|' ? ['AB'] : null;
              const R = PR.square(p, { pA, bA: DET.tpr, bN: DET.fpr, cond: key === '|' ? 'B' : null, hl });
              const mid = k => [R[k][0] + R[k][2] / 2, R[k][1] + R[k][3] / 2];
              const lab = (k, s, o = {}) => { const [x, y] = mid(k); p.label(s, x, y, Object.assign({ align: 'center', size: 12, color: c.ink, bg: true }, o)); };
              p.label('AI 写 20%', pA / 2, 1.04, { align: 'center', size: 12, color: c.accent });
              p.label('人写 80%', pA + (1 - pA) / 2, 1.04, { align: 'center', size: 12, color: c.blue });
              if (key === 'Ω') { lab('AB', 'AI·报警', { size: 11 }); lab('AN', 'AI·不报'); lab('NB', '人写·报警'); lab('NN', '人写·不报警'); }
              if (key === 'C') { lab('AB', '52'); lab('AN', '148'); lab('NB', '72'); lab('NN', '728'); }
              if (key === 'P') {
                p.measure(-0.05, 0, -0.05, DET.tpr, '26%', { color: c.green, label: { math: false, size: 12 } });
                p.measure(1.05, 0, 1.05, DET.fpr, '9%', { color: c.green, side: -1, label: { math: false, size: 12 } });
              }
              if (key === '∪') p.label('P(报警) = 0.052 + 0.072 = 0.124', 0.5, -0.08, { align: 'center', size: 12.5, color: c.green, mono: true });
              if (key === '|') { lab('AB', '52'); lab('NB', '72'); p.label('52 ÷ (52 + 72) = ' + pc(post1(pA)), 0.5, -0.08, { align: 'center', size: 12.5, color: c.accent, mono: true }); }
              if (key === '⊥') {
                p.seg(pA, DET.tpr, 1, DET.tpr, { color: c.green, width: 1.4, dash: [5, 4], glow: false });
                p.label('若独立：人写的也该有 26% 报警', 0.6, DET.tpr + 0.05, { align: 'center', size: 11.5, color: c.green });
              }
              if (key === '⇄') {
                p.arrow(0.6, 0.55, 0.6, 0.1, { color: c.blue, width: 1.6 });
                p.label('竖看：P(报警 | 人写) = 9%', 0.6, 0.62, { align: 'center', size: 12, color: c.blue, bg: true });
                p.arrow(0.03, -0.07, 0.95, -0.07, { color: c.green, width: 1.6 });
                p.label('横看：P(人写 | 报警) = ' + pc(1 - post1(pA)), 0.5, -0.12, { align: 'center', size: 12, color: c.green, bg: true });
              }
            },
          });
          const seg = W.seg(KEYS.map(o => ({ label: o.k, value: o.k })), { value: key, onChange: v => { key = v; upd(); p.request(); } });
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rK = W.readout('拼图', { parent: ro, color: 'gold' });
          const rV = W.readout('被标记的作文里 AI 写的', { parent: ro, color: 'accent' });
          rV.set(pc(post1(pA)));
          function upd() { const o = KEYS.find(x => x.k === key); rK.set(o.k + ' · ' + o.ch); F.setCaption(o.cap); }
          upd();
        },
      },

      /* ================= 2 讲解：一个红灯 ================= */
      {
        id: 'one', kind: 'lesson', title: '一个红灯',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '老师手里只有"误报 9%"。可他要回答的是：**这一篇**被标记的作文，是 AI 写的可能有多大？从"已知谁写的、报警的概率"倒推"已知报警、谁写的概率"，要把前七章的工具串起来。' });
          U.paras(text, [
            '先数一数（第二章）：设全班两成作文用了 AI。一千篇里，AI 写的 200 篇，被标记 $200\\times0.26=52$ 篇；人写的 800 篇，被误标 $800\\times0.09=72$ 篇。',
            '已知报警（第五章），只看被标记的 $52+72=124$ 篇：AI 写的占 $52/124\\approx' + pt(post1(PRIOR)) + '$。**一篇被标记的作文，更可能是人写的。**',
            '赔率的写法（第七章）一步到位：先验赔率 $0.2/0.8=0.25$，乘似然比 $0.26/0.09\\approx' + f2(LR1) + '$，得后验赔率 $\\approx' + f3(0.25 * LR1) + '$，换回概率正是 ' + pc(post1(PRIOR)) + '。',
          ]);
          W.keybox(text, {
            title: '一个红灯',
            tex: '\\underbrace{\\frac{P(\\cA{\\text{AI}}\\mid\\cB{\\text{报警}})}{P(\\text{人写}\\mid\\cB{\\text{报警}})}}_{\\text{后验赔率}}=\\underbrace{\\frac{P(\\cA{\\text{AI}})}{P(\\text{人写})}}_{\\text{先验赔率}}\\times\\underbrace{\\frac{0.26}{0.09}}_{\\text{似然比 }' + f2(LR1) + '}',
            note: '似然比只有 2.9：一个红灯让赔率变成原来的不到 3 倍。先验 20% 时，后验 42%。',
          });
          U.paras(text, [
            '拖动右边的滑块：班上用 AI 的比例越高，同一个红灯越可信；比例低时，红灯亮起的多半是被冤枉的人。**结论取决于先验**：检测器本身回答不了这个问题。',
          ]);
          W.reveal(text, {
            label: '揭晓序章的猜测',
            build(b) {
              U.paras(b, [revealGuess(ctx, 'v1.flagged.post', post1(PRIOR), { where: '序章', force: true }),
                '多数人的直觉落在 80% 到 90% 之间：把"人写的只有 9% 被误报"读成了"被标记的只有 9% 是人写的"。这正是第五章的那句话：$P(\\text{报警}\\mid\\text{人写})\\ne P(\\text{人写}\\mid\\text{报警})$。']);
            },
          });

          let prior = PRIOR;
          const counts = () => {
            const nA = Math.round(1000 * prior), aB = Math.round(nA * DET.tpr), hB = Math.round((1000 - nA) * DET.fpr);
            return { nA, aB, hB };
          };
          const F = W.figure(fig, { title: '一千篇作文', legend: [['accent', 'AI 写'], ['blue', '人写'], ['green', '被标记']] });
          const pp = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 250, axes: false, grid: false,
            draw(p) {
              const c = C(), { nA, aB, hB } = counts(), cl = cells(nA, aB, hB);
              const fl = i => { const k = cl(i); return k === 'AB' || k === 'NB'; };
              const pos = PR.people(p, { n: 1000, cols: 50, x0: 0.02, x1: 0.98, y0: 0.03, y1: 0.97,
                color: i => { const k = cl(i); return k[0] === 'A' ? (k === 'AB' ? c.accent : Theme.a(c.accent, 0.4)) : (k === 'NB' ? c.blue : Theme.a(c.blue, 0.3)); } });
              ringPeople(p, pos, fl, c.green, 50, 20);
            },
          });
          F.controls.append(W.slider({ label: '用了 AI 的比例', min: 0.01, max: 0.6, step: 0.01, value: prior, fmt: v => PR.pct(v, 0), color: 'accent', onInput: v => { prior = v; upd(); } }));
          const F2 = W.figure(fig, { title: '同一件事的概率树', legend: [['accent', 'AI 写'], ['blue', '人写'], ['green', '报警']] });
          const tp = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 210, axes: false, grid: false,
            draw(p) {
              const c = C();
              PR.tree(p, {
                x0: 0.04, x1: 0.98, y0: 0.06, y1: 0.94,
                root: { label: '', children: [
                  { label: 'AI 写', p: prior, color: c.accent, children: [{ label: '报警', p: DET.tpr, color: c.green }, { label: '不报警', p: 1 - DET.tpr, color: c.ink2 }] },
                  { label: '人写', p: 1 - prior, color: c.blue, children: [{ label: '报警', p: DET.fpr, color: c.green }, { label: '不报警', p: 1 - DET.fpr, color: c.ink2 }] },
                ] },
                fmt: q => U.fmt(q, 2),
                hl: path => path[path.length - 1].label === '报警',
                leaf: (path, q) => U.fmt(q, 3),
              });
            },
          });
          const ro = W.readouts(fig);
          const rA = W.readout('被标记 · AI 写', { parent: ro, color: 'accent' });
          const rH = W.readout('被标记 · 人写', { parent: ro, color: 'blue' });
          const rO = W.readout('后验赔率', { parent: ro });
          const rP = W.readout('P(AI | 红灯)', { parent: ro, color: 'green' });
          function upd() {
            const { aB, hB } = counts();
            rA.set(String(aB)); rH.set(String(hB));
            rO.set(f2(PR.odds(prior)) + ' × ' + f2(LR1) + ' = ' + f2(PR.odds(prior) * LR1));
            rP.set(pc(post1(prior)));
            F.setCaption('被标记的 ' + (aB + hB) + ' 篇里，AI 写的 ' + aB + ' 篇（' + pc(aB / Math.max(1, aB + hB)) + '）。');
            pp.request(); tp.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：三个红灯（两节） ================= */
      {
        id: 'three', kind: 'lesson', title: '三个红灯',
        render(body, ctx) {
          /* ---------- 第一节：若独立 ---------- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '一个红灯不够，老师又换了两个检测器，三个都报警了。三份证据能不能把似然比 2.9 **乘三次**？这取决于第六章的那个问题：它们的报警是不是相互独立。' });
          U.paras(s1.text, [
            '**若独立**（第六章）：三个都报警的概率，AI 写时是 $0.26^3$，人写时是 $0.09^3$。似然比 $' + f2(LR1) + '^3\\approx' + U.fmt(Math.pow(LR1, 3), 1) + '$，后验赔率 $0.25\\times' + U.fmt(Math.pow(LR1, 3), 1) + '\\approx' + f2(0.25 * Math.pow(LR1, 3)) + '$，后验 ' + pc(postInd(PRIOR, 3)) + '。',
            '这就是有人说"冤枉的可能只有万分之七"的来历：$0.09^3\\approx0.07\\%$。可这个数是 $P(\\text{三个都报警}\\mid\\text{人写})$，不是 $P(\\text{人写}\\mid\\text{三个都报警})$；而且它假设了独立。',
            '可第六章的梁伟欣等人的数据已经说明：检测器的误报会**扎堆**。若独立，7 个检测器全部误报应只有 3.2%，实际是 19.8%。右图里，蓝线是按扎堆的示意模型算的：同样三个红灯，只到 ' + pc(postDep(PRIOR, 3)) + '。',
          ]);
          W.reveal(s1.text, {
            label: '揭晓序章与第六章的猜测',
            build(b) {
              const t3 = postDep(PRIOR, 3);
              const wronged = indepWronged();
              U.paras(b, [
                revealGuess(ctx, 'v1.flagged.three', t3, { where: '序章', force: true }),
                revealGuess(ctx, 'v1.indep.three', wronged ? 1 - t3 : t3, { where: '第六章' }) + (wronged ? '（第六章问的是"被冤枉"的可能：三个都报警时仍是人写的概率，示意模型下约 ' + pc(1 - t3) + '。）' : ''),
                '若独立的 ' + pc(postInd(PRIOR, 3)) + ' 与相依模型的 ' + pc(t3) + ' 相差将近 30 个百分点：差别全在"能不能相乘"。',
              ]);
            },
          });
          let prior = PRIOR, kk = 3;
          const F = W.figure(s1.fig, { title: '红灯越多，后验越高？', legend: [['violet', '若独立（相乘）'], ['blue', '相依（示意模型）']] });
          const p1 = new Plot(F.body, {
            xmin: -0.4, xmax: 5.5, ymin: -0.06, ymax: 1.08, height: 280, xstep: 1, ystep: 0.25, xlabel: '红灯数 k', ylabel: '',
            yfmt: y => PR.pct(y, 0), xfmt: x => String(x),
            draw(p) {
              const c = C();
              const ind = [], dep = [];
              for (let k = 0; k <= 5; k++) { ind.push([k, postInd(prior, k)]); dep.push([k, postDep(prior, k)]); }
              p.path(ind, { color: c.violet, width: 2.2 });
              p.path(dep, { color: c.blue, width: 2.2 });
              ind.forEach(([x, y]) => p.dot(x, y, { r: x === kk ? 6 : 3.5, color: c.violet, glow: x === kk }));
              dep.forEach(([x, y]) => p.dot(x, y, { r: x === kk ? 6 : 3.5, color: c.blue, glow: x === kk }));
              p.vline(kk, { color: c.gold, alpha: 0.6 });
              p.label(pc(postInd(prior, kk)), kk, postInd(prior, kk), { dx: 10, dy: -12, size: 12, color: c.violet, bg: true });
              p.label(pc(postDep(prior, kk)), kk, postDep(prior, kk), { dx: 10, dy: 12, size: 12, color: c.blue, bg: true });
            },
          });
          F.controls.append(
            W.slider({ label: '红灯数 $k$', min: 0, max: 5, step: 1, value: kk, color: 'green', onInput: v => { kk = Math.round(v); upd(); } }),
            W.slider({ label: '先验', min: 0.05, max: 0.6, step: 0.01, value: prior, fmt: v => PR.pct(v, 0), color: 'accent', onInput: v => { prior = v; upd(); } }));
          const ro = W.readouts(s1.fig);
          const rI = W.readout('若独立', { parent: ro, color: 'violet' });
          const rD = W.readout('相依（示意）', { parent: ro, color: 'blue' });
          const rL = W.readout('似然比：独立 / 相依', { parent: ro });
          function upd() {
            rI.set(pc(postInd(prior, kk))); rD.set(pc(postDep(prior, kk)));
            rL.set(U.fmt(Math.pow(LR1, kk), 1) + ' / ' + U.fmt(lrDep(kk), 1));
            p1.request();
          }
          upd();

          /* ---------- 第二节：给定类型后独立 ---------- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '**为什么会扎堆？** 检测器大多看同一类线索：用词是否规整、句子是否"可预测"。一篇写得规整的人写作文，骗过了一个检测器，多半也骗得过另一个。',
            '示意模型这样刻画它：每篇文本有一个**看不见的类型**。人写的作文里 {p|15%} 是"规整型"，每个检测器对它报警的概率是 50%；其余的只有 ' + pc(LH.b) + '。总误报率仍是 $0.15\\times0.5+0.85\\times' + f3(LH.b) + '=9\\%$。AI 写的文本也这样分成两类，总检出率仍是 26%。',
            '**给定类型之后**，三个检测器互不影响，可以相乘；**不给定类型时**，它们正相关：已知一篇人写的作文被第一个误报了，第二个也误报的概率从 9% 升到 $' + pt(PR.allFlag(LH, 2) / PR.allFlag(LH, 1)) + '$。',
          ]);
          W.keybox(s2.text, {
            title: '相依证据：先按类型分开，再相乘',
            tex: 'P(\\cB{E_1E_2E_3}\\mid\\text{人写})=\\underbrace{0.15\\times0.5^3}_{\\text{规整型}}+\\underbrace{0.85\\times' + f3(LH.b) + '^3}_{\\text{其余}}\\approx' + pt(PR.allFlag(LH, 3), 2),
            note: '比 $0.09^3\\approx' + pt(Math.pow(DET.fpr, 3), 2) + '$ 大二十多倍。这是全概率公式（第五章）加上"类型内部独立"（第六章）。',
          });
          U.paras(s2.text, ['右边模拟一千篇人写的作文过三个检测器。按"再来"多跑几批，金色的频率会靠近蓝色的理论值，而远离"若独立"的紫色。']);
          const after2 = el('div');
          s2.text.appendChild(after2);

          let seed = 8031, showType = false, batches = 0, all3 = 0, total = 0, any1 = 0;
          let cur = [];
          function batch(sd) {
            const r = PR.rng(sd), out = [];
            for (let i = 0; i < 1000; i++) {
              const t = r() < LH.w, q = t ? LH.a : LH.b;
              const f = (r() < q ? 1 : 0) + (r() < q ? 1 : 0) + (r() < q ? 1 : 0);
              out.push({ t, f });
            }
            return out;
          }
          const F2 = W.figure(s2.fig, { title: '一千篇人写的作文，三个检测器', legend: [['blue', '人写'], ['green', '被误报的次数'], ['gold', '规整型（看不见）']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 240, axes: false, grid: false,
            draw(p) {
              const c = C(), cols = 50, rows = 20, dx = 0.96 / cols, dy = 0.94 / rows;
              const rad = Math.max(1.4, Math.min(p.sx(dx), p.sy(dy)) * 0.3);
              p.px(cx => {
                cur.forEach((d, i) => {
                  const x = p.X(0.02 + dx * (i % cols + 0.5)), y = p.Y(0.97 - dy * (Math.floor(i / cols) + 0.5));
                  if (showType && d.t) { cx.fillStyle = Theme.a(c.gold, 0.28); cx.fillRect(x - rad * 1.8, y - rad * 1.8, rad * 3.6, rad * 3.6); }
                  cx.fillStyle = d.f === 3 ? c.ink : d.f ? Theme.a(c.blue, 0.55 + 0.15 * d.f) : Theme.a(c.blue, 0.28);
                  cx.beginPath(); cx.arc(x, y, rad, 0, Math.PI * 2); cx.fill();
                  if (d.f) { cx.strokeStyle = Theme.a(c.green, 0.35 + 0.22 * d.f); cx.lineWidth = d.f === 3 ? 2 : 1; cx.beginPath(); cx.arc(x, y, rad + 1.6 + (d.f === 3 ? 1 : 0), 0, Math.PI * 2); cx.stroke(); }
                });
              });
            },
          });
          F2.controls.append(W.seg([{ label: '隐藏类型', value: false }, { label: '显示类型', value: true }], { value: false, onChange: v => { showType = v; p2.request(); } }));
          const sim = PR.simPanel(F2.controls, {
            steps: [1, 10, 100], verb: '再来',
            onStep: k => { for (let j = 0; j < k; j++) { seed = (seed * 1103515245 + 12345) >>> 0; cur = batch(seed); tally(cur); } ctx.award('o8-dep'); upd2(); },
            onReset: () => { batches = all3 = total = any1 = 0; seed = 8031; cur = batch(seed); tally(cur); upd2(); },
          });
          sim.el.querySelector('button').innerHTML = '<span>再来一批</span>';
          const ro2 = W.readouts(s2.fig);
          const rAll = W.readout('三个都误报（模拟）', { parent: ro2, color: 'gold' });
          const rT = W.readout('示意模型 · 若独立', { parent: ro2, color: 'blue' });
          const rB = W.readout('已跑', { parent: ro2 });
          function tally(b) { batches++; b.forEach(d => { total++; if (d.f === 3) all3++; if (d.f) any1++; }); }
          function upd2() {
            rAll.set(pc(all3 / Math.max(1, total), 2));
            rT.set(pc(PR.allFlag(LH, 3), 2) + ' · ' + pc(Math.pow(DET.fpr, 3), 2));
            rB.set(batches + ' 批 · ' + PR.big(total) + ' 篇');
            const n3 = cur.filter(d => d.f === 3).length;
            F2.setCaption('这一批里，三个都误报的有 ' + n3 + ' 篇（深色）；其中 ' + cur.filter(d => d.f === 3 && d.t).length + ' 篇是"规整型"。若独立，一千篇里平均不到 1 篇。');
            p2.request();
          }
          cur = batch(seed); tally(cur); upd2();
        },
      },

      /* ================= 4 讲解：换一个写作者 ================= */
      {
        id: 'who', kind: 'lesson', title: '换一个写作者',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '前面的"9% 误报"是对所有人写的文本平均而言的。可误报并不均匀地落在每个人身上：如果**你**恰好是检测器最容易误判的那类写作者，9% 就不是你的误报率。' });
          U.paras(text, [
            '梁伟欣（Weixin Liang）等人 2023 年在 *Patterns* 发表的研究：7 个检测器测 91 篇托福作文（非英语母语者所写），平均误报率 {s|61.22%}；{s|18 篇}被 7 个全部误判，{s|89 篇}至少被一个误判。同一批检测器对美国八年级学生的作文几乎都判对了。',
            '示意模型里，非母语者的作文有 48% 是"规整型"，每个检测器对它报警的概率是 88%；其余 36.5%。这组参数同时拟合了上面三个数（下图）。',
          ]);
          PR.guess(text, ctx, {
            id: 'v1.verdict.who', label: '先验仍是 20%。写作者是非母语者，三个检测器都报警。这篇作文是 AI 写的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.5, fmt: v => PR.pct(v, 0), truth: postDep(PRIOR, 3, LNN),
            onLock: (v, restored) => {
              if (restored) return;
              const msg = W.callout(null, { kind: 'key', title: '真相', text: '按示意模型：一个红灯 ' + pc(post1(PRIOR, LNN)) + '，三个红灯 **' + pc(postDep(PRIOR, 3, LNN)) + '**。你猜的是 ' + PR.pct(v, 0) + '。三个红灯反而比一个红灯更低：对这类写作者，报警本来就是常态，多一个红灯几乎不添证据，倒更像"规整型"的人写作文。' });
              ctx.more([msg]);
            },
          });
          U.paras(text, [
            '右边切换写作者与红灯数。对母语写作者，三个红灯把 20% 推到 ' + pc(postDep(PRIOR, 3)) + '；对非母语写作者，一个红灯是 ' + pc(post1(PRIOR, LNN)) + '，三个红灯是 ' + pc(postDep(PRIOR, 3, LNN)) + '。**同样的红灯，含义天差地别。**',
            '这也是为什么"误报率"必须问清楚：是在谁写的文本上测出来的？（第三章：频率只对它被测出来的那个群体说话。）',
          ]);
          let nn = true, k = 3;
          const hum = () => (nn ? LNN : LH);
          const F = W.figure(fig, { title: '一千篇作文，k 个检测器都报警', legend: [['accent', 'AI 写'], ['blue', '人写'], ['green', '都报警']] });
          const pp = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 230, axes: false, grid: false,
            draw(p) {
              const c = C(), nA = 200, aB = Math.round(nA * PR.allFlag(LAI, k)), hB = Math.round(800 * PR.allFlag(hum(), k)), cl = cells(nA, aB, hB);
              const pos = PR.people(p, { n: 1000, cols: 50, x0: 0.02, x1: 0.98, y0: 0.03, y1: 0.97,
                color: i => { const q = cl(i); return q[0] === 'A' ? (q === 'AB' ? c.accent : Theme.a(c.accent, 0.4)) : (q === 'NB' ? c.blue : Theme.a(c.blue, 0.3)); } });
              ringPeople(p, pos, i => { const q = cl(i); return q === 'AB' || q === 'NB'; }, c.green, 50, 20);
            },
          });
          F.controls.append(
            W.seg([{ label: '母语写作者', value: false }, { label: '非母语写作者', value: true }], { value: nn, onChange: v => { nn = v; upd(); } }),
            W.seg([1, 2, 3, 5].map(x => ({ label: x + ' 个红灯', value: x })), { value: k, onChange: v => { k = v; upd(); } }));
          const ro = W.readouts(fig);
          const rA = W.readout('都报警 · AI 写', { parent: ro, color: 'accent' });
          const rH = W.readout('都报警 · 人写', { parent: ro, color: 'blue' });
          const rP = W.readout('P(AI | 红灯)', { parent: ro, color: 'green' });
          // 第二张图：示意模型 vs 梁伟欣等的三个数
          const F2 = W.figure(fig, { title: '91 篇托福作文：实际、若独立、示意模型', legend: [['gold', '实际'], ['violet', '若独立'], ['blue', '示意模型']] });
          const L7 = PR.LIANG;
          const indAll = Math.pow(L7.avgFpr, 7), indAny = 1 - Math.pow(1 - L7.avgFpr, 7);
          const groups = [
            ['平均误报', [L7.avgFpr, L7.avgFpr, PR.allFlag(LNN, 1)]],
            ['7 个全中', [L7.all / L7.n, indAll, PR.allFlag(LNN, 7)]],
            ['至少 1 个', [L7.any / L7.n, indAny, PR.anyFlag(LNN, 7)]],
          ];
          new Plot(F2.body, {
            xmin: -0.3, xmax: 3.1, ymin: -0.2, ymax: 1.15, height: 190, axes: false, grid: false,
            draw(p) {
              const c = C(), cs = [c.gold, c.violet, c.blue];
              p.seg(-0.2, 0, 3.0, 0, { color: c.axis, width: 1, glow: false });
              groups.forEach(([name, vs], g) => {
                vs.forEach((v, j) => {
                  const x = g + 0.1 + j * 0.27;
                  p.rect(x, 0, 0.24, v, { fill: Theme.a(cs[j], j === 0 ? 0.8 : 0.25), color: cs[j], width: 1.2, glow: false });
                  p.label(PR.pct(v, v < 0.1 ? 1 : 0), x + 0.12, v, { align: 'center', size: 10.5, dy: -9, color: cs[j], mono: true });
                });
                p.label(name, g + 0.47, -0.1, { align: 'center', size: 11.5, color: c.ink2 });
              });
            },
          });
          F2.setCaption('独立时"7 个全中"应只有 ' + pc(indAll) + '，实际 ' + pc(L7.all / L7.n) + '：误报集中落在一部分作文上。');
          function upd() {
            const aB = Math.round(200 * PR.allFlag(LAI, k)), hB = Math.round(800 * PR.allFlag(hum(), k));
            rA.set(String(aB)); rH.set(String(hB));
            rP.set(pc(postDep(PRIOR, k, hum())));
            F.setCaption((nn ? '非母语写作者' : '母语写作者') + '，' + k + ' 个检测器都报警：' + (aB + hB) + ' 篇里 AI 写的 ' + aB + ' 篇（先验 20%，示意模型）。');
            pp.request();
          }
          upd();
        },
      },

      /* ================= 5 证明：红灯越多，越像 AI 写的吗 ================= */
      {
        id: 'bound', kind: 'proof', title: '红灯越多，越像 AI 写的吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '若独立，每多一个红灯，似然比就再乘 2.9，后验很快逼近 100%。相依时，红灯能推多远？下面证明一个上界。',
            '**设定**：人写的作文以概率 $w_H$ 是"规整型"，检测器对它报警的概率是 $a_H$，否则是 $b_H$；AI 写的文本类似（$w_A,a_A,b_A$），且 $b_A\\le a_A$。给定类型后各检测器独立。记 $E_k$ 为"$k$ 个检测器都报警"。',
            '**命题**：$\\displaystyle \\Lambda_k=\\frac{P(E_k\\mid\\text{AI})}{P(E_k\\mid\\text{人写})}\\le\\frac{1}{w_H}\\left(\\frac{a_A}{a_H}\\right)^{k}$。',
          ]);
          W.steps(text, [
            '全概率公式（按类型分开，类型内部相乘）：$P(E_k\\mid\\text{人写})=w_Ha_H^k+(1-w_H)b_H^k$。',
            '去掉第二项（它不小于 0）：$P(E_k\\mid\\text{人写})\\ge w_Ha_H^k$。',
            '同理 $P(E_k\\mid\\text{AI})=w_Aa_A^k+(1-w_A)b_A^k\\le w_Aa_A^k+(1-w_A)a_A^k=a_A^k$，因为 $b_A\\le a_A$。',
            '分子取上界、分母取下界：$\\Lambda_k\\le\\dfrac{a_A^k}{w_Ha_H^k}=\\dfrac1{w_H}\\left(\\dfrac{a_A}{a_H}\\right)^k$。',
            '赔率形式（第七章）：后验赔率 $=$ 先验赔率 $\\times\\Lambda_k$。所以当 $a_H>a_A$ 时，$k\\to\\infty$ 上界趋于 $0$：**红灯越多，越像人写的。**',
          ]);
          W.qed(text);
          U.paras(text, [
            '代入示意参数：母语写作者 $a_A/a_H=0.7/0.5=1.4$，每多一个红灯，似然比至多乘 1.4，而不是 2.9。非母语写作者 $a_H=0.88>0.7$：$\\Lambda_k\\le\\frac1{0.48}(0.7/0.88)^k\\to0$。',
            '这不是模型的怪癖，而是结构：当证据的来源（"规整"）在人写的文本里比在 AI 文本里更集中，同一种证据重复得越多，越指向人写。',
          ]);
          let nn = false, kk = 3;
          const hum = () => (nn ? LNN : LH);
          const F = W.figure(fig, { title: '似然比 $\\Lambda_k$（对数刻度）', legend: [['violet', '若独立'], ['blue', '示意模型'], ['accent', '上界', 'dash']] });
          const KM = 12;
          const p = new Plot(F.body, {
            xmin: -0.5, xmax: KM + 0.6, ymin: -2.3, ymax: 4.3, height: 290, xstep: 2, ystep: 1, xlabel: 'k', ylabel: '',
            yfmt: y => (y >= 0 ? (y === 0 ? '1' : y === 1 ? '10' : '10' + sup(y)) : '1/' + Math.pow(10, -y)),
            draw(p) {
              const c = C(), H = hum();
              const lg = x => Math.log10(x);
              const ind = [], dep = [], bnd = [];
              for (let k = 0; k <= KM; k++) {
                ind.push([k, lg(Math.pow(LR1, k))]);
                dep.push([k, lg(lrDep(k, H))]);
                bnd.push([k, lg(Math.pow(LAI.a / H.a, k) / H.w)]);
              }
              p.hline(0, { color: c.axis, dash: [2, 4] });
              p.path(ind, { color: c.violet, width: 2 });
              p.path(bnd, { color: c.accent, width: 1.6, dash: [6, 5] });
              p.path(dep, { color: c.blue, width: 2.4 });
              p.dot(kk, lg(lrDep(kk, H)), { r: 6, color: c.blue });
              p.dot(kk, lg(Math.pow(LR1, kk)), { r: 4.5, color: c.violet });
              p.vline(kk, { color: c.gold, alpha: 0.6 });
            },
          });
          F.controls.append(
            W.seg([{ label: '母语写作者', value: false }, { label: '非母语写作者', value: true }], { value: nn, onChange: v => { nn = v; upd(); } }),
            W.slider({ label: '红灯数 $k$', min: 1, max: KM, step: 1, value: kk, color: 'green', onInput: v => { kk = Math.round(v); upd(); } }));
          const ro = W.readouts(fig);
          const rD = W.readout('$\\Lambda_k$（模型）', { parent: ro, color: 'blue' });
          const rB = W.readout('上界', { parent: ro, color: 'accent' });
          const rP = W.readout('后验（先验 20%）', { parent: ro, color: 'green' });
          function upd() {
            const H = hum();
            rD.set(U.sig(lrDep(kk, H), 3)); rB.set(U.sig(Math.pow(LAI.a / H.a, kk) / H.w, 3));
            rP.set(pc(postDep(PRIOR, kk, H)));
            F.setCaption(nn ? '非母语写作者：模型的似然比从第一个红灯起就小于 1，并且越来越小。' : '母语写作者：模型的似然比增长得远比"若独立"慢，被上界 $\\frac1{0.15}\\cdot1.4^k$ 压着。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 案例：人民诉柯林斯（两节） ================= */
      {
        id: 'collins', kind: 'case', tag: '法律', title: '人民诉柯林斯',
        render(body, ctx) {
          const s1 = L.split(body);
          U.paras(s1.text, [
            '1964 年 6 月 18 日，洛杉矶圣佩德罗地区发生一起抢劫。目击者描述：逃离的一对男女坐在一辆黄色汽车里，女子金发、扎马尾，男子是黑人、留着络腮胡和小胡子。警方后来逮捕了一对符合描述的夫妇。',
            '庭审中，检察官请一位数学讲师讲解"独立事件的概率相乘"，然后**自己提出**六个特征的概率（没有任何数据依据），相乘得到"1200 万分之一"，并请陪审团把它当作被告"无辜"的可能。陪审团判了有罪。',
            '1968 年 3 月 11 日，加州最高法院推翻了这一判决。理由有三层，每一层都是这一卷讲过的东西。',
            '**第一层：数没有来历。**这些概率是检察官的估计，不是测出来的频率（第三章）。**第二层：不能相乘。**留络腮胡的男子多半也留小胡子；跨种族情侣这一项又和两人各自的特征有关（第六章）。右边点掉或加上特征，看乘积怎样变化。',
          ]);
          const FEATS = [
            ['黄色汽车', 1 / 10], ['男子有小胡子', 1 / 4], ['女子扎马尾', 1 / 10],
            ['女子金发', 1 / 3], ['黑人男子留络腮胡', 1 / 10], ['跨种族情侣同车', 1 / 1000],
          ];
          const on = FEATS.map(() => true);
          const prod = () => FEATS.reduce((s, f, i) => s * (on[i] ? f[1] : 1), 1);
          const F = W.figure(s1.fig, { title: '检察官的六个数（1964 年庭审）', legend: [['gold', '各项概率'], ['violet', '乘积']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: -0.5, ymax: 7.3, height: 280, axes: false, grid: false,
            draw(p) {
              const c = C(), x0 = 0.43, w = 0.5;
              const sc = v => x0 + w * (1 + Math.log10(v) / 8);     // 对数刻度：1 → 右端，10⁻⁸ → 左端
              let run = 1;
              FEATS.forEach(([name, v], i) => {
                const y = 6.6 - i;
                p.label(name, 0.01, y, { size: 12, color: on[i] ? c.ink : c.muted });
                p.label('1/' + PR.big(Math.round(1 / v)), x0 - 0.01, y, { size: 11.5, mono: true, align: 'right', color: on[i] ? c.gold : c.muted });
                if (on[i]) run *= v;
                p.rect(x0, y - 0.18, sc(run) - x0, 0.36, { fill: Theme.a(c.violet, 0.55), color: c.violet, width: 1, glow: false });
              });
              p.seg(x0, -0.1, x0 + w, -0.1, { color: c.axis, width: 1, glow: false });
              [1e-8, 1e-6, 1e-4, 1e-2, 1].forEach(v => p.label(v === 1 ? '1' : '10⁻' + '⁰¹²³⁴⁵⁶⁷⁸'[-Math.log10(v)], sc(v), -0.35, { align: 'center', size: 10.5, color: c.muted, num: true }));
            },
          });
          const row = el('div', { class: 'v8-feat' });
          FEATS.forEach((f, i) => {
            const b = W.btn(f[0], () => { on[i] = !on[i]; b.classList.toggle('on', on[i]); upd(); }, { small: true, kind: 'quiet' });
            b.classList.add('on');
            row.appendChild(b);
          });
          F.controls.append(row);
          const ro = W.readouts(s1.fig);
          const rP = W.readout('乘积', { parent: ro, color: 'violet' });
          function upd() { const q = prod(); rP.set(q === 1 ? '1' : '1 / ' + PR.big(Math.round(1 / q))); p.request(); }
          upd();

          /* ---------- 第二节：就算这个数对了 ---------- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '**第三层：就算 1200 万分之一是对的，它回答的也不是"他们是不是那一对"。**它是"随机一对情侣恰好全部符合"的概率（第五章：条件反了）。',
            '法院在判决书的附录里算了一笔账：洛杉矶地区有好几百万对情侣。假设有 $N$ 对，每对符合的概率 $p=1/12\\,000\\,000$。**已知至少有一对符合**（就是被告），另外还有至少一对也符合的概率是多少？',
          ]);
          PR.guess(s2.text, ctx, {
            id: 'v1.verdict.collins', label: '取 $N=12\\,000\\,000$。已知至少一对符合，至少还有**另一对**也符合的概率？',
            min: 0, max: 1, step: 0.01, value: 0.05, fmt: v => PR.pct(v, 0), truth: 0.418,
          });
          U.paras(s2.text, [
            '右边用随机数模拟很多座"城市"，每座 $N$ 对情侣，数一数符合的有几对；只看"至少一对符合"的城市，其中"至少两对"的比例就是答案。',
          ]);
          const after = el('div');
          s2.text.appendChild(after);
          let Nm = 12, rs = PR.rng(1968), hist = [0, 0, 0, 0, 0], told = false;
          const pp = 1 / 12e6;
          const theo = () => {
            const N = Nm * 1e6, q0 = Math.exp(N * Math.log1p(-pp)), q1 = N * pp * Math.exp((N - 1) * Math.log1p(-pp));
            return { q0, q1, cond: (1 - q0 - q1) / (1 - q0) };
          };
          /** 泊松近似（λ = N p）：逆变换抽样 */
          function draw1() {
            const lam = Nm * 1e6 * pp; let k = 0, pk = Math.exp(-lam), cdf = pk; const u = rs();
            while (u > cdf && k < 60) { k++; pk *= lam / k; cdf += pk; }
            return k;
          }
          const F2 = W.figure(s2.fig, { title: '很多座城市里，符合的情侣有几对', legend: [['blue', '理论'], ['gold', '模拟']] });
          const hp = new Plot(F2.body, {
            xmin: -0.6, xmax: 4.6, ymin: -0.08, ymax: 0.62, height: 230, xstep: 1, ystep: 0.2, xlabel: '对数', ylabel: '', yfmt: y => PR.pct(y, 0), xfmt: x => (x === 4 ? '4+' : String(x)),
            draw(p) {
              const lam = Nm * 1e6 * pp, tot = hist.reduce((a, b) => a + b, 0);
              const th = [0, 1, 2, 3].map(k => Math.exp(-lam) * Math.pow(lam, k) / [1, 1, 2, 6][k]);
              th.push(Math.max(0, 1 - th.reduce((a, b) => a + b, 0)));
              PR.bars(p, { xs: [0, 1, 2, 3, 4], theory: th, sample: tot ? hist.map(h => h / tot) : null, highlight: i => i >= 2 });
            },
          });
          F2.controls.append(W.slider({ label: '情侣对数 $N$（百万）', min: 1, max: 30, step: 1, value: Nm, color: 'blue', onInput: v => { Nm = v; hist = [0, 0, 0, 0, 0]; upd2(); } }));
          PR.simPanel(F2.controls, {
            steps: [1, 100, 10000], verb: '模拟',
            onStep: n => {
              for (let i = 0; i < n; i++) hist[Math.min(4, draw1())]++;
              ctx.award('o8-collins');
              upd2();
              if (!told) {
                told = true;
                const t = theo();
                const g = guessOf('v1.verdict.collins');
                const els = [W.callout(null, { kind: 'key', title: '附录里的那笔账', text: [
                  '$$P(\\text{至少两对}\\mid\\text{至少一对})=\\frac{1-(1-p)^N-Np(1-p)^{N-1}}{1-(1-p)^N}\\approx\\frac{1-2/e}{1-1/e}\\approx' + pt(t.cond) + '$$',
                  '法院写道：即使接受检察官的数、接受独立，另有一对也符合的概率也在 40% 以上。' + (g && g.scale ? '你猜的是 ' + showV(g, g.v) + '。' : ''),
                ] })];
                const p2 = el('p', { html: U.md('一个"小得惊人"的概率，乘上一个"大得惊人"的人群，就不再小了（第四章："至少一个"）。法院的结论：概率论对"他们是不是那一对"保持沉默；不能用一个相乘得来的数代替证据。') });
                els.push(p2);
                if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
              }
            },
            onReset: () => { hist = [0, 0, 0, 0, 0]; rs = PR.rng(PR.seed()); upd2(); },
          });
          const ro2 = W.readouts(s2.fig);
          const rS = W.readout('至少两对 | 至少一对（模拟）', { parent: ro2, color: 'gold' });
          const rT = W.readout('理论', { parent: ro2, color: 'blue' });
          const rC = W.readout('城市数', { parent: ro2 });
          function upd2() {
            const one = hist.slice(1).reduce((a, b) => a + b, 0), two = hist.slice(2).reduce((a, b) => a + b, 0);
            rS.set(one ? pc(two / one) : '—'); rT.set(pc(theo().cond)); rC.set(PR.big(hist.reduce((a, b) => a + b, 0)));
            hp.request();
          }
          upd2();
        },
      },

      /* ================= 7 案例：萨莉·克拉克案的复盘 ================= */
      {
        id: 'clark2', kind: 'case', tag: '法律', title: '萨莉·克拉克案的复盘',
        render(body, ctx) {
          const s1 = L.split(body);
          U.paras(s1.text, [
            '1999 年，英国：萨莉·克拉克的两个婴儿先后猝然离世，她被控谋杀，同年 11 月被定罪。这里只看庭上的一个数字，以及它背后的两个推理错误。',
            '一位儿科专家作证：在她这样的家庭（不吸烟、收入较高），一个婴儿猝死的概率约为 $1/8543$；两个都猝死，就是 $(1/8543)^2$，约 **7300 万分之一**。',
            '**第一个错误：当成独立**（第六章）。同一家庭的孩子共享基因与生活环境；一个孩子猝死之后，下一个孩子的风险要高得多。把 $1/8543$ 平方，等于假设两次猝死互不相关。',
            '右边的滑块是"第一次之后，第二次的风险放大多少倍"（示意）。倍数为 1 就是专家的算法；倍数稍大，"7300 万分之一"就缩水很多。',
          ]);
          let r = 1;
          const p0 = 1 / 8543;
          const two = () => p0 * Math.min(1, p0 * r);
          const F = W.figure(s1.fig, { title: '两次猝死的概率（对数刻度）', legend: [['violet', '相乘（若独立）'], ['blue', '计入相依（示意）']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 220, axes: false, grid: false,
            draw(p) {
              const c = C(), x0 = 0.06, w = 0.88;
              const sc = v => x0 + w * (1 + Math.log10(v) / 9);
              p.seg(x0, 0.25, x0 + w, 0.25, { color: c.axis, width: 1, glow: false });
              for (let e = -9; e <= 0; e++) p.label(e === 0 ? '1' : '10⁻' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[-e], sc(Math.pow(10, e)), 0.16, { align: 'center', size: 10.5, color: c.muted, num: true });
              p.rect(x0, 0.68, sc(p0 * p0) - x0, 0.14, { fill: Theme.a(c.violet, 0.5), color: c.violet, width: 1, glow: false });
              p.label('(1/8543)² = 1 / ' + PR.big(8543 * 8543), x0, 0.9, { size: 12, color: c.violet, mono: true });
              p.rect(x0, 0.36, sc(two()) - x0, 0.14, { fill: Theme.a(c.blue, 0.5), color: c.blue, width: 1, glow: false });
              p.label('1/8543 × ' + U.fmt(r, 0) + '/8543 = 1 / ' + PR.big(Math.round(1 / two())), x0, 0.58, { size: 12, color: c.blue, mono: true });
            },
          });
          F.controls.append(W.slider({ label: '第二次的风险放大（示意）', min: 1, max: 100, value: r, log: true, fmt: v => U.fmt(v, 0) + ' 倍', color: 'blue', onInput: v => { r = v; upd(); } }));
          const ro = W.readouts(s1.fig);
          const rT = W.readout('两次猝死', { parent: ro, color: 'blue' });
          function upd() { rT.set('1 / ' + PR.big(Math.round(1 / two()))); p.request(); }
          upd();
          F.setCaption('1/8543 与 7300 万分之一（$8543^2=' + PR.big(8543 * 8543) + '$）是庭上的数；放大倍数是示意。');

          const s2 = L.split(body);
          U.paras(s2.text, [
            '**第二个错误：倒过来读**（第五、七章）。就算"7300 万分之一"是对的，它也是 $P(\\text{两次猝死}\\mid\\text{无辜})$，不是 $P(\\text{无辜}\\mid\\text{两个婴儿都离世了})$。',
            '已经发生的事实是"两个婴儿都离世了"。要比较的是它的两种解释：两次自然猝死，还是两次被害——**两者都极其罕见**。只说其中一个有多罕见，等于只看了贝叶斯公式的一半。',
            '右图把两种解释放在一起（数字是示意）：先把两者设成一样罕见，此时各占一半；再计入第一节的相依，自然解释的份额就上来了。',
            '2001 年 10 月，英国皇家统计学会发表声明，指出"7300 万分之一"没有统计依据；2002 年 1 月又致信大法官，说明只有在两次猝死相互独立时这个算法才成立。2003 年 1 月，第二次上诉撤销了定罪——主要依据是当年未向辩方披露的医学检验结果；上诉法院也认为，那个统计数字不应以那样的方式呈现给陪审团。',
            '这是一场真实的悲剧。我们只看其中的推理：**相乘之前先问独立；读一个条件概率之前，先看清条件是什么。**这两句话，也正是被标记的作文需要的。',
          ]);
          let hom = p0 * p0, r2 = 1;
          const two2 = () => p0 * Math.min(1, p0 * r2);
          const share = () => two2() / (two2() + hom);
          const F2 = W.figure(s2.fig, { title: '两种解释，放在一起比（示意）', legend: [['blue', '两次自然猝死'], ['accent', '两次被害']] });
          const q = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 170, axes: false, grid: false,
            draw(p) {
              const c = C(), s = share();
              p.rect(0.04, 0.35, 0.92 * s, 0.32, { fill: Theme.a(c.blue, 0.6), color: c.blue, width: 1, glow: false });
              p.rect(0.04 + 0.92 * s, 0.35, 0.92 * (1 - s), 0.32, { fill: Theme.a(c.accent, 0.6), color: c.accent, width: 1, glow: false });
              p.label('自然 ' + pc(s, 0), 0.05, 0.82, { size: 12.5, color: c.blue });
              p.label('被害 ' + pc(1 - s, 0), 0.95, 0.82, { size: 12.5, color: c.accent, align: 'right' });
              p.label('在"两个婴儿都离世"的家庭里，两种解释各占的比例', 0.5, 0.16, { size: 11.5, color: c.muted, align: 'center' });
            },
          });
          F2.controls.append(
            W.slider({ label: '第二次的风险放大（示意）', min: 1, max: 100, value: r2, log: true, fmt: v => U.fmt(v, 0) + ' 倍', color: 'blue', onInput: v => { r2 = v; upd2(); } }),
            W.slider({ label: '两次被害的概率（示意）', min: 1e-10, max: 1e-6, value: hom, log: true, fmt: v => '1 / ' + sciTxt(1 / v), color: 'accent', onInput: v => { hom = v; upd2(); } }));
          const ro2 = W.readouts(s2.fig);
          const rS = W.readout('P(自然 | 两个都离世)', { parent: ro2, color: 'blue' });
          function upd2() { rS.set(pc(share())); q.request(); }
          upd2();
          F2.setCaption('后验 = 两个都很小的数相比。只看其中一个"有多小"，什么也判断不了。');
        },
      },

      /* ================= 8 应用：学校怎么用检测器 ================= */
      {
        id: 'policy', kind: 'world', tag: '教育', title: '学校怎么用检测器',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2023 年 8 月，美国范德堡大学宣布关闭论文查重平台 Turnitin 的 AI 写作检测功能。它算了一笔账：厂商自称误报率不到 1%，而学校 2022 年提交过这个平台的论文约 7.5 万篇，1% 也意味着约 750 篇人写的论文可能被误标。',
            '据媒体同年 9 月的报道，密歇根州立大学、西北大学、得克萨斯大学奥斯汀分校也没有启用这一功能。2025 年 9 月起，加拿大滑铁卢大学停用同一功能，理由包括：检测不可靠、自测时有人写的文本被判成"100% AI"，以及对英语非母语的学生有偏差——正是上一幕的那件事。',
            '右边是同一笔账的一般形式：学校规模、用 AI 的比例、检测器的两个成绩，决定了每学期有多少篇人写的作业被误标，以及被标记的作业里有多少是人写的。',
            '这一卷给出的原则很简单：**检测分数只能作为线索，不能单独作为证据。**被标记之后，该做的是收集别的、和检测器不相依的证据：写作过程（草稿、修改记录）、当面讲一讲自己的思路；并且记住误报率要问"是在谁身上测出来的"。',
          ]);
          let N = 75000, pa = 0.1, tpr = DET.tpr, fpr = 0.01;
          const F = W.figure(fig, { title: '一年的作业，被标记的那一堆', legend: [['accent', 'AI 写 · 被标记'], ['blue', '人写 · 被误标']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 220, axes: false, grid: false,
            draw(p) {
              const c = C(), a = N * pa * tpr, h = N * (1 - pa) * fpr, t = a + h || 1;
              const sq = 20, cols = 40;
              // 每个格子代表若干篇：一共 sq × cols 格
              const per = Math.max(1, Math.ceil(t / (sq * cols)));
              const na = Math.round(a / per), nh = Math.round(h / per);
              const dx = 0.94 / cols, dy = 0.78 / sq;
              p.px(cx => {
                for (let i = 0; i < Math.min(na + nh, sq * cols); i++) {
                  const x = p.X(0.03 + dx * (i % cols)), y = p.Y(0.9 - dy * Math.floor(i / cols));
                  cx.fillStyle = i < na ? c.accent : c.blue;
                  cx.fillRect(x + 1, y + 1, p.sx(dx) - 2, p.sy(dy) - 2);
                }
              });
              p.label('每格 ≈ ' + PR.big(per) + ' 篇', 0.97, 0.05, { align: 'right', size: 11, color: c.muted });
            },
          });
          F.controls.append(
            W.slider({ label: '用了 AI 的比例', min: 0.01, max: 0.5, step: 0.01, value: pa, fmt: v => PR.pct(v, 0), color: 'accent', onInput: v => { pa = v; upd(); } }),
            W.slider({ label: '误报率', min: 0.002, max: 0.2, value: fpr, log: true, fmt: v => PR.pct(v, v < 0.01 ? 1 : 0), color: 'blue', onInput: v => { fpr = v; upd(); } }),
            W.slider({ label: '检出率', min: 0.1, max: 0.99, step: 0.01, value: tpr, fmt: v => PR.pct(v, 0), color: 'green', onInput: v => { tpr = v; upd(); } }));
          const ro = W.readouts(fig);
          const rH = W.readout('人写 · 被误标（篇）', { parent: ro, color: 'blue' });
          const rA = W.readout('AI 写 · 被标记（篇）', { parent: ro, color: 'accent' });
          const rP = W.readout('被标记里人写的', { parent: ro, color: 'green' });
          function upd() {
            const a = N * pa * tpr, h = N * (1 - pa) * fpr;
            rH.set(PR.big(Math.round(h))); rA.set(PR.big(Math.round(a))); rP.set(pc(h / (a + h)));
            F.setCaption('一年 ' + PR.big(N) + ' 篇（范德堡大学 2022 年的量级）。用 AI 的比例与检出率是示意，可以自己调。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 试炼 ================= */
      {
        id: 'trial', kind: 'boss', title: '终章试炼', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '终章试炼：十道题，把这一卷从头走一遍——样本空间、计数、频率、或者、条件、独立、倒过来，最后回到被标记的作文。',
            '**规则**：你有 **三颗心**，答错一题失去一颗；心耗尽，试炼失败，可以重来。答完第五题有一次**补给**。最终剩下几颗心，就得几颗星。',
            '数值题可以写分数或小数（如 3/7、0.43）。',
          ]);
          const log = el('div');
          text.appendChild(log);
          const QS = [
            { q: '两篇作文各自"AI 写 / 人写"、各自"报警 / 不报警"。这对作文的样本空间有几个结果？', o: ['$16$', '$8$', '$4$', '$2$'], a: 0, e: '一篇作文有 $2\\times2=4$ 种结果，两篇就是 $4\\times4=16$ 种（第一、二章：乘法原理）。' },
            { q: '一千篇作文，三成用了 AI，检测器检出 26%。被标记的 AI 作文约有几篇？', num: 78, e: '$1000\\times0.3\\times0.26=78$（第二章：自然频率）。' },
            { q: '掷两颗均匀的骰子，点数和为 7 的概率是？', o: ['$\\tfrac16$', '$\\tfrac7{36}$', '$\\tfrac1{12}$', '$\\tfrac1{11}$'], a: 0, e: '36 个等可能结果里有 6 个：$(1,6),(2,5),\\dots,(6,1)$（第三章）。' },
            { q: '三个**独立**的检测器，各自误报 9%。一篇人写的作文至少被一个误报的概率约为？', o: ['$24.6\\%$', '$27\\%$', '$9\\%$', '$0.07\\%$'], a: 0, e: '至少一个 $=1-$ 一个也没有 $=1-0.91^3\\approx24.6\\%$（第四章）。' },
            { q: '"误报率 9%"说的是？', o: ['人写的作文里，有 9% 被报警', '被报警的作文里，有 9% 是人写的', '所有作文里，有 9% 被报警', '报警的作文有 91% 是 AI 写的'], a: 0, e: '$P(\\text{报警}\\mid\\text{人写})=9\\%$：分母是人写的作文。倒过来是另一个数（第五章）。' },
            { q: '两个事件互斥，且各自的概率都大于 0。它们……', o: ['一定不独立', '一定独立', '可能独立，也可能不独立', '概率之和一定是 1'], a: 0, e: '互斥时 $P(A\\cap B)=0$，而 $P(A)P(B)>0$，所以不独立：知道一个发生，另一个就不可能发生（第六章）。' },
            { q: '先验赔率 $1/4$，一份证据的似然比是 $3$。后验概率是多少？', num: 3 / 7, rel: 0.02, e: '后验赔率 $=\\tfrac14\\times3=\\tfrac34$，概率 $=\\tfrac{3/4}{1+3/4}=\\tfrac37\\approx43\\%$（第七章）。' },
            { q: '人民诉柯林斯案里的"1200 万分之一"回答的是？', o: ['随机一对情侣恰好符合全部特征的概率', '被告无辜的概率', '被告有罪的概率', '洛杉矶有另一对符合者的概率'], a: 0, e: '它是 $P(\\text{符合}\\mid\\text{随机一对})$，而且建立在"相互独立"上；不是 $P(\\text{无辜}\\mid\\text{符合})$（本章）。' },
            { q: '三个检测器都报警，后验却远低于"若独立"的 86%。最主要的原因是？', o: ['误报集中落在同一类作文上，报警相互正相关', '检测器的检出率太高', '先验太高', '三个检测器是同一家公司做的，所以一定独立'], a: 0, e: '"规整型"的人写作文容易被几个检测器同时误报：给定类型后独立，不给定时正相关（本章）。' },
            { q: '按本卷的示意模型（先验 20%），写作者是非母语者时，三个红灯之后 AI 写的概率约为？', o: ['$7\\%$', '$42\\%$', '$58\\%$', '$86\\%$'], a: 0, e: '对非母语写作者，报警本来就常见，多一个红灯几乎不添证据：一个红灯 ' + pc(post1(PRIOR, LNN)) + '，三个 ' + pc(postDep(PRIOR, 3, LNN)) + '（本章）。' },
          ];
          const MAXH = 3;
          let qi = 0, hearts = MAXH, hints = 0, boonTaken = false, over = false, rightN = 0, told = false;
          const F = W.figure(fig, { title: '最后一块拼图之前' });
          const hEl = W.hearts(MAXH, hearts);
          const prog = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          F.extra.append(prog);
          const hintInfo = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          const head = el('div', { class: 'v8-trial-head' }, hEl, hintInfo);
          const areaEl = el('div', { class: 'v8-trial-body' });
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
            const row = el('div', { class: 'v8-boon-row' });
            const heal = el('button', { class: 'v8-boon', type: 'button', html: '<b>' + U.icon('heart') + ' 补给</b>恢复一颗心' + (hearts >= MAXH ? '（你的心是满的）' : '。') });
            const lens = el('button', { class: 'v8-boon', type: 'button', html: '<b>' + U.icon('hint') + ' 一面透镜</b>获得一次"排除提示"：在之后任意一道选择题中去掉两个错误选项。' });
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
              const msg = W.callout(null, { kind: 'good', title: '试炼完成', text: '翻到下一页：一条纸带，从成绩单一路算到判决。' });
              if (!ctx.more([msg])) log.appendChild(msg);
            }
          }
          function start() { qi = 0; hearts = MAXH; hints = 0; boonTaken = false; over = false; rightN = 0; load(); }
          start();
        },
      },

      /* ================= 10 尾声：存疑（纸带） ================= */
      {
        id: 'epilogue', kind: 'story', title: '存疑',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到序章的那个红灯。七块拼图已经到齐，最后一块是一张纸带：从检测器的成绩单出发，一行一行算到判决。',
            '纸带上的每个数都是实时算出来的：成绩单来自 OpenAI 2023 年公布的真实数字，先验 20% 是假设，相依的部分用的是本卷的示意模型。',
            '按"**下一行**"，一行一行往下算；算完，盖印。',
          ]);
          const after = el('div');
          text.appendChild(after);
          const o0 = PR.odds(PRIOR), lr3 = Math.pow(LR1, 3), ld3 = lrDep(3);
          const LINES = [
            { cls: 'v8-p', k: 'P', t: '成绩单：AI 写的检出 · 人写的误报', s: PR.pct(DET.tpr, 0) + ' · ' + PR.pct(DET.fpr, 0), v: '26% · 9%' },
            { cls: 'v8-e', k: '\\Lambda', t: '似然比 = ' + PR.pct(DET.tpr, 0) + ' ÷ ' + PR.pct(DET.fpr, 0), s: f2(LR1) },
            { cls: '', k: 'O_0', t: '先验 ' + PR.pct(PRIOR, 0) + ' → 先验赔率 = 0.2 ÷ 0.8', s: f2(o0) },
            { cls: 'v8-a', k: 'O_1', t: '一个红灯：' + f2(o0) + ' × ' + f2(LR1) + ' = ' + f3(o0 * LR1) + ' → 概率', s: pc(post1(PRIOR)) },
            { cls: 'v8-e', k: 'O_3', t: '三个红灯，若独立：' + f2(o0) + ' × ' + f2(LR1) + '³ = ' + f2(o0 * lr3), s: pc(postInd(PRIOR, 3)) },
            { cls: 'v8-b', k: "O_3'", t: '三个红灯，相依（示意）：' + f2(o0) + ' × ' + f2(ld3) + ' = ' + f2(o0 * ld3), s: pc(postDep(PRIOR, 3)) },
            { cls: 'v8-a', k: '\\star', t: '写作者是非母语者：一个红灯 ' + pc(post1(PRIOR, LNN)) + '，三个红灯', s: pc(postDep(PRIOR, 3, LNN)) },
          ];
          let si = 0, stampK = 0, told = false;
          const F = W.figure(fig, { title: '一张纸带，一枚印', legend: [['accent', 'AI 写'], ['green', '红灯'], ['violet', '相乘']] });
          const disp = el('div', { class: 'calc-disp' }, el('span', { class: 'cd-expr' }), el('span', { class: 'cd-val' }));
          const tape = el('div', { class: 'tape v8-tape' });
          F.body.append(disp, tape);
          const sp = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 150, axes: false, grid: false,
            draw(p) {
              const c = C(), s = Math.min(p.H * 0.72, 112), cx = Math.max(s * 0.6 + 12, p.W * 0.3);
              drawSeal(p, cx, p.H * 0.5, s, stampK);
              if (stampK >= 1) {
                const x = cx + s * 0.62 + 14;
                p.labelPx('先验 ' + PR.pct(PRIOR, 0) + ' · 一个红灯 ' + pc(post1(PRIOR)), x, p.H * 0.5 - 22, { size: 11.5, color: c.ink2, mono: true });
                p.labelPx('三个红灯 ' + pc(postDep(PRIOR, 3)) + '（若独立 ' + pc(postInd(PRIOR, 3)) + '）', x, p.H * 0.5, { size: 11.5, color: c.ink2, mono: true });
                p.labelPx('非母语写作者 · 三个红灯 ' + pc(postDep(PRIOR, 3, LNN)), x, p.H * 0.5 + 22, { size: 11.5, color: c.muted, mono: true });
              }
            },
          });
          const keys = verdictKeys(false);
          F.body.append(keys);
          const next = W.btn('下一行', () => step(true), { kind: 'accent', small: true, icon: 'step' });
          const all = W.btn('一口气算完', () => { while (si < LINES.length) step(false); }, { kind: 'quiet', small: true });
          const again = W.btn('重来', () => reset(), { kind: 'quiet', small: true, icon: 'refresh' });
          F.controls.append(next, all, again);
          function refresh(anim) {
            tape.innerHTML = '';
            tape.appendChild(el('div', { class: 'tp-line tp-x', html: '<span>终极问题：被标记的作文，究竟该怎么判？</span><span>先验 ' + PR.pct(PRIOR, 0) + '</span>' }));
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
            const key = keys.querySelector('[data-k="?"]');
            if (key) key.className = 'ck off v8-wide';
            refresh(false);
          }
          function finish(anim) {
            if (anim) U.tween(700, k => { stampK = k; sp.request(); }, null, t => t);
            else { stampK = 1; sp.request(); }
            const key = keys.querySelector('[data-k="?"]');
            if (key) key.className = 'ck lit v8-wide' + (anim ? ' v8-fresh' : '');
            const [ex, val] = disp.children;
            ex.textContent = '判决'; val.textContent = '存疑';
            if (told) return;
            told = true;
            revealAll(ctx);
            const tmp = el('div');
            tmp.appendChild(W.callout(null, {
              kind: 'good', title: '终极问题 · 已解答',
              text: '设全班两成作文用了 AI。**一个红灯**：后验 ' + pc(post1(PRIOR)) + '，被标记的作文更可能是人写的。**三个红灯**：若独立是 ' + pc(postInd(PRIOR, 3)) + '；可检测器的误报会扎堆，按示意模型只有 ' + pc(postDep(PRIOR, 3)) + '。**如果你的英语不是母语**，三个红灯之后只有 ' + pc(postDep(PRIOR, 3, LNN)) + '。所以，判决是：**存疑**。',
            }));
            U.paras(tmp, [
              '"存疑"不是"无罪"，也不是"有罪"：它是说，这份证据把概率挪动的幅度，远不够下一个结论。要下结论，需要别的、和检测器不相依的证据。',
              '真实的情形比示意模型复杂：先验因班级、作业而异，检测器在不断更新，误报的"类型"也不止一种。可推理的骨架就是你刚刚算完的这几行。',
            ]);
            tmp.appendChild(el('div', { class: 'btn-row' }, W.btn('收下最后一张卡', () => ctx.award('o8-verdict'), { kind: 'primary', small: true, icon: 'cards' })));
            L.h(tmp, '全卷手记');
            [
              '**样本空间**：先列出所有可能：AI 写 / 人写 × 报警 / 不报警，四格。事件是它的子集。',
              '**计数**：乘法原理、排列、组合；把概率换成"一千篇里有几篇"，最不容易出错。',
              '**古典概率与频率**：等可能时 $P(A)=|A|/|\\Omega|$；26% 与 9% 是在来源已知的文本上数出来的频率。',
              '**或者**：$P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$；"至少一个" $=1-$"一个也没有"。',
              '**条件概率**：知道了 $B$，就只在 $B$ 里数比例；$P(\\text{报警}\\mid\\text{人写})\\ne P(\\text{人写}\\mid\\text{报警})$。',
              '**独立**：$P(A\\cap B)=P(A)P(B)$ 才能相乘；误报扎堆时不能。给定类型后独立，不给定时相关。',
              '**贝叶斯**：后验赔率 = 先验赔率 × 似然比；一个检测器的似然比只有 2.9。',
              '**存疑**：一个红灯 42%，三个红灯 58%，非母语写作者 7%。相乘之前先问独立；读条件概率之前，先看清条件。',
            ].forEach(t => tmp.appendChild(el('ul', { class: 'note-1' }, el('li', { html: U.md(t) }))));
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
          }
          reset();
        },
      },

      /* ================= 11 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：存疑',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '你的作文被检测器标成"可能是 AI 写的"。这一卷的答案：设全班两成作文用了 AI，**一个红灯**之后，你用了 AI 的概率是 ' + pc(post1(PRIOR)) + '——更可能没用。',
              '**三个红灯**也不能把误报率相乘：误报扎堆在同一类作文上，按示意模型只到 ' + pc(postDep(PRIOR, 3)) + '；对非母语写作者，只有 ' + pc(postDep(PRIOR, 3, LNN)) + '。',
              '八块拼图到齐，**? 存疑**亮了。下面是这一卷你所有的猜测与真相。',
            ],
            extra(t, fig) {
              t.appendChild(el('div', { class: 'fig calc-mini' }, verdictKeys(true)));
              revealAll(ctx);                // 序章与第六章的猜测（defer）在画散点之前全部揭晓
              PR.guessPanel(fig, 'v1');
            },
            notes: [
              '**一个红灯**：后验赔率 = 先验赔率 × 似然比 $0.26/0.09\\approx2.89$；先验 20% → ' + pc(post1(PRIOR)) + '。',
              '**三个红灯**：若独立，似然比 $2.89^3\\approx24$，后验 ' + pc(postInd(PRIOR, 3)) + '；示意的相依模型，后验 ' + pc(postDep(PRIOR, 3)) + '。',
              '**相依证据**：先按看不见的类型分开（全概率公式），类型内部才相乘。已知第一个误报了，第二个也误报的概率从 9% 升到 ' + pc(PR.allFlag(LH, 2) / PR.allFlag(LH, 1)) + '。',
              '**写作者**：非母语者的作文被 7 个检测器平均误报 61%（梁伟欣等 2023）；同样的红灯，后验只有 ' + pc(post1(PRIOR, LNN)) + '（一个）、' + pc(postDep(PRIOR, 3, LNN)) + '（三个）。',
              '**上界**：相依时 $\\Lambda_k\\le\\frac1{w_H}(a_A/a_H)^k$；若人写的"规整型"报警率更高，红灯越多越像人写。',
              '**法庭上的同一种错误**：柯林斯案（1968）把不独立的特征相乘，又把"随机一对符合的概率"当成"无辜的概率"；另有一对符合的概率在 40% 以上。萨莉·克拉克案把 1/8543 平方，又只看了一种解释有多罕见。',
              '**学校**：检测分数是线索，不是证据；误报率要问"在谁身上测的"。',
            ],
            next: '卷二《无穷》：让一个大语言模型永远写下去。它迟早会一字不差地写出一整部《三体》吗？可能的输出有无穷多种，"数个数"不够用了——我们需要一种新的概率：测度。',
          });
        },
      },
    ],
  });
})();
