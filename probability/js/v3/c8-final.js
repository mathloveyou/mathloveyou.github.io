/* =========================================================
   《偶然》卷三 · 第八章 3:3（终章：一场决赛的概率）
   ---------------------------------------------------------
   幕表：
    1 recap      · story                · 再看一次决赛（120 分钟时间轴 + 八块拼图）
    2 strength   · lesson               · 两队有多强（强度估计的完整推导，W.qed）
    3 matrix     · lesson               · 比分矩阵                       → 卡 d8-model（揭晓序章 v3.kickoff.33）
      film       · film                 · 长镜头：一千场决赛（js/v3/films/f8-final.js，插在 matrix 之后）
    4 extra      · lesson               · 再踢 30 分钟（加时公式，W.qed） → 卡 d8-et（猜 v3.final.et33）
    5 pens       · lesson               · 点球大战                       （猜 v3.final.level）
    6 dixon      · lesson               · 模型哪里不够（三个修正方向，示意参数）
    7 clarke     · case · 军事史（两节）· 伦敦的飞弹，完整复盘            （猜 v3.final.v1zero）
    8 cancer     · world · 公共卫生     · 癌症聚集与德州神枪手
    9 stars      · world · 天文         · 夜空的星星
   10 odds       · world · 商业         · 读懂赔率（只做隐含概率换算，示意赔率）
   11 trial      · boss（3 星）         · 终章试炼（全卷综合，十题三颗心）
   12 epilogue   · story                · 3:3（七行纸带、朱色印章）       → 卡 d8-final；"全卷手记"
   13 milestone  · reward               · 里程碑：3:3（直觉记录散点；预告卷四《平均》）
   终极问题：λ̄ = 168/128 = 1.3125；λ阿 ≈ 1.270、λ法 ≈ 1.376；胜平负 34.5% / 26.1% / 39.4%；
             P(2:2) = 5.41%，P(3:3, 90′) = 1.05%，P(3:3, 120′) = 0.92%；点球每脚 26/41 时五轮打平 25.7%。
             所有数字由 PR3 实时算出；模拟一律用 PR.rng，批量模拟用 PR3.batch。
   规格见 ouran/VOLUME3.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const SERIF = '"Noto Serif SC", "Songti SC", serif';
  const pc = (x, d) => PR.pct(x, d);
  const f2 = x => U.fmt(x, 2, { fixed: true });
  const f3 = x => U.fmt(x, 3, { fixed: true });
  const more = (ctx, parent, els) => { if (!ctx.more(els)) els.forEach(e => parent.appendChild(e)); };
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（存档恢复时直接接在猜测框后面，只出现一次） */
  function guessThen(parent, ctx, o, reveal) {
    let restored = false;
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, r) => { if (r) restored = true; else more(ctx, parent, reveal(v, false)); },
    }));
    if (restored) reveal(g.value, true).forEach(e => parent.appendChild(e));
    return g;
  }

  /* ---------- 关键数字（实时算） ---------- */
  const DATA = PR3.WC2022;
  const LBAR = PR3.lambda();                                  // 168 / 128
  const GOALS90 = PR3.teamGoals().reduce((a, b) => a + b, 0);
  const REC_A = PR3.teamRecord('Argentina', { before: 'Final' });
  const REC_F = PR3.teamRecord('France', { before: 'Final' });
  const [LA, LF] = PR3.strength('Argentina', 'France');
  const NMAT = 12;
  const M90 = PR3.scoreMatrix(LA, LF, NMAT);
  const OUT = PR3.outcome(M90);
  const P22 = M90[2][2], P33 = M90[3][3];
  /** 从 90 分钟比分矩阵出发：恰好以 3:3 踢完 120 分钟的概率（加时进球率乘 m） */
  const p120 = (M, la, lf, m = 1) => { let s = 0; for (let k = 0; k <= 3; k++) s += M[k][k] * PR3.pois(la * m / 3, 3 - k) * PR3.pois(lf * m / 3, 3 - k); return s; };
  const P33E = p120(M90, LA, LF);
  const PENS = (() => { let made = 0, taken = 0; DATA.forEach(m => { if (m.pens) { made += m.pens[0] + m.pens[2]; taken += m.pens[1] + m.pens[3]; } }); return { made, taken, p: made / taken }; })();
  const SH = PR3.shootoutDetail(PENS.p, PENS.p);
  /** 冠军概率（模型）：90 分钟胜 + 加时胜 + 加时仍平 × 点球胜 */
  function champion(la, lf, p1, p2) {
    const M = PR3.scoreMatrix(la, lf, NMAT), o = PR3.outcome(M);
    let etW = 0, etD = 0;
    for (let k = 0; k < NMAT - 2; k++) { const E = PR3.extraTime(la, lf, [k, k], { n: NMAT }), q = PR3.outcome(E); etW += M[k][k] * q.win; etD += M[k][k] * q.draw; }
    const sw = PR3.shootout(p1, p2);
    return { win90: o.win, etW, etD, pens: etD * sw, total: o.win + etW + etD * sw };
  }
  const CHAMP = champion(LA, LF, PENS.p, PENS.p);
  const KICK33 = Math.pow(PR3.pois(LBAR, 3), 2);              // 序章问的：λ̄ 独立泊松下一场比赛 90 分钟 3:3
  const DRAWS = DATA.filter(m => m.x === m.y).length, ZZ = DATA.filter(m => m.x === 0 && m.y === 0).length;
  const ZZ_PRED = DATA.length * Math.pow(PR3.pois(LBAR, 0), 2);
  const OVR = (() => { const g = PR3.teamGoals(), n = g.length, m = g.reduce((a, b) => a + b, 0) / n; const v = g.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1); return { m, v, r: m * m / (v - m) }; })();
  const ZH = {
    Qatar: '卡塔尔', Ecuador: '厄瓜多尔', Senegal: '塞内加尔', Netherlands: '荷兰', England: '英格兰', Iran: '伊朗', 'United States': '美国', Wales: '威尔士',
    Argentina: '阿根廷', 'Saudi Arabia': '沙特', Mexico: '墨西哥', Poland: '波兰', Denmark: '丹麦', Tunisia: '突尼斯', France: '法国', Australia: '澳大利亚',
    Germany: '德国', Japan: '日本', Spain: '西班牙', 'Costa Rica': '哥斯达黎加', Morocco: '摩洛哥', Croatia: '克罗地亚', Belgium: '比利时', Canada: '加拿大',
    Switzerland: '瑞士', Cameroon: '喀麦隆', Brazil: '巴西', Serbia: '塞尔维亚', Uruguay: '乌拉圭', 'South Korea': '韩国', Portugal: '葡萄牙', Ghana: '加纳',
  };
  const zh = n => ZH[n] || n;
  /** 决赛的六个进球（分钟；ESPN 与维基百科决赛页面） */
  const FINAL_GOALS = [
    { t: 23, team: 'A', who: '梅西（点球）' }, { t: 36, team: 'A', who: '迪马利亚' },
    { t: 80, team: 'F', who: '姆巴佩（点球）' }, { t: 81, team: 'F', who: '姆巴佩' },
    { t: 108, team: 'A', who: '梅西' }, { t: 118, team: 'F', who: '姆巴佩（点球）' },
  ];
  const FINAL_PENS = { A: [1, 1, 1, 1], F: [1, 0, 0, 1] };   // 法国先罚

  /* ---------- 直觉记录：揭晓序章的 v3.kickoff.33 ---------- */
  const guessOf = id => { const S = Book.data(); return (S.guesses && S.guesses[id]) || null; };
  /** 序章的刻度可能是 0–1、百分数或 log10：按存档里的刻度换算 */
  const unitOf = g => (!g || !g.scale ? 'raw' : g.scale[0] < 0 ? 'log' : g.scale[1] > 1.5 ? 'pct' : 'prob');
  const toProb = (g, v) => { const u = unitOf(g); return u === 'log' ? Math.pow(10, v) : u === 'pct' ? v / 100 : v; };
  const fromProb = (g, p) => { const u = unitOf(g); return u === 'log' ? Math.log10(p) : u === 'pct' ? p * 100 : p; };
  function revealKick(ctx) {
    const id = 'v3.kickoff.33', g = guessOf(id);
    if (!g) return '（你没有在序章锁定这个猜测。）按 $\\lambda=' + LBAR + '$ 的独立泊松，一场世界杯比赛 90 分钟踢成 3:3 的概率是 **' + pc(KICK33, 2) + '**。';
    if (typeof g.v !== 'number' || !g.scale) {
      PR.reveal(ctx, id);
      return '你在序章选的是：{s|' + U.md(String(g.v)) + '}。真相（$\\lambda=' + LBAR + '$ 的独立泊松）：{a|' + pc(KICK33, 2) + '}。';
    }
    if (g.truth == null) PR.reveal(ctx, id, fromProb(g, KICK33)); else PR.reveal(ctx, id);
    const mine = toProb(g, g.v), truth = g.truth != null ? toProb(g, g.truth) : KICK33;
    const ratio = mine / truth;
    return '你在序章的猜测：{s|' + pc(mine, 2) + '}；真相（$\\lambda=' + LBAR + '$ 的独立泊松）：{a|' + pc(truth, 2) + '}，约 ' + Math.round(1 / truth) + ' 场一次。' +
      (ratio > 0.7 && ratio < 1.4 ? '很准。' : ratio >= 1.4 ? '你猜高了：3:3 听起来"常见"，是因为它总被记住。' : '你猜低了。');
  }

  /* ---------- 样式 ---------- */
  if (!document.getElementById('css-d8-final')) {
    document.head.appendChild(el('style', {
      id: 'css-d8-final', text: `
.d8-keys { grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 5px; }
.d8-keys .ck { font-size: 13px; }
.d8-keys .ck.d8-wide { grid-column: span 2; letter-spacing: .04em; font-family: var(--sans); }
.d8-keys .ck.d8-fresh { animation: d8-lit 1.8s var(--ease) both; }
@keyframes d8-lit {
  0% { transform: scale(1); }
  28% { transform: scale(1.18); box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 30%, transparent), 0 0 42px color-mix(in srgb, var(--accent) 90%, transparent); }
  100% { transform: none; }
}
@media (max-width: 560px) { .calc-keys.d8-keys { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
.d8-keyseg { flex-wrap: wrap; }
.tape.d8-tape { max-height: 214px; }
.d8-tape .tp-line:not(.tp-x) { grid-template-columns: 44px minmax(0, 1fr) auto; }
.d8-tape .tp-t { color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.d8-tape .tp-s { color: var(--ink); }
.d8-tape .tp-line.d8-a .tp-s, .d8-tape .tp-line.d8-a .tp-k { color: var(--accent); }
.d8-tape .tp-line.d8-b .tp-s, .d8-tape .tp-line.d8-b .tp-k { color: var(--green); }
.d8-tape .tp-line.d8-p .tp-s, .d8-tape .tp-line.d8-p .tp-k { color: var(--blue); }
.d8-tape .tp-line.d8-e .tp-s, .d8-tape .tp-line.d8-e .tp-k { color: var(--violet); }
.d8-tape .tp-line.d8-s .tp-s, .d8-tape .tp-line.d8-s .tp-k { color: var(--gold); }
.d8-trial-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 18px 0; }
.d8-trial-body { padding: 14px 18px 18px; }
.d8-trial-body .num-input { margin-top: 6px; }
.d8-boon-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
.d8-boon { text-align: left; padding: 16px; border: 1px solid var(--rule); border-radius: 12px; background: var(--panel); cursor: pointer; font: inherit; color: var(--ink-2); transition: border-color .15s, transform .08s; }
.d8-boon:hover:not(:disabled) { border-color: var(--gold); }
.d8-boon:disabled { opacity: .45; cursor: not-allowed; }
.d8-boon b { display: block; font: 700 16px/1.5 var(--serif); color: var(--ink); margin-bottom: 4px; }
.d8-boon svg.ic { width: 15px; height: 15px; vertical-align: -2px; }
@media (max-width: 640px) {
  .d8-boon-row { grid-template-columns: 1fr; }
  .tape.d8-tape { margin: 8px 8px 0; font-size: 11px; }
  .d8-tape .tp-line { gap: 6px; padding: 3px 6px; }
  .d8-tape .tp-line:not(.tp-x) { grid-template-columns: 30px minmax(0, 1fr) auto; }
}
`,
    }));
  }

  /* ---------- 小件 ---------- */
  /** 八块拼图键；最后一块"⚽ 3:3"在 lit 时点亮 */
  function questKeys(lit) {
    const keys = el('div', { class: 'calc-keys d8-keys' });
    const vol = Book.volById('v3');
    ((vol && vol.quest) || []).forEach(q => {
      const last = q.ch === 'final';
      const on = last ? !!lit : true;
      keys.appendChild(el('span', { class: 'ck ' + (on ? 'lit' : 'off') + (last ? ' d8-wide' : ''), text: last ? q.key + ' 3:3' : q.key, title: q.title }));
    });
    return keys;
  }
  /** 朱色印章"3:3"（像素坐标）：中心 (cx, cy)，边长 s；k ∈ [0,1] 盖下去的进度。斑驳的留白用固定种子 */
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
    c.font = '700 ' + Math.round(s * 0.42) + 'px ' + SERIF;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('3:3', 0, s * 0.03);
    c.lineWidth = s * 0.025; c.strokeStyle = Theme.a(C().panel, 1);
    rr(-s / 2 + s * 0.08, -s / 2 + s * 0.08, s * 0.84, s * 0.84, r * 0.6); c.stroke();
    const rg = PR.rng(20221218);
    for (let i = 0; i < 70; i++) {
      const x = (rg() - 0.5) * s, y = (rg() - 0.5) * s, rad = s * (0.004 + rg() * 0.016);
      c.globalAlpha = (0.25 + rg() * 0.5) * U.clamp(k * 2.2, 0, 1) * p.ga;
      c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    c.restore();
  }
  /** 120 分钟时间轴（世界坐标 x ∈ [x0, x1] 对应 0–120 分钟）：两条进球轨道 */
  function drawTimeline(p, o) {
    const c = C(), X = m => o.x0 + (o.x1 - o.x0) * m / 120, yA = o.yA, yF = o.yF, t = o.t;
    p.rect(X(90), yF - 1.2, X(120) - X(90), yA - yF + 2.4, { fill: Theme.a(c.violet, 0.08), stroke: false });
    p.seg(X(0), yA, X(120), yA, { color: Theme.a(c.accent, 0.35), width: 1.2, glow: false });
    p.seg(X(0), yF, X(120), yF, { color: Theme.a(c.green, 0.35), width: 1.2, glow: false });
    [0, 45, 90, 105, 120].forEach(m => {
      p.seg(X(m), yF - 0.9, X(m), yA + 0.9, { color: Theme.a(c.ink2, m === 90 ? 0.45 : 0.18), width: 1, dash: m === 90 ? null : [3, 4], glow: false });
      p.label(m + '′', X(m), yF - 1.7, { align: 'center', size: 10.5, num: true, color: c.muted });
    });
    p.label('加时', (X(90) + X(120)) / 2, yA + 1.8, { align: 'center', size: 11, color: c.violet });
    o.goals.forEach(g => {
      if (g.t > t) return;
      const y = g.team === 'A' ? yA : yF, col = g.team === 'A' ? c.accent : c.green;
      p.dot(X(g.t), y, { r: 6, color: col });
      if (o.names) p.label(g.t + '′', X(g.t), y + (g.team === 'A' ? 1.6 : -1.6), { align: 'center', size: 10.5, num: true, color: col });
    });
    if (t < 120) p.seg(X(t), yF - 1.2, X(t), yA + 1.2, { color: c.gold, width: 2, glow: false });
  }

  /* ---------- 公式卡 ---------- */
  Book.card({
    id: 'd8-model', chapter: 'final', name: '两队强度 → 比分矩阵',
    formula: '\\lambda_{\\cA{A}}=\\frac{\\bar g_{\\cA{A}}\\,\\bar c_{\\cB{B}}}{\\bar\\lambda},\\qquad P(\\cA{X}=i,\\cB{Y}=j)=\\frac{e^{-\\lambda_A}\\lambda_A^i}{i!}\\cdot\\frac{e^{-\\lambda_B}\\lambda_B^j}{j!}',
    desc: '乘法模型：$A$ 对 $B$ 的进球率 = 平均进球率 × $A$ 的进攻系数 × $B$ 的防守系数，系数用场均进、失球除以平均来估计。两队进球独立、各自泊松，比分矩阵的每一格是两个边缘之积；胜、平、负是对角线下方、对角线上、上方各自的和。决赛：$\\lambda_{\\text{阿}}\\approx1.27$，$\\lambda_{\\text{法}}\\approx1.38$。',
  });
  Book.card({
    id: 'd8-et', chapter: 'final', name: '加时：同一个泊松过程再走 30 分钟',
    formula: 'P(\\text{120′ 恰好 }3{:}3)=\\sum_{k=0}^{3}P(k{:}k)\\;\\mathrm{Pois}_{\\lambda_A/3}(3-k)\\;\\mathrm{Pois}_{\\lambda_B/3}(3-k)',
    desc: '进球时刻近似泊松过程：不相交时段里的进球数独立，30 分钟的进球数是 $\\mathrm{Pois}(\\lambda/3)$。只有 90 分钟打平才进加时，所以从 0:0、1:1、2:2、3:3 四条路走到 3:3。"2:2 再各进一球"与"3:3 之后都不进"的概率恰好相等。',
  });
  Book.card({
    id: 'd8-final', chapter: 'final', name: '终极问题的答案：3:3 约百分之一',
    formula: 'P(3{:}3,\\,90′)\\approx1.05\\%,\\qquad P(3{:}3,\\,120′)\\approx0.92\\%',
    desc: '用 2022 年的数据：$\\bar\\lambda=168/128$，两队决赛前 6 场估出 $\\lambda_{\\text{阿}}\\approx1.27$、$\\lambda_{\\text{法}}\\approx1.38$；独立泊松的比分矩阵给出 90 分钟 2:2 约 5.4%、3:3 约 1.05%；加时再走 30 分钟，120 分钟后恰好 3:3 约 0.92%，大约一百多场决赛才有一次。点球每脚 63.4% 时五轮打平约 25.7%。',
  });

  Book.chapter({
    id: "final",
    title: "3:3",
    subtitle: "终章：一场决赛的概率",
    blurb: "两队强度、比分矩阵、加时与点球：把这一卷的分布全部用上。",
    question: "把这一卷的工具全部用上：**赛前能算出这场决赛的比分概率吗？3:3 有多罕见？**",
    outro: "",
    scenes: [
      /* ================= 1 叙事：再看一次决赛 ================= */
      {
        id: 'recap', kind: 'story', title: '再看一次决赛',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2022 年 12 月 18 日，卢赛尔体育场。阿根廷对法国：90 分钟 2:2，加时 3:3，点球 4:2。右边是那 120 分钟，拖动金色的竖线，看比分怎样一步步走到 3:3。',
            '阿根廷用{a|朱色}，法国用{b|绿色}（本卷的约定：第一队朱、第二队绿）。进球时刻以维基百科与 ESPN 的比赛记录为准。',
            '七章，七块拼图。点一块，看它在这场决赛里说了什么。这一章把它们合起来：赛前，这场比赛的比分能不能算出来？3:3 有多罕见？',
          ]);
          const KEYS = [
            { k: 'B', cap: '**第一章 · 二项**：点球大战每队五脚，罚进数近似 $B(5,p)$。决赛阿根廷 4 罚 4 中，法国 4 罚 2 中（右端的小圆点，法国先罚）。' },
            { k: 'G', cap: '**第二章 · 几何**：五轮打平就进"突然死亡"；每轮"一进一失"的概率是 $2p(1-p)$，第几轮分出胜负服从几何分布。' },
            { k: 'λ', cap: '**第三章 · 泊松**：每队每场进球近似泊松。2022 年 90 分钟共 ' + GOALS90 + ' 球、128 个"队·场"，$\\bar\\lambda=' + LBAR + '$；方差是均值的 ' + U.fmt(OVR.v / OVR.m, 2) + ' 倍——每队强度不同。' },
            { k: 'f', cap: '**第四章 · 指数**：进球时刻近似泊松过程，两球间隔近似指数分布。80′、81′ 两球只隔一分钟：指数分布的密度在 0 附近最高，短间隔并不稀奇。' },
            { k: 'N', cap: '**第五章 · 正态**：一届 64 场的总进球是 128 个泊松之和，近似正态；168 落在钟形的中间。' },
            { k: '±', cap: '**第六章 · 净胜球**：$X-Y$ 是两个泊松之差（斯凯拉姆分布）；90 分钟打平就是净胜球为 0。' },
            { k: '(X,Y)', cap: '**第七章 · 随机向量**：比分是一对数；比分矩阵的每一格是一个联合概率。2022 年 0:0 有 ' + ZZ + ' 场，独立泊松只预测 ' + U.fmt(ZZ_PRED, 1) + ' 场。' },
            { k: '⚽', cap: '**第八章**：两队强度 → 比分矩阵 → 加时 → 点球，一步步算到 3:3。' },
          ];
          let key = 'λ', t = 120;
          const F = W.figure(fig, { title: '2022 年 12 月 18 日 · 120 分钟', legend: [['accent', '阿根廷'], ['green', '法国'], ['gold', '此刻']] });
          const score = tt => { let a = 0, b = 0; FINAL_GOALS.forEach(g => { if (g.t <= tt) { if (g.team === 'A') a++; else b++; } }); return [a, b]; };
          const p = new Plot(F.body, {
            xmin: -4, xmax: 138, ymin: -1, ymax: 15, height: 230, axes: false, grid: false,
            draw(p) {
              const c = C();
              drawTimeline(p, { x0: 0, x1: 120, yA: 9, yF: 4, t, goals: FINAL_GOALS, names: true });
              p.label('阿根廷', -3.5, 11.6, { size: 12, color: c.accent, weight: '600' });
              p.label('法国', -3.5, 1.6, { size: 12, color: c.green, weight: '600' });
              const [a, b] = score(t);
              p.label(a + ' : ' + b, 60, 13.6, { align: 'center', size: 22, mono: true, color: c.ink, weight: '600' });
              p.label(t >= 120 ? '120′ 结束' : Math.floor(t) + '′', 84, 13.6, { size: 12, mono: true, color: c.gold });
              // 点球：法国先罚
              p.label('点球', 130, 13.6, { align: 'center', size: 11, color: c.muted });
              const show = t >= 120;
              p.px(cx => ['A', 'F'].forEach(s => FINAL_PENS[s].forEach((ok, i) => {
                const x = p.X(124.5 + i * 3.2), y = p.Y(s === 'A' ? 9 : 4), col = s === 'A' ? c.accent : c.green;
                cx.beginPath(); cx.arc(x, y, 4.2, 0, 6.2832);
                if (show && ok) { cx.fillStyle = col; cx.fill(); }
                else { cx.lineWidth = 1.4; cx.strokeStyle = show ? col : Theme.a(c.ink2, 0.3); cx.stroke(); }
              })));
              if (show) { p.label('4', 138, 9, { align: 'right', size: 12, mono: true, color: c.accent }); p.label('2', 138, 4, { align: 'right', size: 12, mono: true, color: c.green }); }
            },
          });
          p.handle({ get: () => [Math.min(t, 120), 6.5], set: x => { t = U.clamp(x, 0, 120); upd(); }, color: 'gold' });
          const seg = W.seg(KEYS.map(o => ({ label: o.k, value: o.k })), { value: key, onChange: v => { key = v; upd(); } });
          seg.classList.add('d8-keyseg');
          let loop = null;
          const play = W.playBtn(on => {
            if (loop) { loop.stop(); loop = null; }
            if (on) { if (t >= 120) t = 0; loop = U.loop(dt => { t = Math.min(120, t + dt * 8); upd(); if (t >= 120) { play.playing = false; loop = null; return false; } }); }
          }, { small: true, label: '重放 120 分钟' });
          F.controls.append(seg, play);
          const ro = W.readouts(fig);
          const rS = W.readout('比分', { parent: ro, color: 'gold' });
          const rG = W.readout('此刻之前的进球', { parent: ro });
          function upd() {
            const [a, b] = score(t), last = FINAL_GOALS.filter(g => g.t <= t).slice(-1)[0];
            rS.set(a + ':' + b + (t >= 120 ? '（点球 4:2）' : ''));
            rG.set(last ? last.t + '′ ' + last.who : '还没有');
            F.setCaption(KEYS.find(o => o.k === key).cap);
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：两队有多强 ================= */
      {
        id: 'strength', kind: 'lesson', title: '两队有多强',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '全届平均每队每场 $' + LBAR + '$ 球，可阿根廷和法国不是"平均的球队"。要算这场决赛，先给每支球队一个自己的 $\\lambda$。' });
          U.paras(text, [
            '第三章看到：把强队弱队混在一起，进球数比单一泊松更散（方差是均值的 ' + U.fmt(OVR.v / OVR.m, 2) + ' 倍）。这正说明每队的 $\\lambda$ 不一样。',
            '决赛前，阿根廷踢了 ' + REC_A.played + ' 场（90 分钟内）进 {a|' + REC_A.scored + '} 失 ' + REC_A.conceded + '，法国 ' + REC_F.played + ' 场进 {b|' + REC_F.scored + '} 失 ' + REC_F.conceded + '（数据来自维基百科 2022 FIFA World Cup 各场页面）。',
            '一个进得多的队，遇上一个丢得多的队，进球应该更多：最简单的写法是把"进攻"和"对手的防守"**相乘**。',
          ]);
          U.paras(text, [
            '**模型**：$A$ 对 $B$ 的进球数 $\\sim\\mathrm{Pois}(\\lambda_{AB})$，$\\lambda_{AB}=\\bar\\lambda\\,a_A\\,d_B$。$a_A$ 是 $A$ 的进攻系数，$d_B$ 是 $B$ 的防守系数，平均的球队都是 1。',
            '**估进攻**：$A$ 面对的对手平均而言是"平均防守"，所以 $A$ 的场均进球 $\\bar g_A\\approx\\bar\\lambda\\,a_A$。泊松分布的均值就是 $\\lambda$，用样本均值去估它：$a_A\\approx\\bar g_A/\\bar\\lambda$。',
            '**估防守**：同理，$B$ 的场均失球 $\\bar c_B\\approx\\bar\\lambda\\,d_B$，所以 $d_B\\approx\\bar c_B/\\bar\\lambda$。',
            '**代回**：$\\lambda_{AB}\\approx\\bar\\lambda\\cdot\\dfrac{\\bar g_A}{\\bar\\lambda}\\cdot\\dfrac{\\bar c_B}{\\bar\\lambda}=\\dfrac{\\bar g_A\\,\\bar c_B}{\\bar\\lambda}$。乘以对手的防守，除以平均：除一次是因为两个系数各带了一个 $\\bar\\lambda$。',
            '**决赛**：$\\lambda_{\\text{阿}}=\\dfrac{' + REC_A.scored + '/' + REC_A.played + '\\times' + REC_F.conceded + '/' + REC_F.played + '}{' + LBAR + '}\\approx' + f3(LA) + '$，$\\lambda_{\\text{法}}=\\dfrac{' + REC_F.scored + '/' + REC_F.played + '\\times' + REC_A.conceded + '/' + REC_A.played + '}{' + LBAR + '}\\approx' + f3(LF) + '$。',
          ].map((t, i) => '**' + '一二三四五六'[i] + '**　' + t));
          W.qed(text);
          W.keybox(text, {
            title: '两队有多强',
            tex: '\\lambda_{\\cA{\\text{阿}}}=\\frac{\\bar g_{\\cA{\\text{阿}}}\\,\\bar c_{\\cB{\\text{法}}}}{\\bar\\lambda}\\approx' + f2(LA) + ',\\qquad \\lambda_{\\cB{\\text{法}}}=\\frac{\\bar g_{\\cB{\\text{法}}}\\,\\bar c_{\\cA{\\text{阿}}}}{\\bar\\lambda}\\approx' + f2(LF),
            note: '决赛前两队各失 ' + REC_A.conceded + '、' + REC_F.conceded + ' 球，法国多进 ' + (REC_F.scored - REC_A.scored) + ' 球，所以模型里法国略强一点。',
          });
          U.paras(text, [
            '右边每个点是一支球队（决赛的两队只算决赛之前）。点一个点，把它设为第一队或第二队，看任意两队对阵时模型给出的 $\\lambda$。',
            '这是一个很粗的估计：6 场太少，对手强弱也不一样。真正的模型（如迪克森与科尔斯 1997）用全部比赛同时拟合所有球队的系数，思路相同。',
          ]);
          const teams = [...new Set(DATA.flatMap(m => [m.a, m.b]))].map(n => {
            const r = PR3.teamRecord(n, { before: 'Final' });
            return { n, g: r.scored / r.played, c: r.conceded / r.played, played: r.played };
          });
          let t1 = 'Argentina', t2 = 'France', slot = 1;
          const T = n => teams.find(o => o.n === n);
          const lam = (a, b) => T(a).g * T(b).c / LBAR;
          const F = W.figure(fig, { title: '32 支球队：场均进球 vs 场均失球', legend: [['gold', '球队（90 分钟）'], ['accent', '第一队'], ['green', '第二队'], ['violet', '平均', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -0.15, xmax: 4, ymin: -0.15, ymax: 3, height: 270, xstep: 1, ystep: 1, xlabel: '场均失球', ylabel: '场均进球',
            draw(p) {
              const c = C();
              p.vline(LBAR, { color: c.violet, alpha: 0.6 }); p.hline(LBAR, { color: c.violet, alpha: 0.6 });
              teams.forEach(o => { if (o.n !== t1 && o.n !== t2) p.dot(o.c, o.g, { r: 3.6, color: Theme.a(c.gold, 0.75), glow: false, ring: 0 }); });
              [[t1, c.accent, -1], [t2, c.green, 1]].forEach(([n, col, sd]) => { const o = T(n); p.dot(o.c, o.g, { r: 6, color: col }); p.label(zh(n), o.c, o.g, { dx: 10 * sd, dy: sd < 0 ? 9 : -9, align: sd < 0 ? 'right' : 'left', size: 12, color: col, weight: '600', bg: true }); });
            },
          });
          p.pointer({
            down(x, y) {
              let best = null, bd = Infinity;
              teams.forEach(o => { const d = Math.hypot(p.X(o.c) - p.X(x), p.Y(o.g) - p.Y(y)); if (d < bd) { bd = d; best = o; } });
              if (!best || bd > 24) return;
              if (slot === 1 && best.n !== t2) t1 = best.n; else if (slot === 2 && best.n !== t1) t2 = best.n;
              upd();
            },
          });
          F.controls.append(
            W.seg([{ label: '点选第一队', value: 1 }, { label: '点选第二队', value: 2 }], { value: slot, onChange: v => { slot = v; } }),
            W.btn('回到决赛', () => { t1 = 'Argentina'; t2 = 'France'; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const r1 = W.readout('第一队 λ', { parent: ro, color: 'accent' });
          const r2 = W.readout('第二队 λ', { parent: ro, color: 'green' });
          const rO = W.readout('胜 · 平 · 负（90′）', { parent: ro, color: 'blue' });
          function upd() {
            const l1 = lam(t1, t2), l2 = lam(t2, t1), o = PR3.outcome(PR3.scoreMatrix(l1, l2, NMAT));
            r1.setLabel(zh(t1) + ' 的 λ'); r2.setLabel(zh(t2) + ' 的 λ');
            r1.set(f2(l1)); r2.set(f2(l2));
            rO.set(pc(o.win, 0) + ' · ' + pc(o.draw, 0) + ' · ' + pc(o.loss, 0));
            F.setCaption(zh(t1) + '：场均进 ' + f2(T(t1).g) + '、失 ' + f2(T(t1).c) + '（' + T(t1).played + ' 场）；' + zh(t2) + '：场均进 ' + f2(T(t2).g) + '、失 ' + f2(T(t2).c) + '（' + T(t2).played + ' 场）。左上方（进得多、丢得少）是强队。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：比分矩阵 ================= */
      {
        id: 'matrix', kind: 'lesson', title: '比分矩阵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '有了两个 $\\lambda$，还要把两队放进同一张表：比分是一对数，要的是它的**联合分布**。' });
          U.paras(text, [
            '最简单的模型（马厄 1982）：两队进球**独立**，各自泊松。第七章说，独立时联合分布 = 边缘之积，所以比分矩阵的每一格是两个泊松概率相乘。',
          ]);
          W.keybox(text, {
            title: '比分矩阵',
            tex: 'P(\\cA{X}=i,\\ \\cB{Y}=j)=\\frac{e^{-' + f2(LA) + '}\\,' + f2(LA) + '^{\\,i}}{i!}\\cdot\\frac{e^{-' + f2(LF) + '}\\,' + f2(LF) + '^{\\,j}}{j!}',
            note: '行是阿根廷的进球（朱），列是法国的进球（绿）；对角线（平局）描紫框。',
          });
          U.paras(text, [
            '把格子按区域加起来：对角线下方是阿根廷胜，{a|' + pc(OUT.win, 1) + '}；对角线上是平局，{e|' + pc(OUT.draw, 1) + '}；上方是法国胜，{b|' + pc(OUT.loss, 1) + '}。赛前，模型认为法国略占上风。',
            '90 分钟恰好 2:2（实际的结果）：{p|' + pc(P22, 2) + '}，是平局里第三常见的比分。90 分钟就 3:3：{p|' + pc(P33, 2) + '}，大约 ' + Math.round(1 / P33) + ' 场一次。',
            '点右边任意一格看它的概率；拖两个滑块，换两支强弱不同的队，看矩阵的"重心"怎样移动。',
          ]);
          W.callout(text, { kind: 'key', title: '揭晓序章的猜测', text: [revealKick(ctx), '序章问的是"一场世界杯比赛"，用全届平均 $\\bar\\lambda$；这里两队略强于平均，所以决赛的 3:3 稍高一点：' + pc(P33, 2) + '。'] });
          let la = LA, lf = LF, hl = [3, 3], touched = false;
          const F = W.figure(fig, { title: '决赛的比分矩阵（90 分钟，独立泊松）', legend: [['accent', '阿根廷进球（行）'], ['green', '法国进球（列）'], ['violet', '平局']] });
          let M = PR3.scoreMatrix(la, lf, NMAT);
          const p = new Plot(F.body, {
            xmin: -0.75, xmax: 6.1, ymin: -0.75, ymax: 6.1, height: 300, equal: true, axes: false, grid: false,
            draw(p) { PR3.matrix(p, M, { n: 6, hl }); },
          });
          p.pointer({ down(x, y) { const j = Math.floor(x), i = Math.floor(y); if (i >= 0 && i < 6 && j >= 0 && j < 6) { hl = [i, j]; touch(); upd(); } } });
          const touch = () => { if (!touched) { touched = true; ctx.award('d8-model'); } };
          F.controls.append(
            W.slider({ label: '$\\lambda_{\\text{阿}}$', min: 0.3, max: 3, step: 0.01, value: la, color: 'accent', onInput: v => { la = v; touch(); upd(); } }),
            W.slider({ label: '$\\lambda_{\\text{法}}$', min: 0.3, max: 3, step: 0.01, value: lf, color: 'green', onInput: v => { lf = v; touch(); upd(); } }));
          const ro = W.readouts(fig);
          const rO = W.readout('阿胜 · 平 · 法胜', { parent: ro, color: 'blue' });
          const rH = W.readout('选中', { parent: ro, color: 'accent' });
          const r3 = W.readout('3:3', { parent: ro, color: 'violet' });
          function upd() {
            M = PR3.scoreMatrix(la, lf, NMAT);
            const o = PR3.outcome(M);
            rO.set(pc(o.win, 1) + ' · ' + pc(o.draw, 1) + ' · ' + pc(o.loss, 1));
            rH.setLabel('选中 ' + hl[0] + ':' + hl[1]);
            rH.set(pc(M[hl[0]][hl[1]], 2));
            r3.set(pc(M[3][3], 2));
            F.setCaption('格子越亮概率越大。$\\lambda_{\\text{阿}}=' + f2(la) + '$、$\\lambda_{\\text{法}}=' + f2(lf) + '$；最常见的比分是 ' + (() => { let b = [0, 0]; M.forEach((r, i) => r.forEach((v, j) => { if (v > M[b[0]][b[1]]) b = [i, j]; })); return b[0] + ':' + b[1]; })() + '。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：再踢 30 分钟 ================= */
      {
        id: 'extra', kind: 'lesson', title: '再踢 30 分钟',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '决赛的 3:3 不是 90 分钟踢出来的，而是 120 分钟。加时的进球怎么算？它和前 90 分钟有什么关系？' });
          U.paras(text, [
            '第四章说：进球时刻近似一个**泊松过程**。它有两条性质：长 $s$ 分钟的时段里进球数是 $\\mathrm{Pois}(\\lambda s/90)$；不相交的时段，进球数互相独立。',
          ]);
          guessThen(text, ctx, {
            id: 'v3.final.et33', label: '按这个模型，决赛**踢满 120 分钟、恰好 3:3** 的概率是多少？（90 分钟就 3:3 的概率是 ' + pc(P33, 2) + '）',
            min: 0, max: 3, step: 0.05, value: 1.5, fmt: v => U.fmt(v, 2, { fixed: true }) + '%', truth: P33E * 100,
          }, (v, restored) => {
            if (!restored) ctx.award('d8-et');
            return [W.callout(null, { kind: 'key', title: '真相', text: '**' + pc(P33E, 2) + '**（你猜的是 ' + U.fmt(v, 2, { fixed: true }) + '%），比 90 分钟的 ' + pc(P33, 2) + ' 还低一点：90 分钟 3:3 的比赛，加时里有人进球就不再是 3:3 了；而从 0:0、1:1、2:2 追上来，又要在 30 分钟里各进好几球。' })];
          });
          U.paras(text, [
            '只有 90 分钟打平才有加时，所以按 90 分钟的比分 $k{:}k$（$k=0,1,2,3$）拆成四条互斥的路。',
            '全概率公式：$P(3{:}3)=\\sum_{k=0}^{3}P(k{:}k)\\,P(\\text{加时两队各进 }3-k\\mid k{:}k)$。',
            '独立增量：加时进球与前 90 分钟无关，条件可以去掉；两队加时进球各是 $\\mathrm{Pois}(\\lambda/3)$，又彼此独立。',
            '巧合：$k=2$ 与 $k=3$ 两项**恰好相等**，因为 $P_A(2)/P_A(3)=3/\\lambda_A$，而 $\\mathrm{Pois}_{\\lambda_A/3}(1)/\\mathrm{Pois}_{\\lambda_A/3}(0)=\\lambda_A/3$，乘起来是 1；法国同理。',
            '代入两队的 $\\lambda$：$P(3{:}3,\\,120′)\\approx' + PR.pctTex(P33E, 2) + '$，约 ' + Math.round(1 / P33E) + ' 场一次。',
          ].map((t, i) => '**' + '一二三四五六'[i] + '**　' + t));
          W.qed(text);
          W.keybox(text, {
            title: '加时：同一个泊松过程再走 30 分钟',
            tex: 'P(3{:}3,\\,120′)=\\sum_{k=0}^{3}P(\\cA{k}{:}\\cB{k})\\;\\mathrm{Pois}_{\\cA{\\lambda_A}/3}(3-k)\\;\\mathrm{Pois}_{\\cB{\\lambda_B}/3}(3-k)\\approx' + PR.pctTex(P33E, 2),
          });
          let k = 2;
          const F = W.figure(fig, { title: '从 90 分钟的平局出发，再踢 30 分钟', legend: [['blue', '加时后比分的概率'], ['accent', '3:3'], ['violet', '平局']] });
          let E = PR3.extraTime(LA, LF, [k, k], { n: 8 });
          const p = new Plot(F.body, {
            xmin: -0.75, xmax: 6.1, ymin: -0.75, ymax: 6.1, height: 280, equal: true, axes: false, grid: false,
            draw(p) {
              PR3.matrix(p, E, { n: 6, hl: [3, 3] });
              const c = C();                                   // 加时里比分只增不减：达不到的格子盖掉
              for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (i < k || j < k) {
                p.rect(j, i, 0.94, 0.94, { fill: Theme.a(c.panel, 0.92), stroke: false });
                p.label('—', j + 0.47, i + 0.47, { align: 'center', size: 11, color: c.muted });
              }
            },
          });
          F.controls.append(W.seg([0, 1, 2, 3].map(i => ({ label: '90′ 是 ' + i + ':' + i, value: i })), { value: k, onChange: v => { k = v; ctx.award('d8-et'); upd(); } }));
          const ro = W.readouts(fig);
          const rK = W.readout('90′ 恰好 k:k', { parent: ro, color: 'violet' });
          const rC = W.readout('加时后 3:3 | k:k', { parent: ro, color: 'blue' });
          const rP = W.readout('这条路的贡献', { parent: ro, color: 'accent' });
          const rT = W.readout('四条路合计', { parent: ro, color: 'gold' });
          function upd() {
            E = PR3.extraTime(LA, LF, [k, k], { n: 8 });
            rK.setLabel('90′ 恰好 ' + k + ':' + k);
            rK.set(pc(M90[k][k], 2)); rC.set(pc(E[3][3], 2)); rP.set(pc(M90[k][k] * E[3][3], 3)); rT.set(pc(P33E, 2));
            const parts = [0, 1, 2, 3].map(i => pc(M90[i][i] * PR3.extraTime(LA, LF, [i, i], { n: 8 })[3][3], 3));
            F.setCaption('四条路的贡献：0:0 → ' + parts[0] + '，1:1 → ' + parts[1] + '，2:2 → ' + parts[2] + '，3:3 → ' + parts[3] + '。后两条一样大。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：点球大战 ================= */
      {
        id: 'pens', kind: 'lesson', title: '点球大战',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '120 分钟还平，就罚点球：先各罚五脚，仍平就一轮一轮"突然死亡"。第一、二章的二项与几何分布，在这里同时出场。' });
          U.paras(text, [
            '2022 年五场点球大战共罚 ' + PENS.taken + ' 脚、进 ' + PENS.made + ' 脚，罚进率 {s|' + pc(PENS.p, 1) + '}（由 64 场的比赛数据实时算出）；世界杯历史上的点球大战罚进率约七成。决赛阿根廷 4 罚 4 中、法国 4 罚 2 中，4:2。',
          ]);
          guessThen(text, ctx, {
            id: 'v3.final.level', label: '两队每脚都按 ' + pc(PENS.p, 1) + ' 罚进。**五轮踢完还打平**、要进入突然死亡的概率是多少？',
            min: 0, max: 60, step: 1, value: 15, fmt: v => U.fmt(v, 0) + '%', truth: SH.levelAfter5 * 100,
          }, v => [W.callout(null, { kind: 'key', title: '真相', text: '**' + pc(SH.levelAfter5, 1) + '**（你猜的是 ' + U.fmt(v, 0) + '%）：大约每四场点球大战，就有一场要罚到第六轮以后。罚进率越高，越容易打平：七成时 ' + pc(PR3.shootoutDetail(0.7, 0.7).levelAfter5, 1) + '，七成五时 ' + pc(PR3.shootoutDetail(0.75, 0.75).levelAfter5, 1) + '。' })]);
          W.keybox(text, {
            title: '点球大战',
            tex: 'P(\\text{五轮打平})=\\sum_{k=0}^{5}\\binom5k^{2}p^{2k}(1-p)^{10-2k},\\qquad P(\\cA{\\text{第一队胜}})=P_5(\\cA{\\text{胜}})+P(\\text{平})\\cdot\\frac{p_1(1-p_2)}{p_1(1-p_2)+p_2(1-p_1)}',
            note: '两队罚进数各是 $B(5,p)$、互相独立（第一章）；突然死亡每轮"一进一失"才分出胜负，轮数是几何分布（第二章），谁赢只看那一轮。',
          });
          U.paras(text, [
            '规则里"某方已不可能追上就提前结束"不改变胜负，所以可以当作五脚全罚完来算。',
            '右边拖两个罚进率，再按模拟：金色是模拟的频率，蓝色轮廓是精确值。两队一样准时，谁先罚并不影响这个模型里的胜率，各 50%；真实的点球大战里，心理与先后的影响仍有争论。',
          ]);
          let p1 = PENS.p, p2 = PENS.p, seed = 2022;
          const cnt = [0, 0, 0]; let nSim = 0, winSim = 0, job = null;
          const F = W.figure(fig, { title: '点球大战的三种结局', legend: [['blue', '精确'], ['gold', '模拟频率']] });
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 2.6, ymin: -0.09, ymax: 0.62, height: 250, xstep: 1, ystep: 0.1, xlabel: '', ylabel: '',
            xfmt: () => '', yfmt: y => (y >= 0 ? pc(y, 0) : ''),
            draw(p) {
              const d = PR3.shootoutDetail(p1, p2), lose5 = 1 - d.win5 - d.levelAfter5, c = C();
              [['五轮内第一队胜', c.accent], ['五轮后打平', c.violet], ['五轮内第二队胜', c.green]].forEach(([s, col], i) => p.label(s, i, -0.045, { align: 'center', size: 11.5, color: col }));
              PR.bars(p, { xs: [0, 1, 2], theory: [d.win5, d.levelAfter5, lose5], sample: nSim ? cnt.map(v => v / nSim) : null, w: 0.56, highlight: i => i === 1 });
            },
          });
          function reset() { if (job) job.cancel(); job = null; cnt[0] = cnt[1] = cnt[2] = 0; nSim = 0; winSim = 0; seed = PR.seed(); upd(); }
          function sim(n) {
            const r = PR.rng(seed + nSim);
            if (job) job.cancel();
            job = PR3.batch(n, 2000, (_, m) => {
              for (let i = 0; i < m; i++) {
                const a = r.binom(5, p1), b = r.binom(5, p2);
                if (a > b) { cnt[0]++; winSim++; } else if (a < b) cnt[2]++;
                else { cnt[1]++; for (;;) { const x = r() < p1, y = r() < p2; if (x !== y) { if (x) winSim++; break; } } }
              }
              nSim += m; upd();
            }, () => { job = null; });
          }
          F.controls.append(
            W.slider({ label: '第一队每脚 $p_1$', min: 0.4, max: 0.95, step: 0.005, value: p1, fmt: v => pc(v, 1), color: 'accent', onInput: v => { p1 = v; reset(); } }),
            W.slider({ label: '第二队每脚 $p_2$', min: 0.4, max: 0.95, step: 0.005, value: p2, fmt: v => pc(v, 1), color: 'green', onInput: v => { p2 = v; reset(); } }));
          PR.simPanel(F.controls, { verb: '模拟', steps: [1, 100, 10000], onStep: sim, onReset: reset });
          const ro = W.readouts(fig);
          const rL = W.readout('五轮打平', { parent: ro, color: 'blue' });
          const rW = W.readout('第一队最终胜（精确）', { parent: ro, color: 'accent' });
          const rS = W.readout('模拟', { parent: ro, color: 'gold' });
          function upd() {
            const d = PR3.shootoutDetail(p1, p2);
            rL.set(pc(d.levelAfter5, 1)); rW.set(pc(d.win, 1));
            rS.set(nSim ? PR.big(nSim) + ' 场 · 胜 ' + pc(winSim / nSim, 1) : '—');
            F.setCaption('突然死亡每轮分出胜负的概率 $p_1(1-p_2)+p_2(1-p_1)=' + U.fmt(p1 * (1 - p2) + p2 * (1 - p1), 3) + '$，平均要 ' + U.fmt(1 / (p1 * (1 - p2) + p2 * (1 - p1)), 2) + ' 轮（几何分布）。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 讲解：模型哪里不够 ================= */
      {
        id: 'dixon', kind: 'lesson', title: '模型哪里不够',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '"独立泊松"是一个起点，不是终点。前面几章已经看到它在三个地方不够好：每个修正，都会把 3:3 的概率推向不同的方向。' });
          U.paras(text, [
            '**过度离散**（第三章）：同一支队的状态也会起伏，进球比泊松更散。把 $\\lambda$ 再乘一个平均为 1 的随机系数（伽马分布），进球数就变成负二项；2022 年的矩估计是 $r\\approx' + U.fmt(OVR.r, 1) + '$。两头变厚：0 球和 4 球以上变多，1 到 3 球反而变少——每队恰好 3 球的 3:3 也跟着变少。',
            '**0:0 偏多**（第七章）：2022 年 64 场里 0:0 有 {s|' + ZZ + '} 场，独立泊松只预测 {p|' + U.fmt(ZZ_PRED, 1) + '} 场。迪克森与科尔斯 1997 年用英格兰联赛的数据，给 0:0、1:0、0:1、1:1 四格乘上修正因子（参数 $\\rho$）。它主要搬动低比分，3:3 只因重新归一而略变。',
            '**末段更猛**（第四章）：真实比赛里，进球率在比赛末段更高，加时里体能下降、比分紧张，也可能更容易进球。若加时的进球率是常规时间的 $m$ 倍，120 分钟的 3:3 会变多。',
            '右边选一个修正，拖它的参数（都是示意），看三个概率相对基本模型变了多少倍。',
          ]);
          const MODS = [
            { v: 'nb', label: '过度离散', par: { label: '形状参数 $r$（越小越散）', min: 1, max: 30, step: 0.1, value: Math.round(OVR.r * 10) / 10 } },
            { v: 'dc', label: '0:0 修正', par: { label: '迪克森—科尔斯 $\\rho$', min: -0.25, max: 0.1, step: 0.01, value: -0.1 } },
            { v: 'late', label: '加时更猛', par: { label: '加时进球率倍数 $m$', min: 0.7, max: 1.8, step: 0.01, value: 1.25 } },
          ];
          let mod = 'nb';
          const par = { nb: MODS[0].par.value, dc: MODS[1].par.value, late: MODS[2].par.value };
          const BASE = { z: M90[0][0], p90: P33, p120: P33E };
          /** 负二项（伽马混合）下 120′ 恰好 3:3：每队 a_k = E[Pois(λG,k)·Pois(λG/3,3−k)]，G ~ Γ(r, r) */
          function nbP120(r) {
            const KF = [6, 2, 2, 6];                     // k!(3−k)!
            const a = (l, k) => Math.pow(l, k) * Math.pow(l / 3, 3 - k) / KF[k] *
              Math.exp(r * Math.log(r) + Math.log(r) + Math.log(r + 1) + Math.log(r + 2) - (r + 3) * Math.log(r + 4 * l / 3));
            let s = 0; for (let k = 0; k <= 3; k++) s += a(LA, k) * a(LF, k);
            return s;
          }
          function variant() {
            if (mod === 'nb') {
              const r = par.nb, nb = (l, k) => PR3.negbin(r, r / (r + l), k);
              return { z: nb(LA, 0) * nb(LF, 0), p90: nb(LA, 3) * nb(LF, 3), p120: nbP120(r) };
            }
            if (mod === 'dc') { const D = PR3.dixonColes(LA, LF, par.dc, NMAT); return { z: D[0][0], p90: D[3][3], p120: p120(D, LA, LF) }; }
            return { z: BASE.z, p90: BASE.p90, p120: p120(M90, LA, LF, par.late) };
          }
          const F = W.figure(fig, { title: '相对基本模型的倍数（示意参数）', legend: [['blue', '基本模型 = 1'], ['violet', '加上修正']] });
          const KEYS = [['z', '0:0（90′）'], ['p90', '3:3（90′）'], ['p120', '3:3（120′）']];
          let V = variant();
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 2.6, ymin: -0.25, ymax: 2, height: 250, xstep: 1, ystep: 0.5, xlabel: '', ylabel: '',
            xfmt: () => '', yfmt: y => (y >= 0 ? U.fmt(y, 1) + '×' : ''),
            draw(p) {
              const c = C();
              KEYS.forEach(([, s], i) => p.label(s, i, -0.12, { align: 'center', size: 11.5, color: c.ink2 }));
              p.hline(1, { color: c.blue, dash: [6, 4], width: 1.6 });
              KEYS.forEach(([k], i) => {
                const ratio = V[k] / BASE[k];
                p.rect(i - 0.25, 0, 0.5, Math.min(1.98, ratio), { fill: Theme.a(c.violet, 0.55), color: c.violet, width: 1.4, glow: false });
                p.label(pc(V[k], 2), i, Math.min(1.98, ratio), { align: 'center', dy: -10, size: 11.5, mono: true, color: c.ink, bg: true });
              });
            },
          });
          const slWrap = el('div');
          function mkSlider() {
            slWrap.innerHTML = '';
            const P = MODS.find(o => o.v === mod).par;
            slWrap.appendChild(W.slider(Object.assign({}, P, { value: par[mod], color: 'violet', onInput: v => { par[mod] = v; upd(); } })));
          }
          F.controls.append(W.seg(MODS.map(o => ({ label: o.label, value: o.v })), { value: mod, onChange: v => { mod = v; mkSlider(); upd(); } }), slWrap);
          mkSlider();
          const ro = W.readouts(fig);
          const rZ = W.readout('0:0', { parent: ro, color: 'gold' });
          const r9 = W.readout('3:3 · 90′', { parent: ro, color: 'violet' });
          const r12 = W.readout('3:3 · 120′', { parent: ro, color: 'accent' });
          function upd() {
            V = variant();
            rZ.set(pc(V.z, 1) + '（原 ' + pc(BASE.z, 1) + '）'); r9.set(pc(V.p90, 2)); r12.set(pc(V.p120, 2));
            F.setCaption(mod === 'nb' ? '两头变厚：0:0 变多，每队 3 球这样的"中间"反而变少。$r\\to\\infty$ 时回到泊松。'
              : mod === 'dc' ? '$\\rho<0$ 让 0:0、1:1 变多、1:0 和 0:1 变少；3:3 只因重新归一而略变。'
                : '只改加时：90 分钟的概率不动，120 分钟的 3:3 随 $m$ 变化。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 案例：伦敦的飞弹（两节） ================= */
      {
        id: 'clarke', kind: 'case', tag: '军事史', title: '伦敦的飞弹，完整复盘',
        render(body, ctx) {
          const OBS = [229, 211, 93, 35, 7, 1];
          const NB = 537, NC = 576, G = 24, LV = NB / NC;
          const EXP = [0, 1, 2, 3, 4].map(k => NC * PR3.pois(LV, k)).concat([NC * (1 - PR3.poisCdf(LV, 4))]);
          const scatter = (seed, aimed) => {
            const r = PR.rng(seed), pts = [];
            const aims = aimed ? U.range(6).map(() => [3 + r() * 18, 3 + r() * 18]) : null;
            while (pts.length < NB) {
              if (!aimed) { pts.push([r() * G, r() * G]); continue; }
              const a = aims[r.int(6)], x = a[0] + 2.2 * r.normal(), y = a[1] + 2.2 * r.normal();
              if (x >= 0 && x < G && y >= 0 && y < G) pts.push([x, y]);
            }
            const cells = new Array(G * G).fill(0);
            pts.forEach(([x, y]) => { cells[Math.floor(y) * G + Math.floor(x)]++; });
            const hist = [0, 0, 0, 0, 0, 0];
            cells.forEach(v => { hist[Math.min(5, v)]++; });
            return { pts, cells, hist };
          };
          /** 地图（左）+ 每格计数的直方图（右） */
          function drawMapHist(p, S, showObs) {
            const c = C(), mx = Math.max(...S.cells, 1);
            for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
              const v = S.cells[i * G + j];
              p.rect(j, i, 0.96, 0.96, { fill: v ? Theme.a(c.gold, 0.1 + 0.5 * v / mx) : Theme.a(c.ink2, 0.05), stroke: false });
            }
            p.px(cx => {
              cx.fillStyle = Theme.a(c.ink, 0.85);
              S.pts.forEach(([x, y]) => { cx.beginPath(); cx.arc(p.X(x), p.Y(y), 1.3, 0, 6.2832); cx.fill(); });
            });
            p.rect(0, 0, G, G, { color: Theme.a(c.ink2, 0.5), width: 1, glow: false });
            const hx = k => 28 + k * 3.6, sc = 22 / 250;
            p.seg(27, 0, 49.5, 0, { color: Theme.a(c.ink2, 0.5), width: 1, glow: false });
            for (let k = 0; k < 6; k++) {
              const s = S.hist[k] * sc, t = EXP[k] * sc;
              p.rect(hx(k) - 1.2, 0, 2.4, s, { fill: Theme.a(c.gold, 0.8), stroke: false });
              p.rect(hx(k) - 1.2, 0, 2.4, t, { fill: Theme.a(c.blue, 0.06), color: c.blue, width: 1.6, glow: false });
              if (showObs) p.dot(hx(k), OBS[k] * sc, { r: 3.6, color: c.ink, glow: false, ring: 0 });
              p.label(k === 5 ? '5+' : String(k), hx(k), -1.2, { align: 'center', size: 11, num: true, color: c.muted });
              p.label(String(S.hist[k]), hx(k), Math.max(s, t), { align: 'center', dy: -9, size: 10.5, mono: true, color: c.gold });
            }
            p.label('每格的飞弹数', 38.6, -2.6, { align: 'center', size: 11, color: c.muted });
          }
          /* ---------- 第一节：均匀落点 → 每格计数 ---------- */
          const s1 = L.split(body);
          U.paras(s1.text, [
            '1944 年夏，德国的 V-1 飞弹落在伦敦。人们看到落点似乎扎堆，怀疑它能瞄准特定街区。1946 年，保险精算师克拉克（R. D. Clarke）在英国《精算师学会杂志》上发表了一页多的短文，用泊松分布回答了这个问题。',
            '他把伦敦南部的一块地区分成 {p|' + NC + '} 个 1/4 平方公里的小格，这片地区共落下 {s|' + NB + '} 枚。如果飞弹**根本瞄不准**，落点就是这块区域上的**二维均匀随机向量**（第七章）。',
          ]);
          guessThen(s1.text, ctx, {
            id: 'v3.final.v1zero', label: '若落点完全随机，' + NC + ' 个格子里，**一枚也没落**的格子大约有多少个？',
            min: 0, max: 400, step: 1, value: 100, fmt: v => U.fmt(v, 0) + ' 格', truth: OBS[0],
          }, v => [W.callout(null, { kind: 'key', title: '真相', text: '克拉克数到 **' + OBS[0] + ' 格**一枚也没有（你猜的是 ' + U.fmt(v, 0) + '）；泊松预测 ' + U.fmt(EXP[0], 1) + ' 格。平均每格将近一枚，却有四成的格子是空的——随机本来就"不均匀"。' })]);
          U.paras(s1.text, [
            '算：每一枚落进某一格的概率是 $1/' + NC + '$，彼此独立，所以一格里的枚数是 $B(' + NB + ',1/' + NC + ')$；$n$ 大、$p$ 小，近似 $\\mathrm{Pois}(\\lambda)$，$\\lambda=' + NB + '/' + NC + '\\approx' + f3(LV) + '$（第三章）。',
            '右边每按一次"再撒一次"，就用新的种子随机撒 ' + NB + ' 枚。金色是这一次模拟的每格计数，蓝色轮廓是泊松预测，墨色圆点是克拉克 1946 年的实测。',
          ]);
          let seed1 = 1944, S1 = scatter(seed1, false);
          const F1 = W.figure(s1.fig, { title: '随机撒 ' + NB + ' 枚，数一数每格', legend: [['gold', '模拟'], ['blue', '泊松预测'], ['ink2', '1946 实测']] });
          const p1 = new Plot(F1.body, {
            xmin: -0.5, xmax: 50, ymin: -4, ymax: 24.5, aspect: 0.58, axes: false, grid: false,
            draw(p) { drawMapHist(p, S1, true); },
          });
          F1.controls.append(W.btn('再撒一次', () => { seed1 = PR.seed(); S1 = scatter(seed1, false); upd1(); }, { small: true, icon: 'refresh' }));
          const ro1 = W.readouts(s1.fig);
          const rz = W.readout('空格（模拟）', { parent: ro1, color: 'gold' });
          const rmx = W.readout('最多的一格', { parent: ro1, color: 'accent' });
          function upd1() { rz.set(S1.hist[0] + ' 格'); rmx.set(Math.max(...S1.cells) + ' 枚'); F1.setCaption('左：' + NC + ' 个格子与落点（模拟）。右：每格枚数的分布。明明是均匀撒的，看上去照样"扎堆"。'); p1.request(); }
          upd1();

          /* ---------- 第二节：拟合 ---------- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '克拉克把实测与泊松预测排成一张表，做了卡方检验：',
          ]);
          PR3.fitTable(s2.text, OBS, EXP, ['0', '1', '2', '3', '4', '5+'], { params: 1, labelHead: '每格枚数', obsHead: '{s|实测}', expHead: '{p|泊松}' });
          U.paras(s2.text, [
            '卡方很小：实测与"完全随机"几乎一模一样（克拉克报告 $\\chi^2=1.17$，4 个自由度，$p\\approx0.88$）。他的结论是：数据**不支持**"飞弹能瞄准小目标"的猜测。',
            '对照右边：若飞弹真瞄准了几处目标（示意：6 个目标、落点按正态散开），空格与"挤满"的格都会远多于泊松，卡方立刻变得很大。',
            '回看：人眼很擅长在随机里看见图案。判断"扎堆"，要先问随机本身会扎成什么样——这正是泊松分布的用处，也是下面两幕（癌症聚集、夜空的星星）的同一个问题。',
          ]);
          let aimed = true, seed2 = 1946, S2 = scatter(seed2, true);
          const F2 = W.figure(s2.fig, { title: '如果真能瞄准（示意）', legend: [['gold', '模拟'], ['blue', '泊松预测']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.5, xmax: 50, ymin: -4, ymax: 24.5, aspect: 0.58, axes: false, grid: false,
            draw(p) { drawMapHist(p, S2, false); },
          });
          F2.controls.append(
            W.seg([{ label: '瞄准 6 处', value: true }, { label: '完全随机', value: false }], { value: aimed, onChange: v => { aimed = v; S2 = scatter(seed2, aimed); upd2(); } }),
            W.btn('再撒一次', () => { seed2 = PR.seed(); S2 = scatter(seed2, aimed); upd2(); }, { small: true, icon: 'refresh' }));
          const ro2 = W.readouts(s2.fig);
          const rc = W.readout('χ²（6 组）', { parent: ro2, color: 'accent' });
          const rz2 = W.readout('空格', { parent: ro2, color: 'gold' });
          function upd2() {
            let chi = 0; S2.hist.forEach((v, k) => { chi += (v - EXP[k]) ** 2 / EXP[k]; });
            rc.set(U.fmt(chi, 1)); rz2.set(S2.hist[0] + ' 格（泊松 ' + U.fmt(EXP[0], 0) + '）');
            F2.setCaption(aimed ? '瞄准时：大片空格，少数格子挤满，直方图的两头都远高于蓝色轮廓。' : '完全随机时，卡方通常只有几；4 个自由度下超过 9.5 的机会只有 5%。');
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 8 应用：癌症聚集 ================= */
      {
        id: 'cancer', kind: 'world', tag: '公共卫生', title: '癌症聚集',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一个小区里几年之内出现了好几例同一种癌症，居民很自然地怀疑附近的工厂、水源或基站。这种"聚集"可疑吗？',
            '想象一个人朝谷仓墙上随便开了几十枪，再走过去，在弹孔最密的地方画上靶心——"枪法真准"。这叫**德州神枪手谬误**：先看到聚集，再把它圈出来。',
            '右边是 400 个人口相同的社区（示意），每个社区的病例数都按同一个 $\\mathrm{Pois}(\\lambda)$ 随机产生：**没有任何原因**。朱色圈出的是病例最多的那一个。',
            '单看这个社区，"至少这么多例"的概率小得像一声警报；可问题应该是"400 个社区里**某一个**达到这么多"，它是 $1-F(k-1)^{400}$，要大上几百倍。再撒几次看看。',
            '美国的一项回顾（古德曼等，《毒理学评论》2012）整理了 1990–2011 年间 428 次社区癌症聚集调查，涉及 567 个癌症类别：确认发病率确实升高的只有 72 个（13%），作者的结论是，寻找原因的大量努力基本没有成功。',
            '这不是说聚集都不必查：而是要先问"随机会扎成什么样"，事先定好的假设比事后画的靶心有分量得多。',
          ]);
          let lam = 3, seed = 2012;
          const NG = 20;
          let cells = [];
          const roll = () => { const r = PR.rng(seed); cells = U.range(NG * NG).map(() => PR3.samplePois(r, lam)); };
          roll();
          const F = W.figure(fig, { title: '400 个社区的病例数（示意）', legend: [['gold', '病例数'], ['accent', '"最可疑"的社区']] });
          const p = new Plot(F.body, {
            xmin: -0.5, xmax: NG + 0.5, ymin: -0.5, ymax: NG + 0.5, height: 280, equal: true, axes: false, grid: false,
            draw(p) {
              const c = C(), mx = Math.max(...cells), at = cells.indexOf(mx);
              cells.forEach((v, idx) => {
                const i = Math.floor(idx / NG), j = idx % NG;
                p.rect(j, i, 0.92, 0.92, { fill: Theme.a(c.gold, 0.06 + 0.8 * v / Math.max(mx, 1)), stroke: false });
              });
              const ci = Math.floor(at / NG), cj = at % NG;
              [2.6, 1.7, 0.9].forEach((rad, k) => p.circle(cj + 0.46, ci + 0.46, rad, { color: Theme.a(c.accent, 0.9 - k * 0.15), width: 2, glow: false }));
              p.label(mx + ' 例', cj + 0.46, ci + 0.46, { align: 'center', dy: cj > 15 ? 0 : 0, dx: cj > 15 ? -38 : 38, size: 12, mono: true, color: c.accent, bg: true, weight: '600' });
            },
          });
          F.controls.append(
            W.slider({ label: '每个社区的期望病例 $\\lambda$', min: 1, max: 8, step: 0.5, value: lam, color: 'blue', onInput: v => { lam = v; roll(); upd(); } }),
            W.btn('再撒一次', () => { seed = PR.seed(); roll(); upd(); }, { small: true, icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rM = W.readout('最多的社区', { parent: ro, color: 'accent' });
          const r1 = W.readout('单看这一个：P(≥ k)', { parent: ro, color: 'blue' });
          const rA = W.readout('400 个里至少一个 ≥ k', { parent: ro, color: 'violet' });
          function upd() {
            const k = Math.max(...cells), one = 1 - PR3.poisCdf(lam, k - 1), any = 1 - Math.pow(1 - one, NG * NG);
            rM.set(k + ' 例（期望 ' + U.fmt(lam, 1) + '）'); r1.set(one < 0.0001 ? '< 0.01%' : pc(one, 2)); rA.set(pc(any, 0));
            F.setCaption('格子越亮病例越多。所有社区的风险完全相同，可最亮的那一格总像"出了问题"。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用：夜空的星星 ================= */
      {
        id: 'stars', kind: 'world', tag: '天文', title: '夜空的星星',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '反过来也成立：有时候"扎堆"真的不是随机。1767 年，英国的米歇尔（John Michell）问：如果恒星在天球上是随机撒的，昴星团那样几颗亮星挤在一起的机会有多大？他算出约 50 万分之一，于是断定昴星团是一群真正聚在一起的星。',
            '这被认为是统计推理第一次用在天文学上。方法和克拉克一样：先算出随机会是什么样子，再看实际偏离了多少。',
            '右边把一片天空切成小格，数每格的星数。完全随机（泊松）时，每格计数的方差约等于均值；真实的星团、星系团让方差明显大于均值——又是第三章的**过度离散**。',
            '20 世纪 50 年代，奈曼与斯科特用"先撒团中心、再在每个中心周围撒星系"的模型描述星系的成团（右边"成团"就是这种撒法，示意参数）。',
          ]);
          let mode = 'clump', k = 8, seed = 1767;
          const N = 360;
          let pts = [];
          function make() {
            const r = PR.rng(seed);
            pts = [];
            if (mode === 'rand') { for (let i = 0; i < N; i++) pts.push([r(), r()]); return; }
            const cs = U.range(30).map(() => [r(), r()]);
            while (pts.length < N) { const c0 = cs[r.int(30)], x = c0[0] + 0.03 * r.normal(), y = c0[1] + 0.03 * r.normal(); if (x >= 0 && x < 1 && y >= 0 && y < 1) pts.push([x, y]); }
          }
          make();
          const counts = () => { const a = new Array(k * k).fill(0); pts.forEach(([x, y]) => { a[Math.floor(y * k) * k + Math.floor(x * k)]++; }); return a; };
          const F = W.figure(fig, { title: '一片天空，切成 k × k 格', legend: [['gold', '星'], ['blue', '格子']] });
          const p = new Plot(F.body, {
            xmin: -0.02, xmax: 1.02, ymin: -0.02, ymax: 1.02, height: 280, equal: true, axes: false, grid: false,
            draw(p) {
              const c = C(), a = counts(), mx = Math.max(...a, 1);
              for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) p.rect(j / k, i / k, 1 / k, 1 / k, { fill: Theme.a(c.blue, 0.03 + 0.3 * a[i * k + j] / mx), color: Theme.a(c.blue, 0.35), width: 1, glow: false });
              p.px(cx => {
                const rg = PR.rng(7);
                pts.forEach(([x, y]) => { const b = 0.4 + 0.6 * rg(); cx.globalAlpha = p.ga * b; cx.fillStyle = c.gold; cx.beginPath(); cx.arc(p.X(x), p.Y(y), 1 + 1.4 * b, 0, 6.2832); cx.fill(); });
              });
            },
          });
          F.controls.append(
            W.seg([{ label: '成团（示意）', value: 'clump' }, { label: '完全随机', value: 'rand' }], { value: mode, onChange: v => { mode = v; make(); upd(); } }),
            W.slider({ label: '每边格数 $k$', min: 3, max: 14, step: 1, value: k, onInput: v => { k = Math.round(v); upd(); } }),
            W.btn('换一片天', () => { seed = PR.seed(); make(); upd(); }, { small: true, icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rV = W.readout('方差 / 均值', { parent: ro, color: 'violet' });
          const rE = W.readout('空格：实际 · 泊松', { parent: ro, color: 'blue' });
          function upd() {
            const a = counts(), n = a.length, m = N / n, v = a.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1);
            rV.set(U.fmt(v / m, 2)); rE.set(a.filter(x => x === 0).length + ' · ' + U.fmt(n * Math.exp(-m), 1));
            F.setCaption(mode === 'rand' ? '完全随机时，方差/均值在 1 附近摆动；看上去也有疏有密。' : '成团时方差远大于均值，空格也远多于泊松的预测。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 应用：读懂赔率 ================= */
      {
        id: 'odds', kind: 'world', tag: '商业', title: '读懂赔率',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '体育报道里常引用"赔率"，它其实是一组藏起来的概率。这一幕**只做换算**，不涉及投注；右边的赔率是示意数字，不是任何机构的真实报价。',
            '常见的"小数赔率" $d$ 的意思是：押 1 元，猜中拿回 $d$ 元（含本金）。如果这是一场公平的赌局，期望收益为 0：$p\\cdot d=1$，所以**隐含概率** $p=1/d$。',
            '可把胜、平、负三个隐含概率加起来，总是**大于 1**。多出来的部分叫"抽成"（overround）：庄家把每个结果的赔率都压低一点，无论结果如何，长期都赚这一块。',
            '要读出"市场认为的概率"，先把三项按总和归一。右边把它和本章的泊松模型并排：差别大的地方，不是模型错了就是市场错了——或者两者都只是估计。',
          ]);
          let od = [2.8, 3.1, 2.6];
          const F = W.figure(fig, { title: '赔率里的概率（示意赔率）', legend: [['gold', '归一后的隐含概率'], ['blue', '泊松模型']] });
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 2.6, ymin: -0.08, ymax: 0.62, height: 240, xstep: 1, ystep: 0.1, xlabel: '', ylabel: '',
            xfmt: () => '', yfmt: y => (y >= 0 ? pc(y, 0) : ''),
            draw(p) {
              const c = C();
              [['阿根廷胜', c.accent], ['平', c.violet], ['法国胜', c.green]].forEach(([s, col], i) => p.label(s, i, -0.04, { align: 'center', size: 11.5, color: col }));
              const imp = od.map(d => 1 / d), s = imp.reduce((a, b) => a + b, 0);
              PR.bars(p, { xs: [0, 1, 2], sample: imp.map(v => v / s), theory: [OUT.win, OUT.draw, OUT.loss], w: 0.5 });
            },
          });
          const cols = ['accent', 'violet', 'green'], labs = ['阿根廷胜', '平局', '法国胜'];
          od.forEach((d, i) => F.controls.append(W.slider({ label: labs[i] + '的赔率 $d$', min: 1.2, max: 8, step: 0.05, value: d, fixed: true, decimals: 2, color: cols[i], onInput: v => { od[i] = v; upd(); } })));
          const ro = W.readouts(fig);
          const rS = W.readout('1/d 之和', { parent: ro, color: 'gold' });
          const rM = W.readout('抽成', { parent: ro, color: 'accent' });
          const rD = W.readout('平局：市场 · 模型', { parent: ro, color: 'blue' });
          function upd() {
            const imp = od.map(d => 1 / d), s = imp.reduce((a, b) => a + b, 0);
            rS.set(pc(s, 1)); rM.set(pc(s - 1, 1)); rD.set(pc(imp[1] / s, 1) + ' · ' + pc(OUT.draw, 1));
            F.setCaption('隐含概率 ' + imp.map(v => pc(v, 1)).join('、') + '，加起来 ' + pc(s, 1) + (s > 1 ? '；多出的 ' + pc(s - 1, 1) + ' 就是抽成。' : '；不到 100%，这样的报价在现实里不会出现。'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 试炼 ================= */
      {
        id: 'trial', kind: 'boss', title: '终章试炼', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '终章试炼：十道题，把这一卷从头走一遍——二项、几何、泊松、指数、正态、卷积、联合分布，最后回到决赛。',
            '**规则**：你有 **三颗心**，答错一题失去一颗；心耗尽，试炼失败，可以重来。答完第五题有一次**补给**。最终剩下几颗心，就得几颗星。',
            '数值题可以写分数、小数或表达式（如 1/6、0.27、e^(-1)）。',
          ]);
          const log = el('div');
          text.appendChild(log);
          const qE = 1 / (2 * 0.75 * 0.25);
          const QS = [
            { q: '点球每脚罚进的概率是 0.75，各脚独立。一队**五脚全进**的概率是？', num: Math.pow(0.75, 5), rel: 0.01, e: '$B(5,0.75)$ 取 5：$0.75^5\\approx' + f3(Math.pow(0.75, 5)) + '$（第一章）。' },
            { q: '突然死亡里两队每脚都是 0.75。每轮"一进一失"才分出胜负，概率 $q=2\\times0.75\\times0.25$。平均要罚几轮？', num: qE, rel: 0.01, e: '分出胜负的轮次是几何分布，期望 $1/q=' + U.fmt(qE, 3) + '$ 轮（第二章）。' },
            { q: '每队每场进球 $\\sim\\mathrm{Pois}(' + LBAR + ')$。一队 90 分钟**零进球**的概率是？', num: Math.exp(-LBAR), rel: 0.01, e: '$e^{-' + LBAR + '}\\approx' + f3(Math.exp(-LBAR)) + '$；128 个队·场预测 ' + U.fmt(128 * Math.exp(-LBAR), 1) + ' 次，实际 42 次（第三章）。' },
            { q: '两队进球独立，分别 $\\mathrm{Pois}(1.27)$、$\\mathrm{Pois}(1.38)$。**全场总进球**服从？', o: ['$\\mathrm{Pois}(2.65)$', '$B(2,\\,0.5)$', '斯凯拉姆分布', '正态分布 $N(2.65,\\,1)$'], a: 0, e: '独立泊松之和仍是泊松，参数相加（第三章、第六章）。两者之**差**才是斯凯拉姆。' },
            { q: '进球按泊松过程发生，每 90 分钟平均 ' + LBAR + ' 球。开场 **45 分钟内一球未进**的概率是？', num: Math.exp(-LBAR / 2), rel: 0.01, e: '45 分钟的进球数是 $\\mathrm{Pois}(' + LBAR + '/2)$，取 0：$e^{-' + U.fmt(LBAR / 2, 5) + '}\\approx' + f3(Math.exp(-LBAR / 2)) + '$；等价地，第一个进球的时刻是指数分布，超过 45 分钟的概率相同（第四章）。' },
            { q: '正态分布落在 $\\mu\\pm\\sigma$ 之内的概率约是？', o: ['68%', '50%', '95%', '99.7%'], a: 0, e: '68–95–99.7（第五章）：$\\Phi(1)-\\Phi(-1)\\approx' + pc(PR3.normCdf(1) - PR3.normCdf(-1), 1) + '$。' },
            { q: '掷两颗均匀骰子，点数和为 **7** 的概率是？', num: 1 / 6, rel: 0.01, e: '卷积：$\\sum_k P(X=k)P(Y=7-k)=6/36=1/6$（第六章）。' },
            { q: '两队进球独立，$P(X=0)=0.28$，$P(Y=0)=0.25$。比分 0:0 的概率是？', num: 0.07, rel: 0.01, e: '独立 ⇔ 联合 = 边缘之积：$0.28\\times0.25=0.07$（第七章）。2022 年实际 0:0 比这多，这正是迪克森—科尔斯修正的出发点。' },
            { q: '在比分矩阵里，"平局"的概率等于？', o: ['对角线上所有格子之和', '最亮的那一格', '两个边缘分布的最大值之积', '对角线下方的格子之和'], a: 0, e: '平局 = $\\{X=Y\\}$，是对角线上各格之并；互斥，概率相加（第七章、本章）。' },
            { q: '一队 6 场进 12 球，它的对手 6 场失 5 球，全届 $\\bar\\lambda=' + LBAR + '$。按乘法模型，这一队的 $\\lambda$ 约是？', num: 2 * (5 / 6) / LBAR, rel: 0.01, e: '$\\lambda=\\bar g\\,\\bar c/\\bar\\lambda=2\\times\\tfrac56/' + LBAR + '\\approx' + f3(2 * (5 / 6) / LBAR) + '$：正是决赛里阿根廷的 $\\lambda$（本章）。' },
          ];
          const MAXH = 3;
          let qi = 0, hearts = MAXH, hints = 0, boonTaken = false, over = false, rightN = 0, told = false;
          const F = W.figure(fig, { title: '最后一块拼图之前' });
          const hEl = W.hearts(MAXH, hearts);
          const prog = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          F.extra.append(prog);
          const hintInfo = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' } });
          const head = el('div', { class: 'd8-trial-head' }, hEl, hintInfo);
          const areaEl = el('div', { class: 'd8-trial-body' });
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
              areaEl.appendChild(fb);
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
            areaEl.appendChild(el('div', { class: 'quiz-q', text: '中场休息' }));
            areaEl.appendChild(el('p', { class: 'muted', style: { margin: '0' }, text: '两样奖励，只能挑一样。' }));
            const row = el('div', { class: 'd8-boon-row' });
            const heal = el('button', { class: 'd8-boon', type: 'button', html: '<b>' + U.icon('heart') + ' 补给</b>恢复一颗心' + (hearts >= MAXH ? '（你的心是满的）' : '。') });
            const lens = el('button', { class: 'd8-boon', type: 'button', html: '<b>' + U.icon('hint') + ' 战术板</b>获得一次"排除提示"：在之后任意一道选择题中去掉两个错误选项。' });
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
              more(ctx, log, [W.callout(null, { kind: 'good', title: '试炼完成', text: '翻到下一页：一条纸带，从 168 个进球一路算到 3:3。' })]);
            }
          }
          function start() { qi = 0; hearts = MAXH; hints = 0; boonTaken = false; over = false; rightN = 0; load(); }
          start();
        },
      },

      /* ================= 12 尾声：3:3（纸带） ================= */
      {
        id: 'epilogue', kind: 'story', title: '3:3',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到序章的问题：足球比分能用概率算出来吗？这样的决赛有多罕见？七块拼图已经到齐，最后是一张纸带：从 2022 年的 ' + GOALS90 + ' 个进球出发，一行一行算到 3:3。',
            '纸带上的每个数都由 64 场的比赛数据实时算出。按"**下一行**"往下算；算完，盖印。',
          ]);
          const after = el('div');
          text.appendChild(after);
          const LINES = [
            { cls: 'd8-s', k: '\\bar\\lambda', t: '90 分钟 ' + GOALS90 + ' 球 ÷ 128 个队·场', s: String(LBAR) },
            { cls: 'd8-a', k: '\\lambda', t: '阿根廷 ' + REC_A.scored + '/' + REC_A.played + ' × 法国失 ' + REC_F.conceded + '/' + REC_F.played + ' ÷ λ̄；法国同理', s: f2(LA) + ' · ' + f2(LF) },
            { cls: 'd8-p', k: 'M', t: '比分矩阵：阿胜 · 平 · 法胜（90′）', s: pc(OUT.win, 1) + ' · ' + pc(OUT.draw, 1) + ' · ' + pc(OUT.loss, 1) },
            { cls: 'd8-e', k: '2{:}2', t: '90 分钟恰好 2:2（实际正是如此）', s: pc(P22, 2) },
            { cls: 'd8-a', k: '3{:}3', t: '加时 λ/3：120 分钟后恰好 3:3（90′ 就 3:3 是 ' + pc(P33, 2) + '）', s: pc(P33E, 2) },
            { cls: 'd8-b', k: 'B(5,p)', t: '点球每脚 ' + PENS.made + '/' + PENS.taken + ' = ' + pc(PENS.p, 1) + '：五轮后打平', s: pc(SH.levelAfter5, 1) },
            { cls: 'd8-s', k: '\\text{冠军}', t: '模型：阿根廷夺冠（90′ + 加时 + 点球）；实际：阿根廷，点球 4:2', s: pc(CHAMP.total, 1) },
          ];
          let si = 0, stampK = 0, told = false;
          const F = W.figure(fig, { title: '一张纸带，一枚印', legend: [['gold', '数据'], ['accent', '阿根廷'], ['green', '法国'], ['blue', '比分矩阵']] });
          const disp = el('div', { class: 'calc-disp' }, el('span', { class: 'cd-expr' }), el('span', { class: 'cd-val' }));
          const tape = el('div', { class: 'tape d8-tape' });
          F.body.append(disp, tape);
          const sp = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 150, axes: false, grid: false,
            draw(p) {
              const c = C(), s = Math.min(p.H * 0.72, 112), cx = Math.max(s * 0.6 + 12, p.W * 0.3);
              drawSeal(p, cx, p.H * 0.5, s, stampK);
              if (stampK >= 1) {
                const x = cx + s * 0.62 + 14;
                p.labelPx('90 分钟 3:3：约 ' + Math.round(1 / P33) + ' 场一次', x, p.H * 0.5 - 22, { size: 11.5, color: c.ink2, mono: true });
                p.labelPx('120 分钟 3:3：约 ' + Math.round(1 / P33E) + ' 场一次', x, p.H * 0.5, { size: 11.5, color: c.ink2, mono: true });
                p.labelPx('再加点球 4:2：更少', x, p.H * 0.5 + 22, { size: 11.5, color: c.muted, mono: true });
              }
            },
          });
          const keys = questKeys(false);
          F.body.append(keys);
          const next = W.btn('下一行', () => step(true), { kind: 'accent', small: true, icon: 'step' });
          const all = W.btn('一口气算完', () => { while (si < LINES.length) step(false); }, { kind: 'quiet', small: true });
          const again = W.btn('重来', () => reset(), { kind: 'quiet', small: true, icon: 'refresh' });
          F.controls.append(next, all, again);
          const lastKey = () => keys.querySelector('.d8-wide');
          function refresh(anim) {
            tape.innerHTML = '';
            tape.appendChild(el('div', { class: 'tp-line tp-x', html: '<span>终极问题：赛前能算出这场决赛的比分概率吗？</span><span>2022-12-18</span>' }));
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
            const k = lastKey(); if (k) k.className = 'ck off d8-wide';
            refresh(false);
          }
          function finish(anim) {
            if (anim) U.tween(700, k => { stampK = k; sp.request(); }, null, t => t);
            else { stampK = 1; sp.request(); }
            const k = lastKey(); if (k) k.className = 'ck lit d8-wide' + (anim ? ' d8-fresh' : '');
            const [ex, val] = disp.children;
            ex.textContent = '答案'; val.textContent = '3:3 ≈ ' + pc(P33E, 2);
            if (told) return;
            told = true;
            revealKick(ctx);
            const tmp = el('div');
            tmp.appendChild(W.callout(null, {
              kind: 'good', title: '终极问题 · 已解答',
              text: '能，至少能算出一张合理的概率表。用 2022 年的数据估出两队强度 $\\lambda_{\\text{阿}}\\approx' + f2(LA) + '$、$\\lambda_{\\text{法}}\\approx' + f2(LF) + '$，独立泊松的比分矩阵给出：90 分钟法国略占上风（' + pc(OUT.loss, 1) + ' 对 ' + pc(OUT.win, 1) + '），2:2 约 ' + pc(P22, 1) + '；加时之后恰好 **3:3 约 ' + pc(P33E, 2) + '**，大约每 ' + Math.round(1 / P33E) + ' 场决赛才有一次。再算上点球，这场决赛在模型里是名副其实的"百里挑一"。',
            }));
            U.paras(tmp, [
              '模型不能告诉你哪一场会是 3:3，它只告诉你：在很多场比赛里，3:3 大约占多少。这就是"分布"的意思——单次是偶然，很多次合起来，比例是确定的。',
            ]);
            tmp.appendChild(el('div', { class: 'btn-row' }, W.btn('收下最后一张卡', () => ctx.award('d8-final'), { kind: 'primary', small: true, icon: 'cards' })));
            L.h(tmp, '全卷手记');
            [
              '**二项**：$n$ 次独立的成功 / 失败，成功次数 $\\binom nk p^k(1-p)^{n-k}$；不放回时是超几何。点球每队五脚，玻璃桥 18 对玻璃。',
              '**几何与负二项**：等到第一次成功 $(1-p)^{k-1}p$，无记忆；第 $r$ 次成功是负二项。突然死亡、抽卡、伪随机暴击。',
              '**泊松**：$n$ 大 $p$ 小时二项的极限，$e^{-\\lambda}\\lambda^k/k!$；独立泊松之和仍是泊松；方差大于均值时是过度离散。每队每场进球、马蹄、飞弹。',
              '**密度与指数**：连续的量，概率是曲线下的面积；指数分布是唯一无记忆的连续分布，泊松过程的间隔。区块、原子、第一个进球。',
              '**正态**：两个参数 $\\mu,\\sigma$；标准化后查 $\\Phi$；68–95–99.7。许多小量之和近似正态（卷五证明），但最远的尾巴未必可信。',
              '**变换与和**：$Y=g(X)$ 先求分布函数；单调时乘 $|dx/dy|$；独立和是卷积；两个泊松之差是斯凯拉姆分布，平局 = 差为 0。',
              '**随机向量**：联合分布、边缘 = 求和、条件 = 切片；独立 ⇔ 联合 = 边缘之积。比分矩阵，0:0 偏多与迪克森—科尔斯修正。',
              '**3:3**：两队强度 → 比分矩阵 → 加时（同一个泊松过程再走 30 分钟）→ 点球（二项 + 几何）。120 分钟恰好 3:3 约 ' + pc(P33E, 2) + '。',
            ].forEach(t => tmp.appendChild(el('ul', { class: 'note-1' }, el('li', { html: U.md(t) }))));
            more(ctx, after, Array.from(tmp.children));
          }
          reset();
        },
      },

      /* ================= 13 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：3:3',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '2022 年世界杯决赛，阿根廷与法国 3:3。这一卷的答案：每队进球近似泊松，用两队的数据估出强度，比分就是一个随机向量；独立泊松的比分矩阵给出 90 分钟 3:3 约 ' + pc(P33, 2) + '，踢满 120 分钟恰好 3:3 约 ' + pc(P33E, 2) + '。',
              '点球大战是二项加几何：每脚 ' + pc(PENS.p, 1) + ' 时，五轮后打平约 ' + pc(SH.levelAfter5, 1) + '。模型还不完美：过度离散、0:0 偏多、末段更猛，都会把数字推向不同的方向。',
              '八块拼图到齐，**⚽ 3:3** 亮了。下面是这一卷你所有的猜测与真相。',
            ],
            extra(t, fig) {
              t.appendChild(el('div', { class: 'fig calc-mini' }, questKeys(true)));
              revealKick(ctx);                 // 序章的 v3.kickoff.33（defer）先揭晓，再画散点
              PR.guessPanel(fig, 'v3');
            },
            notes: [
              '**两队强度**：$\\lambda_{AB}=\\bar g_A\\bar c_B/\\bar\\lambda$；$\\bar\\lambda=168/128=' + LBAR + '$，$\\lambda_{\\text{阿}}\\approx' + f3(LA) + '$，$\\lambda_{\\text{法}}\\approx' + f3(LF) + '$。',
              '**比分矩阵**：独立泊松，每格 = 边缘之积；胜 ' + pc(OUT.win, 1) + '、平 ' + pc(OUT.draw, 1) + '、负 ' + pc(OUT.loss, 1) + '；$P(2{:}2)=' + PR.pctTex(P22, 2) + '$，$P(3{:}3)=' + PR.pctTex(P33, 2) + '$。',
              '**加时**：泊松过程的独立增量，加时进球 $\\mathrm{Pois}(\\lambda/3)$；$P(3{:}3,120′)\\approx' + PR.pctTex(P33E, 2) + '$。"2:2 再各进一球"与"3:3 后都不进"一样可能。',
              '**点球**：$B(5,p)$ 两两比较，平则几何分布的突然死亡；2022 年 ' + PENS.made + '/' + PENS.taken + '，五轮打平 ' + pc(SH.levelAfter5, 1) + '；模型里阿根廷夺冠 ' + pc(CHAMP.total, 1) + '。',
              '**模型的边界**：过度离散（负二项）让 0 球和 4 球以上变多、3:3 反而变少；迪克森—科尔斯让 0:0 变多；加时更猛让 120 分钟的 3:3 变多。',
              '**扎堆不等于有原因**：克拉克 1946 的飞弹（$\\chi^2\\approx1.17$）、癌症聚集与德州神枪手、米歇尔 1767 的昴星团——先问随机会是什么样子。',
              '**赔率**：隐含概率 $1/d$，三项之和大于 1，多出来的是抽成。',
            ],
            next: '卷四《平均》：一个盲盒系列 12 个常规款，外加一个 1/144 的隐藏款。想集齐全套，平均要买多少盒？有多大概率花到平均的两倍？下一卷，我们从"分布"走向"平均"：期望、方差，以及它们为什么会骗人。',
          });
        },
      },
    ],
  });
})();
