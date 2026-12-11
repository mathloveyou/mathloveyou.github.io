/* =========================================================
   《偶然》卷一 · 第四章 或者（加法公式与容斥）
   ---------------------------------------------------------
   幕表：
    1 gifts          叙事               年会抽礼物（先猜 v1.union.gifts；抽签模拟）
    2 add            讲解               两个事件的"或"                      → 卡 o4-add
    3 weekend        应用 · 气象         周末会下雨吗
    4 ie             讲解               三个、n 个：容斥                    → 卡 o4-ie
    ＋ 长镜头「加、减、再加」插在 ie 之后（js/v1/films/f4-union.js）
    6 ieproof        证明               容斥原理：每个结果恰好数一次
    7 derange        讲解               错排：1 − 1/e 从哪来（蒙莫尔 1708）
    8 hats           悖论               人越多，越容易有人抽到自己？（先猜 v1.union.trend）
    9 anyflag        案例 · 人工智能     至少一个检测器报警（两节：补事件 · 若互不相干）→ 卡 o4-atleast
   10 mfa            应用 · 信息安全     哪一扇门被攻破（布尔不等式）         → 卡 o4-boole
   11 reliability    应用 · 工程         任一部件坏了
   12 salmon         应用 · 科研方法     死鲑鱼的"脑活动"（先猜 v1.union.salmon；多重检验）
   13 euler          应用 · 数论         数一数互质的数
   14 birthdaytoday  趣题               今天有人过生日吗（先猜 v1.union.today）
   15 bonferroni     高观点             截断的容斥：邦费罗尼不等式
   16 quiz           挑战（3 星）        六道题
   17 milestone      收获               里程碑：至少一个红灯
   色彩：事件 A 朱、事件 B 绿、第三个事件 C 蓝；被数了两次（交）紫；
         理论蓝、模拟频率金；容斥的累计和紫。
   规格见 ouran/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P_ = (md, cls) => el('p', { html: U.md(md), class: cls || null });

  Book.card({ id: 'o4-add', chapter: 'union', name: '加法公式', formula: 'P(A\\cup B)=P(A)+P(B)-P(A\\cap B)', desc: '"或者"的概率：先把两个加起来，再把被数了两次的交减掉一次。互斥时交是空的，就是直接相加。' });
  Book.card({ id: 'o4-ie', chapter: 'union', name: '容斥原理', formula: 'P\\Big(\\bigcup_{i=1}^{n}A_i\\Big)=S_1-S_2+S_3-\\cdots+(-1)^{n+1}S_n', desc: '$S_k$ 是所有"$k$ 个事件之交"的概率之和。加单个、减两两、加三三……属于 $m$ 个事件的结果，恰好被数了 $\\binom m1-\\binom m2+\\cdots=1$ 次。' });
  Book.card({ id: 'o4-atleast', chapter: 'union', name: '至少一个', formula: 'P(\\text{至少一个})=1-P(\\text{一个也没有})', desc: '"至少一个发生"是并；它的反面"一个也没有发生"是交（德摩根律），往往好算得多。' });
  Book.card({ id: 'o4-boole', chapter: 'union', name: '布尔不等式', formula: '\\max_i P(A_i)\\le P\\Big(\\bigcup_i A_i\\Big)\\le\\sum_i P(A_i)', desc: '不知道事件怎样重叠时，并的概率不超过各自概率之和（布尔，1854）。各项都很小时，这个上界几乎就是精确值。' });

  if (!document.getElementById('css-o4-union')) {
    document.head.appendChild(el('style', { id: 'css-o4-union', text: [
      '.un-eq { padding: 7px 12px 8px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.un-q .num-input { margin: .2em 0 .4em; }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const FACT = [1];
  for (let i = 1; i <= 170; i++) FACT[i] = FACT[i - 1] * i;
  /** n 人随机抽回礼物，没有人抽到自己的概率：Σ (−1)^k / k! */
  const noneP = n => { let s = 0; for (let k = 0; k <= Math.min(n, 170); k++) s += (k % 2 ? -1 : 1) / FACT[k]; return s; };
  const anyP = n => 1 - noneP(n);
  /** 恰好 k 人抽到自己 */
  const exactK = (n, k) => (k > n ? 0 : noneP(n - k) / FACT[k]);
  /** 错排数 D_n（BigInt） */
  const derBig = n => { if (n === 0) return 1n; let d0 = 1n, d1 = 0n; for (let i = 2; i <= n; i++) { const d2 = BigInt(i - 1) * (d1 + d0); d0 = d1; d1 = d2; } return n === 1 ? 0n : d1; };
  const ONE_E = 1 - Math.exp(-1);
  /** 一次抽签：buf[i] = 第 i 个人抽到的礼物的主人；返回抽到自己的人数 */
  function simFixed(r, n, buf) {
    for (let i = 0; i < n; i++) buf[i] = i;
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = buf[i]; buf[i] = buf[j]; buf[j] = t; }
    let c = 0;
    for (let i = 0; i < n; i++) if (buf[i] === i) c++;
    return c;
  }
  const pop = m => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
  /** 属于 m 个事件的结果，做完前 k 层加减之后被数了几次 */
  const timesCounted = (m, k) => { let s = 0; for (let j = 1; j <= Math.min(k, m); j++) s += (j % 2 ? 1 : -1) * PR.Cn(m, j); return s; };
  const logTicks = x => ({ 0: '1', 1: '10', 2: '100', 3: '1000', 4: '10⁴', 5: '10⁵' })[Math.round(x)] || '';
  /** 三圆维恩图各块的中心（世界坐标，按采样求质心） */
  function centroids(sets, box) {
    const acc = {};
    const [x0, y0, x1, y1] = box, N = 160;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = x0 + (x1 - x0) * (i + 0.5) / N, y = y0 + (y1 - y0) * (j + 0.5) / N;
      let m = 0;
      sets.forEach((s, k) => { if ((x - s.cx) * (x - s.cx) + (y - s.cy) * (y - s.cy) <= s.r * s.r) m |= 1 << k; });
      if (!acc[m]) acc[m] = [0, 0, 0];
      acc[m][0] += x; acc[m][1] += y; acc[m][2]++;
    }
    const out = {};
    Object.keys(acc).forEach(m => { out[m] = [acc[m][0] / acc[m][2], acc[m][1] / acc[m][2]]; });
    return out;
  }
  function eqStrip(F) { const e = el('div', { class: 'un-eq' }); F.el.insertBefore(e, F.controls); return e; }
  /** 一个随机数串成的"再抽一次"种子 */
  const fresh = () => PR.rng(PR.seed());

  Book.chapter({
    id: "union",
    title: "或者",
    subtitle: "加法公式与容斥",
    blurb: "\"至少一个\"的概率：先加起来，再把重复数的减回去。",
    question: "年会上每人带一份礼物，再随机抽回一份。**至少有一个人抽到自己礼物的概率是多少？人越多，它会越大吗？**",
    outro: "\"或者\"要加，加多了要减。下一章，我们看\"知道了一件事之后\"，概率怎样改变。",
    scenes: [
      /* ================= 1 叙事：年会抽礼物 ================= */
      {
        id: 'gifts', kind: 'story', title: '年会抽礼物',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '年底的年会上常有这样一个游戏：每人带一份包好的礼物，统统放进一个大箱子，再每人随机抽回一份。',
            '最扫兴的结果，是抽到自己带来的那一份。所以很多地方的规矩是：只要有人抽到了自己的，就全部重抽。英语国家流行的"神秘圣诞老人"（Secret Santa）抽签，也是这个规矩。',
            '要重抽的可能性有多大？',
          ]);

          let n = 10, a = null, trials = 0, hits = 0, path = [], r = PR.rng(4101), unlocked = false;
          const buf = new Int32Array(64);
          const pos = i => { const t = Math.PI / 2 - 2 * Math.PI * i / n; return [Math.cos(t), Math.sin(t)]; };
          const F = W.figure(fig, { title: '一次抽签', legend: [['blue', '人'], ['accent', '抽到了自己的']] });
          const p = new Plot(F.body, {
            xmin: -1.45, xmax: 1.45, ymin: -1.32, ymax: 1.32, equal: true, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (a) for (let i = 0; i < n; i++) {
                const j = a[i];
                if (j === i) continue;
                const [x0, y0] = pos(i), [x1, y1] = pos(j);
                const dx = x1 - x0, dy = y1 - y0, Ln = Math.hypot(dx, dy), s = 0.13 / Ln;
                p.arrow(x0 + dx * s, y0 + dy * s, x1 - dx * s, y1 - dy * s, { color: Theme.a(c.ink2, 0.5), width: 1.2, head: 7, glow: false });
              }
              for (let i = 0; i < n; i++) {
                const [x, y] = pos(i), self = !!a && a[i] === i;
                if (self) p.circle(x * 1.25, y * 1.25, 0.09, { color: c.accent, width: 2 });
                p.dot(x, y, { r: 10, color: self ? c.accent : c.blue });
                p.label(String(i + 1), x, y, { align: 'center', size: 10.5, num: true, color: c.panel, weight: '700' });
              }
              if (!a) p.label(unlocked ? '按下面的按钮开始抽' : '先锁定你的猜测', 0, 0, { align: 'center', size: 13, color: c.muted });
              else { const k = fixedPts(); p.label(k ? k + ' 人抽到了自己：重抽' : '没人抽到自己', 0, 0, { align: 'center', size: 13.5, color: k ? c.accent : c.ink2, weight: '600' }); }
            },
          });
          function fixedPts() { let k = 0; for (let i = 0; i < n; i++) if (a[i] === i) k++; return k; }
          const sN = W.slider({ label: '人数 $n$', min: 2, max: 12, step: 1, value: n, decimals: 0, onInput: v => { n = Math.round(v); reset(); } });
          F.controls.append(sN);
          F.setCaption('箭头从抽签的人，指向他抽到的那份礼物的主人。');

          const F2 = W.figure(fig, { title: '"有人抽到自己"的频率', legend: [['gold', '频率']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.15, xmax: 4.4, ymin: -0.06, ymax: 1.06, height: 190, xstep: 1, ystep: 0.25, xlabel: '', ylabel: '',
            xfmt: logTicks, yfmt: y => PR.pct(y, 0),
            draw(p) { PR.running(p, path, { log: true }); },
          });
          F2.setCaption('横轴是抽了多少轮（对数刻度）。');
          const ro = W.readouts(fig);
          const rT = W.readout('抽了几轮', { parent: ro });
          const rH = W.readout('有人抽到自己', { parent: ro, color: 'accent' });
          const rF = W.readout('频率', { parent: ro, color: 'gold', big: true });

          function run(k) {
            for (let t = 0; t < k; t++) {
              const f = simFixed(r, n, buf);
              trials++; if (f > 0) hits++;
              if (path.length < 60000) path.push(hits / trials);
            }
            a = Array.from(buf.slice(0, n));
            upd();
          }
          function reset() { a = null; trials = 0; hits = 0; path = []; r = fresh(); upd(); }
          function upd() {
            rT.set(PR.big(trials)); rH.set(PR.big(hits)); rF.set(trials ? PR.pct(hits / trials, 1) : '—');
            p2.setView(-0.15, Math.max(4.4, Math.log10(Math.max(1, trials)) + 0.25), -0.06, 1.06);
            p.request(); p2.request();
          }
          const sim = PR.simPanel(null, { steps: [1, 100, 10000], verb: '抽', onStep: run, onReset: reset });

          function unlock(restored) {
            if (unlocked) return;
            unlocked = true;
            F.controls.append(sim.el);
            p.request();
            const els = [
              P_('右边的箱子替你抽。按"抽 1 次"看一轮：{a|朱色}的人抽到了自己的。再按 ×100、×10 000，看{s|金色}的频率最后停在哪里。'),
              P_('再拖动人数：5 个人、12 个人，频率会跟着变吗？'),
              W.callout(null, { kind: 'think', title: '先记下两个问题', text: '频率停在六成多一点：要重抽的可能性，比不用重抽还大。而且人数变了，它几乎不动。\n\n为什么是这个数？人数为什么几乎不起作用？这一章要把它算出来——用到的，正是"或者"的概率。' }),
            ];
            if (restored) els.forEach(e => text.appendChild(e)); else more(ctx, text, els);
          }
          const g = PR.guess(text, ctx, {
            id: 'v1.union.gifts', label: '设有 **10** 个人参加。**至少有一个人**抽到自己礼物的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.3, fmt: v => PR.pct(v, 0), truth: anyP(10),
            onLock: (v, restored) => { if (!restored) unlock(false); },
          });
          if (g.locked) unlock(true);
          upd();
        },
      },

      /* ================= 2 讲解：两个事件的"或" ================= */
      {
        id: 'add', kind: 'lesson', title: '两个事件的"或"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '"或者"的概率，第一反应是相加："第一颗是 6"6 种，"第二颗是 6"6 种，"至少一颗是 6"就是 12 种？右图数一数：只有 11 种——$(6,6)$ 被数了两次。' });
          U.paras(text, [
            '第一章说过："$A$ 或 $B$"（至少一个发生）是并 $A\\cup B$。把 $|A|$ 和 $|B|$ 相加，交 $A\\cap B$ 里的每个结果都被数了两次；减掉一次，就刚好。',
            '两边同时除以 $|\\Omega|$，就是概率的加法公式：',
          ]);
          W.keybox(text, {
            title: '加法公式', tex: 'P(\\cA{A}\\cup\\cB{B})=P(\\cA{A})+P(\\cB{B})-P(\\cE{A\\cap B})',
            note: '$A$、$B$ 互斥时 $A\\cap B$ 是空的，就回到第三章的"互斥可加"。',
          });
          U.paras(text, [
            '右图换几对事件试试：{a|朱色}只属于 $A$，{b|绿色}只属于 $B$，{e|紫色}的格子两个都属于——格子里的小数字，是直接相加时它被数了几次。最后一对是互斥的，没有紫色。',
          ]);
          W.quiz(text, {
            q: '从一副 52 张的扑克牌里随机抽一张。抽到**红桃或 K** 的概率是？',
            options: ['$\\tfrac{17}{52}$', '$\\tfrac{16}{52}$', '$\\tfrac{13}{52}$', '$\\tfrac{4}{52}$'], answer: 1, cols: 2,
            explain: '$\\tfrac{13}{52}+\\tfrac{4}{52}-\\tfrac{1}{52}=\\tfrac{16}{52}=\\tfrac{4}{13}$：红桃 K 被数了两次，减掉一次。',
            wrongExplain: '红桃 13 张，K 4 张，红桃 K 两边都算了：$\\tfrac{13+4-1}{52}=\\tfrac{16}{52}$。',
            onResult: () => ctx.award('o4-add'),
          });

          const PAIRS = [
            { label: '两个 6', A: ['第一颗是 6', (i, j) => i === 6], B: ['第二颗是 6', (i, j) => j === 6] },
            { label: '和 7 · 有 1', A: ['点数和为 7', (i, j) => i + j === 7], B: ['至少一颗是 1', (i, j) => i === 1 || j === 1] },
            { label: '对子 · 大', A: ['两颗相同', (i, j) => i === j], B: ['点数和 ≥ 10', (i, j) => i + j >= 10] },
            { label: '奇 · 偶', A: ['点数和为偶数', (i, j) => (i + j) % 2 === 0], B: ['点数和为奇数', (i, j) => (i + j) % 2 === 1] },
          ];
          let pi = ctx.state.pi || 0;
          const cnt = () => {
            const P = PAIRS[pi];
            let a = 0, b = 0, ab = 0;
            for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) { const x = P.A[1](i, j), y = P.B[1](i, j); if (x) a++; if (y) b++; if (x && y) ab++; }
            return { a, b, ab, u: a + b - ab };
          };
          const F = W.figure(fig, { title: '两颗骰子的 36 种结果', legend: [['accent', '$A$'], ['green', '$B$'], ['violet', '$A\\cap B$']] });
          const p = new Plot(F.body, {
            xmin: -0.15, xmax: 6.6, ymin: -0.15, ymax: 6.6, equal: true, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), P = PAIRS[pi];
              PR.grid36(p, {
                mark: (i, j) => { const x = P.A[1](i, j), y = P.B[1](i, j); return x && y ? c.violet : x ? c.accent : y ? c.green : null; },
                text: (i, j) => { const k = (P.A[1](i, j) ? 1 : 0) + (P.B[1](i, j) ? 1 : 0); return k ? String(k) : ''; },
              });
            },
          });
          const seg = W.seg(PAIRS.map((q, k) => ({ label: q.label, value: k })), { value: pi, onChange: v => { pi = v; ctx.state.pi = v; ctx.save(); upd(); } });
          F.controls.append(seg);

          const F2 = W.figure(fig, { title: '同一件事的维恩图' });
          const SETS = [{ cx: -0.55, cy: 0, r: 1, label: 'A', lx: -1.2, ly: 0.95 }, { cx: 0.55, cy: 0, r: 1, label: 'B', lx: 1.2, ly: 0.95 }];
          const p2 = new Plot(F2.body, {
            xmin: -2.25, xmax: 2.25, ymin: -1.4, ymax: 1.4, equal: true, height: 180, axes: false, grid: false,
            draw(p) {
              const c = C(), k = cnt();
              SETS[0].color = c.accent; SETS[1].color = c.green;
              PR.venn(p, { sets: SETS, box: [-2.15, -1.3, 2.15, 1.3],
                shade: (x, y) => (x && y ? Theme.a(c.violet, 0.5) : x ? Theme.a(c.accent, 0.3) : y ? Theme.a(c.green, 0.3) : null) });
              p.label(String(k.a - k.ab), -1.0, 0, { align: 'center', size: 15, num: true, color: c.ink });
              p.label(String(k.ab), 0, 0, { align: 'center', size: 15, num: true, color: c.ink });
              p.label(String(k.b - k.ab), 1.0, 0, { align: 'center', size: 15, num: true, color: c.ink });
              p.label(String(36 - k.u), -1.85, -1.0, { align: 'center', size: 13, num: true, color: c.muted });
            },
          });
          const ro = W.readouts(fig);
          const rA = W.readout('$|A|$', { parent: ro, color: 'accent' });
          const rB = W.readout('$|B|$', { parent: ro, color: 'green' });
          const rAB = W.readout('$|A\\cap B|$', { parent: ro, color: 'violet' });
          const rU = W.readout('$|A\\cup B|$', { parent: ro, big: true });
          function upd() {
            const P = PAIRS[pi], k = cnt();
            rA.set(String(k.a)); rB.set(String(k.b)); rAB.set(String(k.ab));
            rU.set(k.a + ' + ' + k.b + ' − ' + k.ab + ' = ' + k.u);
            F.setCaption('{a|$A$：' + P.A[0] + '}　{b|$B$：' + P.B[0] + '}。$P(A\\cup B)=' + PR.texFrac(k.u, 36) + '$。');
            p.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 3 应用：周末会下雨吗 ================= */
      {
        id: 'weekend', kind: 'world', tag: '气象', title: '周末会下雨吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '天气预报说：周六下雨的概率 50%，周日也是 50%。于是有一种说法："这个周末一定会下雨"——50% + 50% = 100%。',
            '加法公式马上指出漏掉了什么：',
            '$$P(\\cA{\\text{周六}}\\cup\\cB{\\text{周日}})=0.5+0.5-P(\\cE{\\text{两天都下}})$$',
            '只有两天都下雨的可能性为 0——周六一下雨，周日就一定晴——相加才对。',
            '右图把 100 个"可能的周末"排成方阵（示意）：{a|朱色}只有周六下雨，{b|绿色}只有周日下雨，{e|紫色}两天都下。拖动"两天都下"，看周末下雨的概率怎样变化。',
            '它最大是 $\\min(1,\\,p+q)$（两天从不同时下雨），最小是 $\\max(p,\\,q)$（一天下雨时另一天也总下雨）。真实的天气有"惯性"，连阴雨很常见，所以两天都下的概率往往不小，周末下雨的概率离 100% 更远。',
          ]);
          W.callout(text, { kind: 'note', title: '如果两天互不相干', text: '那么两天都下雨的概率是 $0.5\\times0.5=0.25$，周末下雨的概率是 75%。什么叫"互不相干"、为什么这时可以相乘，是第六章的事。' });

          let p = 0.5, q = 0.5, b = 0.3;
          const lo = () => Math.max(0, p + q - 1), hi = () => Math.min(p, q);
          const F = W.figure(fig, { title: '100 个可能的周末（示意）', legend: [['accent', '只有周六'], ['green', '只有周日'], ['violet', '两天都下']] });
          const pl = new Plot(F.body, {
            xmin: -0.2, xmax: 10.2, ymin: -0.2, ymax: 10.2, equal: true, height: 300, axes: false, grid: false,
            draw(pl) {
              const c = C(), Pn = Math.round(p * 100), Bn = Math.round(b * 100), Qn = Math.round(q * 100), s0 = Pn - Bn;
              for (let i = 0; i < 100; i++) {
                const sat = i < Pn, sun = i >= s0 && i < s0 + Qn;
                const x = i % 10, y = 9 - Math.floor(i / 10);
                const col = sat && sun ? c.violet : sat ? c.accent : sun ? c.green : null;
                pl.rect(x + 0.08, y + 0.08, 0.84, 0.84, { fill: col ? Theme.a(col, 0.6) : Theme.a(c.ink2, 0.07), color: col || Theme.a(c.ink2, 0.2), width: 1, glow: false });
              }
            },
          });
          const fx = v => PR.pct(v, 0);
          const sP = W.slider({ label: '周六 $p$', min: 0, max: 1, step: 0.01, value: p, fmt: fx, color: 'accent', onInput: v => { p = v; fix(); } });
          const sQ = W.slider({ label: '周日 $q$', min: 0, max: 1, step: 0.01, value: q, fmt: fx, color: 'green', onInput: v => { q = v; fix(); } });
          const sB = W.slider({ label: '两天都下', min: 0, max: 1, step: 0.01, value: b, fmt: fx, color: 'violet', onInput: v => { b = v; fix(); } });
          F.controls.append(sP, sQ, sB);
          const ro = W.readouts(fig);
          const rU = W.readout('周末下雨（至少一天）', { parent: ro, big: true });
          const rR = W.readout('可能的范围', { parent: ro });
          const rI = W.readout('若两天互不相干', { parent: ro, color: 'blue' });
          function fix() {
            const b0 = U.clamp(b, lo(), hi());
            if (Math.abs(b0 - b) > 1e-9) { b = b0; sB.value = b; }
            const u = p + q - b;
            rU.set(PR.pct(u, 0));
            rR.set(PR.pct(Math.max(p, q), 0) + ' – ' + PR.pct(Math.min(1, p + q), 0));
            rI.set(PR.pct(p + q - p * q, 0));
            F.setCaption('$P(\\text{周末下雨})=' + U.fmt(p, 2) + '+' + U.fmt(q, 2) + '-' + U.fmt(b, 2) + '=' + U.fmt(u, 2) + '$。"两天都下"被限制在 ' + PR.pct(lo(), 0) + ' 到 ' + PR.pct(hi(), 0) + ' 之间。');
            pl.request();
          }
          fix();
        },
      },

      /* ================= 4 讲解：容斥 ================= */
      {
        id: 'ie', kind: 'lesson', title: '三个、$n$ 个：容斥',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '三件事至少发生一件呢？三个都加上、再减去两两的交，可三个都发生的那块加了 3 次又减了 3 次，一次也没剩下。事件一多，需要一个不会出错的记账办法。' });
          U.paras(text, [
            '右图一步一步来，每块区域里的"×几"，是它到目前为止被数了几次。三步之后，每一块都恰好是 ×1：',
          ]);
          W.keybox(text, {
            title: '三个事件的容斥',
            tex: '\\begin{aligned}P(A\\cup B\\cup C)=\\;&P(A)+P(B)+P(C)\\\\&-P(A\\cap B)-P(A\\cap C)-P(B\\cap C)\\\\&+P(A\\cap B\\cap C)\\end{aligned}',
          });
          U.paras(text, [
            '一般地，记 $S_k$ 为所有"$k$ 个事件之交"的概率之和（一共 $\\binom nk$ 项）。加单个、减两两、加三三、减四四……符号交替：',
          ]);
          W.keybox(text, {
            title: '容斥原理',
            tex: '\\cE{P\\Big(\\bigcup_{i=1}^{n}A_i\\Big)}=S_1-S_2+S_3-\\cdots+(-1)^{n+1}S_n',
            note: '"容"是把重叠的都容纳进来，"斥"是把多数的排除出去。下一幕的长镜头把这笔账从头演一遍，再下一幕证明它对任何 $n$ 都成立。',
          });
          U.paras(text, [
            '三颗骰子至少一颗是 6：$S_1=\\tfrac{3\\times36}{216}$，$S_2=\\tfrac{3\\times6}{216}$，$S_3=\\tfrac1{216}$，所以概率是 $\\tfrac{108-18+1}{216}=\\tfrac{91}{216}\\approx42\\%$。',
          ]);
          W.quiz(text, {
            q: '1 到 100 里，能被 2 **或** 3 整除的数有多少个？',
            options: ['83', '67', '66', '50'], answer: 1, cols: 4,
            explain: '$50+33-16=67$：6 的倍数（16 个）被数了两次。',
          });

          const EX = {
            dice: { label: '三颗骰子', names: ['第一颗是 6', '第二颗是 6', '第三颗是 6'], omega: 216 },
            div: { label: '1–100 的倍数', names: ['2 的倍数', '3 的倍数', '5 的倍数'], omega: 100 },
          };
          Object.values(EX).forEach(E => { E.reg = [0, 0, 0, 0, 0, 0, 0, 0]; });
          for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) EX.dice.reg[(a === 6 ? 1 : 0) | (b === 6 ? 2 : 0) | (c === 6 ? 4 : 0)]++;
          for (let x = 1; x <= 100; x++) EX.div.reg[(x % 2 === 0 ? 1 : 0) | (x % 3 === 0 ? 2 : 0) | (x % 5 === 0 ? 4 : 0)]++;
          Object.values(EX).forEach(E => {
            E.S = [0, 0, 0, 0];
            for (let m = 1; m < 8; m++) for (let j = 1; j <= 3; j++) E.S[j] += E.reg[m] * PR.Cn(pop(m), j);
            E.U = E.reg.slice(1).reduce((s, v) => s + v, 0);
          });
          let ex = 'dice', k = 0, awarded = false;
          const SETS = [
            { cx: -0.6, cy: 0.33, r: 1, label: 'A', lx: -1.45, ly: 1.2 },
            { cx: 0.6, cy: 0.33, r: 1, label: 'B', lx: 1.45, ly: 1.2 },
            { cx: 0, cy: -0.7, r: 1, label: 'C', lx: 0, ly: -1.95 },
          ];
          const BOX = [-2.1, -2.0, 2.1, 1.6];
          const CEN = centroids(SETS, BOX);
          const F = W.figure(fig, { title: '加、减、再加', legend: [['blue', '数了 1 次'], ['accent', '多数了'], ['muted', '漏掉了']] });
          const p = new Plot(F.body, {
            xmin: -2.2, xmax: 2.2, ymin: -2.12, ymax: 1.72, equal: true, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C(), E = EX[ex];
              SETS.forEach(s => { s.color = c.ink2; });
              const col = m => { if (!m || !k) return null; const t = timesCounted(pop(m), k); return t === 1 ? Theme.a(c.blue, 0.42) : t > 1 ? Theme.a(c.accent, 0.42) : Theme.a(c.ink2, 0.04); };
              PR.venn(p, { sets: SETS, box: BOX, shade: (x, y, z) => col((x ? 1 : 0) | (y ? 2 : 0) | (z ? 4 : 0)) });
              for (let m = 1; m < 8; m++) {
                const [x, y] = CEN[m];
                p.label(String(E.reg[m]), x, y, { align: 'center', size: 15, num: true, color: c.ink, dy: k ? -7 : 0 });
                if (k) { const t = timesCounted(pop(m), k); p.label('×' + t, x, y, { align: 'center', size: 11.5, mono: true, color: t === 1 ? c.blue : t > 1 ? c.accent : c.muted, dy: 9 }); }
              }
              p.label(String(E.reg[0]), BOX[2] - 0.32, BOX[1] + 0.25, { align: 'center', size: 12, num: true, color: c.muted });
            },
          });
          const eq = eqStrip(F);
          const sEx = W.seg(Object.keys(EX).map(key => ({ label: EX[key].label, value: key })), { value: ex, onChange: v => { ex = v; upd(); } });
          const sK = W.seg([{ label: '开始', value: 0 }, { label: '+ 单个', value: 1 }, { label: '− 两两', value: 2 }, { label: '+ 三重', value: 3 }], { value: k, onChange: v => { k = v; upd(); } });
          F.controls.append(sEx, sK);
          const ro = W.readouts(fig);
          const rT = W.readout('累计', { parent: ro, color: 'violet', big: true });
          const rU = W.readout('真正的 $|A\\cup B\\cup C|$', { parent: ro, color: 'blue' });
          const rD = W.readout('差', { parent: ro });
          function upd() {
            const E = EX[ex];
            const sing = [1, 2, 4].map(m => E.reg.reduce((s, v, mm) => s + ((mm & m) ? v : 0), 0));
            const pair = [3, 5, 6].map(m => E.reg.reduce((s, v, mm) => s + ((mm & m) === m ? v : 0), 0));
            const parts = [];
            if (k >= 1) parts.push(sing.join('+'));
            if (k >= 2) parts.push('-(' + pair.join('+') + ')');
            if (k >= 3) parts.push('+' + E.reg[7]);
            let T = 0; for (let j = 1; j <= k; j++) T += (j % 2 ? 1 : -1) * E.S[j];
            eq.innerHTML = U.tex(k ? parts.join('') + '=' + T : '\\text{按"+ 单个"开始记账}', false);
            rT.set(k ? String(T) : '—'); rU.set(String(E.U)); rD.set(k ? (T - E.U > 0 ? '多 ' + (T - E.U) : T - E.U < 0 ? '少 ' + (E.U - T) : '0') : '—');
            F.setCaption('$A$：' + E.names[0] + '；$B$：' + E.names[1] + '；$C$：' + E.names[2] + '。数字是每块里的结果个数（共 ' + E.omega + ' 个）。');
            if (k === 3 && !awarded) { awarded = true; ctx.award('o4-ie'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 证明：容斥原理 ================= */
      {
        id: 'ieproof', kind: 'proof', title: '容斥原理：每个结果恰好数一次',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          let qedShown = false;
          W.why(text, { title: '为什么对任意多个事件都对', text: '三个事件可以对着维恩图一块一块地验证。$n$ 个事件把样本空间切成多达 $2^n$ 块，一块一块验证不完。需要一个对所有 $n$ 都成立的论证——它只用到第二章的二项式定理。' });
          U.paras(text, ['在等可能的有限样本空间里，概率 = 个数 ÷ $|\\Omega|$。所以只要证明**个数**的等式。', '右图拖动 $m$：柱子是一项一项的 $\\pm\\binom mk$，{s|金色}的折线是加到第 $k$ 项为止的累计。无论 $m$ 多大，它最后都落在 1 上。']);
          W.steps(text, [
            '记 $N_k$ 为所有"$k$ 个事件之交"的**个数**之和。要证：$$|A_1\\cup\\cdots\\cup A_n|=N_1-N_2+\\cdots\\pm N_n$$',
            '只看一个结果 $\\omega$，设它**恰好属于 $m$ 个**事件。$m=0$ 时它不在并里，也不在任何交里，两边都数它 0 次。',
            '$m\\ge1$ 时，左边数它 1 次。右边 $N_k$ 里含 $\\omega$ 的"$k$ 重交"，是从它的 $m$ 个事件里挑 $k$ 个：共 $\\binom mk$ 个。',
            '右边共数它 $\\binom m1-\\binom m2+\\cdots\\pm\\binom mm$ 次。由二项式定理，$(1-1)^m=0$，所以这个和恰好是 $1$。',
            '每个结果在两边数的次数相同，总数就相等；再除以 $|\\Omega|$，就是概率的容斥原理。',
          ], { onDone: () => { if (!qedShown) { qedShown = true; more(ctx, text, [W.qed(null)]); } } });

          let m = 4;
          const F = W.figure(fig, { title: '属于 $m$ 个事件的结果，被数了几次', legend: [['blue', '$+\\binom mk$'], ['accent', '$-\\binom mk$'], ['gold', '累计']] });
          const p = new Plot(F.body, {
            xmin: 0.3, xmax: 4.7, ymin: -7, ymax: 7, height: 320, xstep: 1, xlabel: 'k', ylabel: '',
            draw(p) {
              const c = C();
              const pts = [];
              let T = 0;
              for (let j = 1; j <= m; j++) {
                const v = (j % 2 ? 1 : -1) * PR.Cn(m, j);
                p.rect(j - 0.3, 0, 0.6, v, { fill: Theme.a(v > 0 ? c.blue : c.accent, 0.35), color: v > 0 ? c.blue : c.accent, width: 1.4, glow: false });
                T += v; pts.push([j, T]);
              }
              p.path(pts, { color: c.gold, width: 2.2 });
              pts.forEach(([x, y], i) => p.dot(x, y, { r: i === pts.length - 1 ? 5.5 : 3.5, color: c.gold }));
              p.label('= 1', m, 1, { dx: 12, dy: -10, size: 14, num: true, color: c.gold, weight: '600' });
            },
          });
          const sm = W.slider({ label: '$m$', min: 1, max: 8, step: 1, value: m, decimals: 0, onInput: v => { m = Math.round(v); upd(); } });
          F.controls.append(sm);
          const ro = W.readouts(fig);
          const rM = W.readout('它属于几个事件', { parent: ro });
          const rS = W.readout('被数的次数', { parent: ro, color: 'gold', big: true });
          function upd() {
            let M = 1; for (let j = 1; j <= m; j++) M = Math.max(M, PR.Cn(m, j));
            p.setView(0.3, m + 0.9, -M * 1.18, M * 1.18);
            const terms = []; for (let j = 1; j <= m; j++) terms.push((j === 1 ? '' : j % 2 ? '+' : '-') + PR.Cn(m, j));
            F.setCaption('$' + terms.join('') + '=1$');
            rM.set(String(m)); rS.set('1');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 讲解：错排 ================= */
      {
        id: 'derange', kind: 'lesson', title: '错排：$1-1/e$ 从哪来',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '回到年会：要求的是 $A_1\\cup\\cdots\\cup A_n$（$A_i$：第 $i$ 人抽到自己的）。这些事件彼此重叠，10 个人就有 $10!=3\\,628\\,800$ 种抽法，列举不完——正是容斥的用武之地。' });
          U.paras(text, [
            '这个问题有三百多年了。1708 年，法国的蒙莫尔在《机会游戏分析》里讨论一种叫"十三"的纸牌游戏：13 张牌一张张翻开，同时数 1、2、……、13，只要有一张牌的点数恰好等于数到的数，庄家就赢。庄家赢的概率是多少？1713 年此书再版时，他和尼古拉·伯努利都给出了解答——这就是抽礼物问题，$n=13$。',
          ]);
          W.steps(text, [
            '一个人抽到自己：其余 $n-1$ 份礼物随便排，$P(A_i)=\\tfrac{(n-1)!}{n!}=\\tfrac1n$。共 $n$ 项：$S_1=n\\cdot\\tfrac1n=1$。',
            '两个人都抽到自己：$P(A_i\\cap A_j)=\\tfrac{(n-2)!}{n!}$，共 $\\binom n2$ 对：$S_2=\\binom n2\\tfrac{(n-2)!}{n!}=\\tfrac1{2!}$。',
            '一般地，$k$ 个指定的人都抽到自己：$\\tfrac{(n-k)!}{n!}$，共 $\\binom nk$ 组：$S_k=\\binom nk\\tfrac{(n-k)!}{n!}=\\tfrac1{k!}$。**和 $n$ 无关。**',
            '代入容斥：$P(\\text{至少一人抽到自己})=1-\\tfrac1{2!}+\\tfrac1{3!}-\\cdots+(-1)^{n+1}\\tfrac1{n!}$。',
          ]);
          W.keybox(text, {
            title: '错排问题（蒙莫尔，1708）',
            tex: '\\cE{P_n}=1-\\frac1{2!}+\\frac1{3!}-\\cdots+\\frac{(-1)^{n+1}}{n!}\\;\\longrightarrow\\;1-\\frac1e\\approx0.632',
            note: '因为 $e^{-1}=1-1+\\tfrac1{2!}-\\tfrac1{3!}+\\cdots$。后面的项小得极快：4 个人时已是 0.625，10 个人时与 $1-1/e$ 只差千万分之一的量级。',
          });
          U.paras(text, [
            '扉页问题的答案：**约 63%，人越多也几乎不变**。右图的蓝色轮廓是各个 $n$ 的精确值，按"×1000"让金色的模拟频率长进去。',
            '"没有人抽到自己"的排列，叫**错排**。$n$ 个人的错排数是 $n!\\big(1-1+\\tfrac1{2!}-\\cdots\\big)$，最接近 $n!/e$ 的整数。',
          ]);

          let n = 10, trials = 0;
          const hits = new Array(13).fill(0);
          let r = PR.rng(4107);
          const buf = new Int32Array(16);
          const F = W.figure(fig, { title: '$n$ 个人，至少一人抽到自己', legend: [['blue', '精确值'], ['gold', '模拟频率'], ['violet', '$1-1/e$']] });
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 12.7, ymin: -0.06, ymax: 1.1, height: 260, xstep: 1, ystep: 0.25, xlabel: 'n', ylabel: '', yfmt: y => PR.pct(y, 0),
            draw(p) {
              const c = C(), xs = [], th = [], sa = [];
              for (let k = 1; k <= 12; k++) { xs.push(k); th.push(anyP(k)); sa.push(trials ? hits[k] / trials : null); }
              PR.bars(p, { xs, theory: th, sample: trials ? sa : null, w: 0.66, highlight: i => xs[i] === n });
              p.hline(ONE_E, { color: c.violet, dash: [6, 5], width: 1.4 });
            },
          });
          const sn = W.slider({ label: '$n$', min: 1, max: 12, step: 1, value: n, decimals: 0, onInput: v => { n = Math.round(v); upd(); } });
          const sim = PR.simPanel(null, { steps: [100, 1000, 10000], onStep: run, onReset: () => { trials = 0; hits.fill(0); r = fresh(); upd(); } });
          F.controls.append(sn, sim.el);

          const F2 = W.figure(fig, { title: '逐项加减', legend: [['violet', '前 $k$ 项之和'], ['blue', '$P_n$']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.5, xmax: 12.6, ymin: 0.42, ymax: 1.06, height: 170, xstep: 1, ystep: 0.1, xlabel: 'k', ylabel: '',
            draw(p) {
              const c = C(), pts = [];
              let T = 0;
              for (let k = 1; k <= n; k++) { T += (k % 2 ? 1 : -1) / FACT[k]; pts.push([k, T]); }
              p.hline(anyP(n), { color: c.blue, dash: [5, 4], width: 1.2 });
              p.path(pts, { color: c.violet, width: 2 });
              pts.forEach(([x, y]) => p.dot(x, y, { r: 3.5, color: c.violet }));
            },
          });
          const ro = W.readouts(fig);
          const rP = W.readout('精确值 $P_n$', { parent: ro, color: 'blue', big: true });
          const rS = W.readout('模拟频率', { parent: ro, color: 'gold' });
          const rE = W.readout('与 $1-1/e$ 相差', { parent: ro, color: 'violet' });
          function run(k) {
            for (let t = 0; t < k; t++) for (let m = 1; m <= 12; m++) if (simFixed(r, m, buf) > 0) hits[m]++;
            trials += k; upd();
          }
          function upd() {
            const nf = PR.fact(n), num = nf - derBig(n);
            rP.set(U.tex(PR.texFrac(Number(num), Number(nf)), false) + '<span style="margin-left:.5em">≈ ' + U.fmt(anyP(n), 4, { fixed: true }) + '</span>');
            rS.set(trials ? PR.pct(hits[n] / trials, 1) + '（' + PR.big(trials) + ' 次）' : '—');
            const d = Math.abs(anyP(n) - ONE_E);
            rE.set(d < 1e-12 ? '< 10⁻¹²' : d < 1e-4 ? U.tex(PR.sci(d, 1), false) : U.fmt(d, 4));
            F2.setCaption('$n=' + n + '$：' + (n === 1 ? '只有一项 $1$。' : '$1-\\tfrac1{2!}+\\tfrac1{3!}-\\cdots$ 在真值两侧来回摆，越摆越小。'));
            p.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 8 悖论：人越多？ ================= */
      {
        id: 'hats', kind: 'paradox', title: '人越多，越容易有人抽到自己？',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '关于人数，有两种都很有道理的直觉：',
            '一、人越多，"撞上"的机会越多，总该有人抽到自己。二、人越多，每个人抽到自己的机会 $\\tfrac1n$ 越小，越不容易有人抽到自己。',
            '4 个人和 1000 个人比，哪个更可能有人抽到自己？',
          ]);
          let n = 10, trials = 0, sum = 0, unlocked = false;
          const hist = new Array(8).fill(0);
          let r = PR.rng(4108);
          const buf = new Int32Array(1000);
          const F = W.figure(fig, { title: '抽到自己的人数', legend: [['blue', '精确值'], ['gold', '模拟频率']] });
          const p = new Plot(F.body, {
            xmin: -1.1, xmax: 6.6, ymin: -0.03, ymax: 0.56, height: 290, xstep: 1, ystep: 0.1, xlabel: '', ylabel: '', yaxis: false, yfmt: y => PR.pct(y, 0),
            draw(p) {
              const xs = [0, 1, 2, 3, 4, 5, 6];
              PR.bars(p, { xs, theory: xs.map(k => exactK(n, k)), sample: trials ? xs.map(k => hist[k] / trials) : null, w: 0.62, highlight: i => i === 0 });
              if (!unlocked) p.label('先锁定你的猜测', 3, 0.4, { align: 'center', size: 13, color: C().muted });
            },
          });
          const sN = W.seg([3, 4, 10, 100, 1000].map(v => ({ label: 'n = ' + v, value: v })), { value: n, onChange: v => { n = v; reset(); } });
          F.controls.append(sN);
          F.setCaption('横轴是一轮里抽到自己的人数。最左一根（朱边）是"没有人抽到自己"——不用重抽。');
          const ro = W.readouts(fig);
          const rA = W.readout('至少一人（精确）', { parent: ro, color: 'blue', big: true });
          const rM = W.readout('平均每轮几人抽到自己', { parent: ro, color: 'gold' });
          const rT = W.readout('轮数', { parent: ro });
          function run(k) {
            for (let t = 0; t < k; t++) { const f = simFixed(r, n, buf); hist[Math.min(7, f)]++; sum += f; }
            trials += k; upd();
          }
          function reset() { trials = 0; sum = 0; hist.fill(0); r = fresh(); upd(); }
          function upd() {
            rA.set(PR.pct(anyP(n), 2)); rM.set(trials ? U.fmt(sum / trials, 3, { fixed: true }) : '—'); rT.set(PR.big(trials));
            p.request();
          }
          const sim = PR.simPanel(null, { steps: [100, 1000, 10000], onStep: run, onReset: reset });
          function unlock(restored) {
            if (unlocked) return;
            unlocked = true;
            F.controls.append(sim.el);
            p.request();
            const els = [
              P_('右图换不同的 $n$，按"×10 000"。3 个人时是 66.7%，4 个人 62.5%，此后几乎纹丝不动：10 个人、100 个人、1000 个人，都是 63.2%。**两种直觉都只对了一半。**'),
              P_('看 $S_1=\\sum P(A_i)=n\\cdot\\tfrac1n=1$：人数变成 10 倍，每个人的机会变成 $\\tfrac1{10}$，两者正好抵消。$S_2=\\tfrac1{2!}$、$S_3=\\tfrac1{3!}$……每一层都与 $n$ 无关，只有最后几项有一点差别。'),
              P_('金色读数"平均每轮几人抽到自己"也总在 1 附近——平均正好是 1 人，卷四会用"期望的线性"一眼看出来。'),
              W.callout(null, { kind: 'deep', title: '整条分布都不变', text: '恰好 $k$ 人抽到自己的概率是 $\\tfrac1{k!}\\big(1-1+\\tfrac1{2!}-\\cdots\\pm\\tfrac1{(n-k)!}\\big)$，$n$ 很大时趋于 $\\tfrac{e^{-1}}{k!}$：0 人 36.8%，1 人 36.8%，2 人 18.4%……卷三会认出它：平均为 1 的泊松分布。' }),
            ];
            if (restored) els.forEach(e => text.appendChild(e)); else more(ctx, text, els);
          }
          const g = PR.guess(text, ctx, {
            id: 'v1.union.trend', label: '人数从 4 增加到 1000，"至少一人抽到自己"的概率会怎样？',
            choices: [{ label: '越来越大', value: 'up' }, { label: '越来越小', value: 'down' }, { label: '几乎不变', value: 'flat' }], truth: 'flat',
            onLock: (v, restored) => { if (!restored) unlock(false); },
          });
          if (g.locked) unlock(true);
          upd();
        },
      },

      /* ================= 9 案例：至少一个检测器报警 ================= */
      {
        id: 'anyflag', kind: 'case', tag: '人工智能', title: '至少一个检测器报警',
        render(body, ctx) {
          /* ---- 第一节：补事件 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { title: '为什么需要它', text: '"7 个检测器里至少一个报警"是 7 个事件的并。用容斥，要算 $2^7-1=127$ 个交。\n\n反过来想：它的反面只有一种情形——**一个也没有报警**。' });
          U.paras(s1.text, [
            '"至少一个发生"的反面，是"每一个都没发生"。由第一章的德摩根律，$\\overline{A_1\\cup\\cdots\\cup A_n}=\\bar A_1\\cap\\cdots\\cap\\bar A_n$，再用补的规则：',
          ]);
          W.keybox(s1.text, {
            title: '至少一个', tex: 'P(A_1\\cup\\cdots\\cup A_n)=1-P(\\bar A_1\\cap\\cdots\\cap\\bar A_n)',
            note: '至少一个 = 1 − 一个也没有。',
          });
          U.paras(s1.text, [
            '2023 年，斯坦福大学的梁伟欣（Weixin Liang）等人在《Patterns》上发表了一项研究：他们把 91 篇托福考试作文——都是人写的，作者的母语不是英语——交给 7 个常用的 AI 检测器。',
            '平均每个检测器把 ' + PR.pct(PR.LIANG.avgFpr, 2) + ' 的作文误判为"AI 写的"。91 篇里，只有 ' + (PR.LIANG.n - PR.LIANG.any) + ' 篇一个检测器也没有报警，所以',
            '$$P(\\cB{\\text{至少一个误判}})=1-\\frac{' + (PR.LIANG.n - PR.LIANG.any) + '}{' + PR.LIANG.n + '}=\\frac{' + PR.LIANG.any + '}{' + PR.LIANG.n + '}\\approx' + PR.pctTex(PR.LIANG.any / PR.LIANG.n, 1) + '$$',
            '更扎眼的是：' + PR.LIANG.all + ' 篇（' + PR.pct(PR.LIANG.all / PR.LIANG.n, 1) + '）被 7 个检测器**全部**误判。同一批检测器对美国八年级学生写的作文，几乎都判对了。',
          ]);
          W.quiz(s1.text, {
            q: '同样的办法：掷 4 次骰子，至少一次是 6 的概率是？（第三章德·梅雷的第一个赌法）',
            options: ['$\\tfrac46$', '$1-\\big(\\tfrac56\\big)^4\\approx0.518$', '$\\big(\\tfrac16\\big)^4$', '$\\tfrac12$'], answer: 1, cols: 2,
            explain: '"一个 6 也没有"的结果有 $5^4$ 种，占 $6^4$ 种的 $\\tfrac{625}{1296}$；至少一个 6：$1-\\tfrac{625}{1296}\\approx0.518$。',
            onResult: ok => { if (ok) ctx.award('o4-atleast'); },
          });

          let mode = 'any';
          const inSet = i => (mode === 'any' ? i < PR.LIANG.any : mode === 'all' ? i < PR.LIANG.all : i >= PR.LIANG.any);
          const F = W.figure(s1.fig, { title: '91 篇托福作文 × 7 个检测器', legend: [['blue', '人写的作文'], ['green', '选中的一组']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 13, ymin: 0, ymax: 7, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              PR.people(p, { n: PR.LIANG.n, cols: 13, color: i => (inSet(i) ? c.blue : Theme.a(c.blue, 0.22)), ring: i => (inSet(i) ? c.green : null) });
            },
          });
          const sg = W.seg([{ label: '至少 1 个误判', value: 'any' }, { label: '7 个全部误判', value: 'all' }, { label: '一个也没有', value: 'none' }], { value: mode, onChange: v => { mode = v; if (v === 'none') ctx.award('o4-atleast'); upd(); } });
          F.controls.append(sg);
          F.setCaption('每个小人是一篇作文。三个总数来自梁伟欣等（2023）；小人的排列是示意。');
          const ro = W.readouts(s1.fig);
          const rN = W.readout('篇数', { parent: ro, color: 'green', big: true });
          const rP = W.readout('占 91 篇的比例', { parent: ro });
          function upd() {
            const k = mode === 'any' ? PR.LIANG.any : mode === 'all' ? PR.LIANG.all : PR.LIANG.n - PR.LIANG.any;
            rN.set(String(k)); rP.set(PR.pct(k / PR.LIANG.n, 1));
            p.request();
          }
          upd();

          /* ---- 第二节：若互不相干 ---- */
          const s2 = L.split(body);
          const q = PR.LIANG.avgFpr, K = PR.LIANG.k;
          const indAny = k => 1 - Math.pow(1 - q, k), indAll = k => Math.pow(q, k);
          L.h(s2.text, '如果七个检测器互不相干');
          U.paras(s2.text, [
            '假如这 7 个检测器像 7 枚互不相干的硬币，每枚以 ' + PR.pct(q, 2) + ' 的概率"报警"。那么"一个也不报警"的概率是 $(1-' + U.fmt(q, 4) + ')^7$，"7 个全报警"是 $' + U.fmt(q, 4) + '^7$。（"互不相干时概率相乘"是第六章的内容，这里先借来用。）',
            '$$\\begin{aligned}P(\\text{至少一个})&=1-(1-' + U.fmt(q, 4) + ')^7\\approx' + PR.pctTex(indAny(K), 1) + '\\\\P(\\text{全部 7 个})&=' + U.fmt(q, 4) + '^7\\approx' + PR.pctTex(indAll(K), 1) + '\\end{aligned}$$',
            '和实际对照：至少一个，预测 ' + PR.pct(indAny(K), 1) + '，实际 ' + PR.pct(PR.LIANG.any / PR.LIANG.n, 1) + '，差不多；全部 7 个，预测 ' + PR.pct(indAll(K), 1) + '（91 篇里约 ' + U.fmt(indAll(K) * PR.LIANG.n, 0) + ' 篇），实际 ' + PR.LIANG.all + ' 篇，是预测的 ' + U.fmt((PR.LIANG.all / PR.LIANG.n) / indAll(K), 0) + ' 倍。',
            '误报像是**扎堆**出现的：要么好几个检测器一起冤枉同一篇作文，要么一起放过它。为什么会这样？这是第六章的问题。',
          ]);
          W.callout(s2.text, { kind: 'key', title: '这一幕记下', text: '"至少一个"用补事件很好算。可"一个也没有"本身的概率，不能想当然地把各自的概率相乘。' });

          let k = 7;
          const F2 = W.figure(s2.fig, { title: '$k$ 个检测器：若互不相干的预测', legend: [['blue', '至少一个'], ['blue', '全部 $k$ 个', 'dash'], ['gold', '论文实测（k = 7）']] });
          const p2 = new Plot(F2.body, {
            xmin: 0.4, xmax: 7.6, ymin: -0.05, ymax: 1.08, height: 300, xstep: 1, ystep: 0.25, xlabel: 'k', ylabel: '', yfmt: y => PR.pct(y, 0),
            draw(p) {
              const c = C(), A1 = [], A2 = [];
              for (let j = 1; j <= 7; j++) { A1.push([j, indAny(j)]); A2.push([j, indAll(j)]); }
              p.vline(k, { color: Theme.a(c.ink2, 0.5) });
              p.path(A1, { color: c.blue, width: 2 });
              p.path(A2, { color: c.blue, width: 2, dash: [6, 5] });
              A1.forEach(([x, y]) => p.dot(x, y, { r: x === k ? 5 : 3, color: c.blue }));
              A2.forEach(([x, y]) => p.dot(x, y, { r: x === k ? 5 : 3, color: c.blue }));
              const ya = PR.LIANG.any / PR.LIANG.n, yl = PR.LIANG.all / PR.LIANG.n;
              p.dot(7, ya, { r: 6, color: c.gold }); p.dot(7, yl, { r: 6, color: c.gold });
              p.label('实测 ' + PR.pct(ya, 1), 7, ya, { dx: -10, dy: 16, align: 'right', size: 12, color: c.gold, bg: true });
              p.label('实测 ' + PR.pct(yl, 1), 7, yl, { dx: -10, dy: -2, align: 'right', size: 12, color: c.gold, bg: true });
            },
          });
          const sk = W.slider({ label: '检测器个数 $k$', min: 1, max: 7, step: 1, value: k, decimals: 0, onInput: v => { k = Math.round(v); upd2(); } });
          F2.controls.append(sk);
          F2.setCaption('蓝线按"互不相干"、每个都以 ' + PR.pct(q, 1) + ' 误报来算。金点是梁伟欣等对 7 个检测器的实测。');
          const ro2 = W.readouts(s2.fig);
          const r1 = W.readout('至少一个（若互不相干）', { parent: ro2, color: 'blue' });
          const r2 = W.readout('全部 k 个（若互不相干）', { parent: ro2, color: 'blue' });
          const r3 = W.readout('实测（k = 7）', { parent: ro2, color: 'gold' });
          function upd2() {
            r1.set(PR.pct(indAny(k), 1)); r2.set(PR.pct(indAll(k), 1));
            r3.set(PR.pct(PR.LIANG.any / PR.LIANG.n, 1) + ' · ' + PR.pct(PR.LIANG.all / PR.LIANG.n, 1));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 10 应用：哪一扇门被攻破 ================= */
      {
        id: 'mfa', kind: 'world', tag: '信息安全', title: '哪一扇门被攻破',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '只知道单个的概率时', text: '加法公式和容斥都需要知道交的概率。可在现实里，常常只知道每件事单独的概率，不知道它们怎样重叠。这时还能说点什么吗？' });
          U.paras(text, [
            '一个网上账户往往不止一扇门：密码登录、短信验证码找回、邮箱找回、客服人工重置……攻击者只要从**任意一扇**进去，账户就失守了。所以"失守"是各扇门被攻破的并。',
            '不知道重叠，也有一个上界：两个事件时，减去的交不会是负数，所以 $P(A\\cup B)\\le P(A)+P(B)$；再一个一个并进来，就得到：',
          ]);
          W.keybox(text, {
            title: '布尔不等式', tex: '\\max_i P(A_i)\\;\\le\\;\\cE{P\\Big(\\bigcup_i A_i\\Big)}\\;\\le\\;\\sum_i P(A_i)',
            note: '上界在 1854 年布尔的《思维规律》里就有。下界是因为并包含其中每一个事件。',
          });
          U.paras(text, [
            '右图拖动每扇门的柱顶（一年里被攻破的概率，示意）。不管各扇门怎样重叠，失守的概率都落在{e|紫色}的区间里。',
            '这给防守的一方两个朴素的结论：每多开一扇门，风险最多增加这扇门自己的那一份；而**最弱的一扇门决定了风险的下限**——给登录加上第二重验证，却留着一个容易被骗的找回途径，下限仍然在那里。',
          ]);
          let doors = (ctx.state.doors || [0.02, 0.03, 0.015, 0.01]).slice();
          const NAMES = ['密码', '短信找回', '邮箱找回', '客服重置'];
          const UX = 6.4;
          const F = W.figure(fig, { title: '四扇门（示意）', legend: [['accent', '每扇门'], ['violet', '失守：可能的范围'], ['blue', '若互不相干']] });
          const p = new Plot(F.body, {
            xmin: 0.2, xmax: 7.5, ymin: -0.018, ymax: 0.125, height: 320, xstep: 10, ystep: 0.02, xlabel: '', ylabel: '', yfmt: y => PR.pct(y, 0), xfmt: () => '',
            draw(p) {
              const c = C();
              doors.forEach((v, i) => {
                p.rect(i + 1 - 0.3, 0, 0.6, v, { fill: Theme.a(c.accent, 0.4), color: c.accent, width: 1.4, glow: false });
                p.label(NAMES[i], i + 1, 0, { align: 'center', size: 11.5, dy: 12, color: c.ink2 });
                p.label(PR.pct(v, 1), i + 1, v, { align: 'center', size: 11, mono: true, dy: -26, color: c.accent, bg: true });
              });
              const mx = Math.max(...doors), sm = doors.reduce((s, v) => s + v, 0), ind = 1 - doors.reduce((s, v) => s * (1 - v), 1);
              p.rect(UX - 0.36, mx, 0.72, sm - mx, { fill: Theme.a(c.violet, 0.35), color: c.violet, width: 1.6, glow: false });
              p.seg(UX - 0.36, ind, UX + 0.36, ind, { color: c.blue, width: 2.4 });
              p.label('失守', UX, 0, { align: 'center', size: 11.5, dy: 12, color: c.violet, weight: '600' });
              p.label('≤ ' + PR.pct(sm, 1), UX, sm, { align: 'center', size: 11, mono: true, dy: -12, color: c.violet });
              p.label('≥ ' + PR.pct(mx, 1), UX, mx, { align: 'center', size: 11, mono: true, dy: 12, color: c.violet });
            },
          });
          doors.forEach((_, i) => p.handle({
            get: () => [i + 1, doors[i]], color: 'accent',
            set: (x, y) => { doors[i] = Math.round(U.clamp(y, 0, 0.05) * 1000) / 1000; upd(); },
            onEnd: () => { ctx.state.doors = doors.slice(); ctx.save(); ctx.award('o4-boole'); },
          }));
          F.controls.append(W.btn('关掉"客服重置"', () => { doors[3] = 0; upd(); ctx.award('o4-boole'); }, { small: true, kind: 'quiet' }),
            W.btn('复位', () => { doors = [0.02, 0.03, 0.015, 0.01]; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rL = W.readout('下界：最弱的一扇', { parent: ro, color: 'violet' });
          const rH = W.readout('上界：各扇之和', { parent: ro, color: 'violet', big: true });
          const rI = W.readout('若互不相干', { parent: ro, color: 'blue' });
          function upd() {
            const mx = Math.max(...doors), sm = doors.reduce((s, v) => s + v, 0), ind = 1 - doors.reduce((s, v) => s * (1 - v), 1);
            rL.set(PR.pct(mx, 1)); rH.set(PR.pct(sm, 1)); rI.set(PR.pct(ind, 2));
            p.setView(0.2, 7.5, -0.018, Math.max(0.125, sm * 1.18));
            F.setCaption('各项都很小时，上界和"互不相干"时的值相差无几：这时布尔不等式几乎就是精确的估计。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用：任一部件坏了 ================= */
      {
        id: 'reliability', kind: 'world', tag: '工程', title: '任一部件坏了',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一台设备由许多部件"串联"而成：任何一个部件失效，整台设备就停机。停机，是各部件失效的并。',
            '设每个部件一年里失效的概率都是 $q$。布尔不等式给出最省事的估计：$P(\\text{停机})\\le nq$。工程师常用它分配可靠性"预算"：要让 1000 个部件的系统一年停机的概率不超过 1%，只要每个部件的失效率不超过 $1\\%\\div1000$——不管部件之间怎样相互影响。',
            '这个上界准不准？如果各部件互不相干，精确值是 $1-(1-q)^n$。右图拖动 $n$ 和 $q$ 比一比。',
            '$nq$ 很小时，上界几乎就是精确值；$nq$ 接近 1 时，上界越来越离谱：$nq=1$ 时它说"必然停机"，精确值却只有约 63%——又是 $1-1/e$。',
          ]);
          W.quiz(text, {
            q: '用布尔不等式：要让 **1000** 个部件的系统一年停机的概率不超过 **1%**，每个部件的年失效率至多是？',
            options: ['1%', '0.1%', '0.01%', '0.001%'], answer: 3, cols: 4,
            explain: '$1000\\,q\\le1\\%$，$q\\le10^{-5}=0.001\\%$：十万分之一。',
          });
          let n = 1000, q = 0.0005;
          const F = W.figure(fig, { title: '停机的概率：上界与精确值', legend: [['violet', '上界 $nq$'], ['blue', '精确值（若互不相干）']] });
          const p = new Plot(F.body, {
            xmin: -0.4, xmax: 4.15, ymin: -0.05, ymax: 1.12, height: 300, xstep: 1, ystep: 0.25, xlabel: 'n', ylabel: '', xfmt: logTicks, yfmt: y => PR.pct(y, 0),
            draw(p) {
              const c = C();
              p.fn(x => Math.pow(10, x) * q, { color: c.violet, width: 2, dash: [7, 5] });
              p.fn(x => 1 - Math.pow(1 - q, Math.pow(10, x)), { color: c.blue, width: 2.4 });
              const x = Math.log10(n);
              p.vline(x, { color: Theme.a(c.ink2, 0.5) });
              if (n * q <= 1.1) p.dot(x, n * q, { r: 5, color: c.violet });
              p.dot(x, 1 - Math.pow(1 - q, n), { r: 5, color: c.blue });
            },
          });
          const sn = W.slider({ label: '部件数 $n$', min: 1, max: 10000, log: true, value: n, fmt: v => PR.big(Math.round(v)), onInput: v => { n = Math.round(v); upd(); } });
          const sq = W.slider({ label: '每个的失效率 $q$', min: 0.00001, max: 0.01, log: true, value: q, fmt: v => PR.pct(v, v < 0.0001 ? 4 : v < 0.001 ? 3 : 2), onInput: v => { q = v; upd(); } });
          F.controls.append(sn, sq);
          const ro = W.readouts(fig);
          const rB = W.readout('上界 $nq$', { parent: ro, color: 'violet' });
          const rE = W.readout('精确值', { parent: ro, color: 'blue', big: true });
          const rR = W.readout('上界高估了', { parent: ro });
          function upd() {
            const b = n * q, e = 1 - Math.pow(1 - q, n);
            rB.set(PR.pct(b, b < 0.1 ? 2 : 1)); rE.set(PR.pct(e, e < 0.1 ? 2 : 1)); rR.set(PR.pct(b / e - 1, 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用：死鲑鱼 ================= */
      {
        id: 'salmon', kind: 'world', tag: '科研方法', title: '死鲑鱼的"脑活动"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2009 年，在旧金山举行的人脑图谱学会年会上，克雷格·贝内特等人贴出了一张海报：他们把一条死去的大西洋鲑鱼放进功能磁共振扫描仪，给它"看"人在各种社交场合的照片。',
            '分析结果：鱼脑里有几处"亮了"。可鱼是死的。问题出在：扫描要同时检验成千上万个体素（三维的像素），每一个都有一点误报的可能。不做"多重比较校正"，**至少一个**误报几乎是必然的；校正之后，什么也没有。这项研究在 2012 年获得了搞笑诺贝尔奖（神经科学奖）。',
          ]);
          let alpha = 0.05, trials = 0, hits = 0, path = [], last = null, unlocked = false;
          let r = PR.rng(4112);
          const M = 20;
          const F = W.figure(fig, { title: '这一轮的 20 个检验（其实什么效应也没有）', legend: [['accent', '误报"显著"'], ['blue', '不显著']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 2, equal: true, height: 130, axes: false, grid: false,
            draw(p) {
              const c = C();
              for (let i = 0; i < M; i++) {
                const x = i % 10, y = 1 - Math.floor(i / 10), sig = last && last[i] < alpha;
                p.rect(x + 0.1, y + 0.1, 0.8, 0.8, { fill: last ? Theme.a(sig ? c.accent : c.blue, sig ? 0.65 : 0.18) : Theme.a(c.ink2, 0.06), color: sig ? c.accent : Theme.a(c.ink2, 0.25), width: 1, glow: false });
                if (last) p.label('p=' + U.fmt(last[i], 2, { fixed: true }), x + 0.5, y + 0.5, { align: 'center', size: 9.5, mono: true, color: sig ? c.ink : c.muted });
              }
            },
          });
          const sA = W.seg([{ label: '门槛 5%', value: 0.05 }, { label: '邦费罗尼：5% ÷ 20', value: 0.0025 }], { value: alpha, onChange: v => { alpha = v; reset(); } });
          F.controls.append(sA);
          const F2 = W.figure(fig, { title: '"至少一个误报"的频率', legend: [['gold', '频率'], ['blue', '理论值']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.15, xmax: 4.4, ymin: -0.06, ymax: 1.06, height: 180, xstep: 1, ystep: 0.25, xlabel: '', ylabel: '', xfmt: logTicks, yfmt: y => PR.pct(y, 0),
            draw(p) {
              if (unlocked) p.hline(1 - Math.pow(1 - alpha, M), { color: C().blue, dash: [6, 5], width: 1.4 });
              PR.running(p, path, { log: true });
            },
          });
          const ro = W.readouts(fig);
          const rT = W.readout('轮数', { parent: ro });
          const rF = W.readout('至少一个误报', { parent: ro, color: 'gold', big: true });
          const rP = W.readout('理论值', { parent: ro, color: 'blue' });
          function run(k) {
            last = new Array(M);
            for (let t = 0; t < k; t++) {
              let any = false;
              for (let i = 0; i < M; i++) { const u = r(); last[i] = u; if (u < alpha) any = true; }
              trials++; if (any) hits++;
              if (path.length < 60000) path.push(hits / trials);
            }
            upd();
          }
          function reset() { trials = 0; hits = 0; path = []; last = null; r = fresh(); upd(); }
          function upd() {
            rT.set(PR.big(trials)); rF.set(trials ? PR.pct(hits / trials, 1) : '—');
            rP.set(unlocked ? PR.pct(1 - Math.pow(1 - alpha, M), 1) : '？');
            p2.setView(-0.15, Math.max(4.4, Math.log10(Math.max(1, trials)) + 0.25), -0.06, 1.06);
            p.request(); p2.request();
          }
          const sim = PR.simPanel(null, { steps: [1, 100, 10000], verb: '做', onStep: run, onReset: reset });
          function unlock(restored) {
            if (unlocked) return;
            unlocked = true;
            F.controls.append(sim.el);
            const els = [
              P_('按"做 1 次"：一轮 20 个检验，每个 p 值都是随便来的（真的什么也没有），小于 5% 就算"显著"。再按 ×10 000。'),
              P_('检验之间互不相干时，$P(\\text{一个也没误报})=0.95^{20}$，所以 $P(\\text{至少一个误报})=1-0.95^{20}\\approx' + PR.pctTex(1 - Math.pow(0.95, 20), 0) + '$。做 20 个检验，多半会"发现"点什么。'),
              P_('布尔不等式在这里给的上界是 $20\\times5\\%=100\\%$，太粗了。可是**倒过来用**它很有用：把每个检验的门槛降到 $5\\%\\div20=0.25\\%$，就保证 $P(\\text{至少一个误报})\\le20\\times0.25\\%=5\\%$——不管检验之间怎样相关。这就是**邦费罗尼校正**。右图切换门槛试试。'),
            ];
            if (restored) els.forEach(e => text.appendChild(e)); else more(ctx, text, els);
            upd();
          }
          const g = PR.guess(text, ctx, {
            id: 'v1.union.salmon', label: '同时做 **20** 个检验，其实什么效应也没有；每个检验误报（显著）的概率是 5%，彼此互不相干。**至少一个**误报的概率是多少？',
            min: 0, max: 1, step: 0.01, value: 0.2, fmt: v => PR.pct(v, 0), truth: 1 - Math.pow(0.95, 20),
            onLock: (v, restored) => { if (!restored) unlock(false); },
          });
          if (g.locked) unlock(true);
          upd();
        },
      },

      /* ================= 13 应用：互质的数 ================= */
      {
        id: 'euler', kind: 'world', tag: '数论', title: '数一数互质的数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1 到 100 里，有多少个数和 30 互质（除了 1 没有公因数）？',
            '$30=2\\times3\\times5$。和 30 **不**互质，就是能被 2、3、5 中**至少一个**整除——又是"或者"。先用容斥数出这些，再从 100 里减掉：',
            '$$100-(50+33+20)+(16+10+6)-3=26$$',
            '括号里是 2、3、5 的倍数个数，然后是 6、10、15 的倍数，最后是 30 的倍数。',
            '把 100 换成 30 本身，就得到**欧拉函数** $\\varphi(30)$：1 到 30 里与 30 互质的数的个数。容斥展开正好能写成一个乘积：',
            '$$\\varphi(30)=30\\Big(1-\\frac12\\Big)\\Big(1-\\frac13\\Big)\\Big(1-\\frac15\\Big)=8$$',
            '欧拉在 18 世纪研究过这个函数。今天的 RSA 公钥加密，生成密钥时就要用到它。',
          ]);
          const PRIMES = { 30: [2, 3, 5], 12: [2, 3], 42: [2, 3, 7], 210: [2, 3, 5, 7] };
          let m = 30, N = 100;
          const gcd = PR.gcd;
          const F = W.figure(fig, { title: '1 到 N', legend: [['blue', '与 m 互质'], ['accent', '2'], ['green', '3'], ['gold', '5'], ['violet', '7']] });
          const PCOL = { 2: 'accent', 3: 'green', 5: 'gold', 7: 'violet' };
          const layout = () => { const cols = N <= 100 ? 10 : 15; return { cols, rows: Math.ceil(N / cols) }; };
          const p = new Plot(F.body, {
            xmin: 0, xmax: 15, ymin: 0, ymax: 14, equal: true, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C(), { cols } = layout(), ps = PRIMES[m];
              const cell = p.sx(1);
              for (let x = 1; x <= N; x++) {
                const i = x - 1, cx = i % cols, cy = Math.floor(i / cols);
                const X0 = cx, Y0 = layout().rows - 1 - cy;
                const co = gcd(x, m) === 1;
                p.rect(X0 + 0.06, Y0 + 0.06, 0.88, 0.88, { fill: co ? Theme.a(c.blue, 0.45) : Theme.a(c.ink2, 0.05), color: co ? c.blue : Theme.a(c.ink2, 0.18), width: 1, glow: false });
                p.label(String(x), X0 + 0.5, Y0 + 0.58, { align: 'center', size: Math.max(8, Math.min(13, cell * 0.36)), num: true, color: co ? c.ink : c.muted });
                const divs = ps.filter(q => x % q === 0);
                divs.forEach((q, k) => p.dot(X0 + 0.2 + k * 0.2, Y0 + 0.2, { r: Math.max(1.6, cell * 0.05), color: c[PCOL[q]], glow: false, ring: 0 }));
              }
            },
          });
          const sM = W.seg(Object.keys(PRIMES).map(v => ({ label: 'm = ' + v, value: +v })), { value: m, onChange: v => { m = v; upd(); } });
          const sN = W.slider({ label: '$N$', min: 10, max: 210, step: 10, value: N, decimals: 0, onInput: v => { N = Math.round(v); upd(); } });
          F.controls.append(sM, sN);
          const eq = eqStrip(F);
          const ro = W.readouts(fig);
          const rI = W.readout('容斥算出', { parent: ro, color: 'violet' });
          const rD = W.readout('直接数', { parent: ro, color: 'blue' });
          const rP = W.readout('$\\varphi(m)$', { parent: ro });
          function upd() {
            const { cols, rows } = layout();
            p.setView(0, cols, 0, rows);
            const ps = PRIMES[m];
            let tot = N;
            const groups = [];
            for (let s = 1; s <= ps.length; s++) groups.push([]);
            for (let mask = 1; mask < (1 << ps.length); mask++) {
              let prod = 1, b = 0;
              ps.forEach((q, i) => { if (mask & (1 << i)) { prod *= q; b++; } });
              const cnt = Math.floor(N / prod);
              groups[b - 1].push(cnt);
              tot += (b % 2 ? -1 : 1) * cnt;
            }
            const tex = N + groups.map((g, i) => (i % 2 ? '+' : '-') + (g.length > 1 ? '(' + g.join('+') + ')' : g[0])).join('') + '=' + tot;
            eq.innerHTML = U.tex(tex, false);
            let direct = 0; for (let x = 1; x <= N; x++) if (gcd(x, m) === 1) direct++;
            let phi = m; ps.forEach(q => { phi = phi / q * (q - 1); });
            rI.set(String(tot)); rD.set(String(direct)); rP.set(String(phi));
            if (m === 12) F.setCaption('$m=12=2^2\\times3$：只看不同的素因子 2、3。格子左下的小点：能被哪个素数整除。');
            else F.setCaption('$m=' + m + '=' + ps.join('\\times') + '$。格子左下的小点：能被哪个素数整除。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 14 趣题：今天有人过生日吗 ================= */
      {
        id: 'birthdaytoday', kind: 'puzzle', title: '今天有人过生日吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '第二章的生日问题：23 个人里，有两人同一天生日的概率就超过一半。',
            '换个问法：一个群里要有多少人，"至少一人**今天**过生日"的概率才超过一半？（不计闰年，每人的生日在 365 天里等可能。）',
          ]);
          let n = 23, unlocked = false;
          const today = k => 1 - Math.pow(364 / 365, k);
          const share = k => { if (k > 365) return 1; let s = 1; for (let i = 0; i < k; i++) s *= (365 - i) / 365; return 1 - s; };
          const F = W.figure(fig, { title: '两种"撞上"', legend: [['accent', '有人今天过生日'], ['green', '有两人同一天生日']] });
          const p = new Plot(F.body, {
            xmin: -38, xmax: 410, ymin: -0.05, ymax: 1.08, height: 310, xstep: 50, ystep: 0.25, xlabel: 'n', ylabel: '', yfmt: y => PR.pct(y, 0),
            draw(p) {
              const c = C();
              p.hline(0.5, { color: Theme.a(c.ink2, 0.4) });
              p.fn(x => share(Math.max(0, Math.round(x))), { color: c.green, width: 2, from: 0 });
              if (unlocked) p.fn(x => today(Math.max(0, x)), { color: c.accent, width: 2.4, from: 0 });
              p.vline(n, { color: Theme.a(c.ink2, 0.55) });
              p.dot(n, share(n), { r: 5, color: c.green });
              if (unlocked) {
                p.dot(n, today(n), { r: 5, color: c.accent });
                p.dot(253, today(253), { r: 4, color: c.accent, alpha: 0.7 });
                p.label('253', 253, today(253), { dx: 8, dy: 12, size: 11.5, num: true, color: c.accent });
              }
              p.label('23', 23, share(23), { dx: 8, dy: 12, size: 11.5, num: true, color: c.green });
            },
          });
          const sn = W.slider({ label: '人数 $n$', min: 1, max: 400, step: 1, value: n, decimals: 0, onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(sn);
          const ro = W.readouts(fig);
          const rT = W.readout('有人今天生日', { parent: ro, color: 'accent' });
          const rS = W.readout('有两人同日生日', { parent: ro, color: 'green' });
          const rK = W.readout('"撞"的机会', { parent: ro });
          function upd() {
            rT.set(unlocked ? PR.pct(today(n), 1) : '？'); rS.set(PR.pct(share(n), 1));
            rK.set(n + ' 次 · ' + PR.big(PR.Cn(n, 2)) + ' 对');
            p.request();
          }
          function unlock(restored) {
            if (unlocked) return;
            unlocked = true;
            const els = [
              P_('数"一个今天过生日的也没有"：每人都只能在其余 364 天里，$365^n$ 种结果中有 $364^n$ 种。所以'),
              el('div', { html: U.md('$$P(\\text{至少一人今天生日})=1-\\Big(\\frac{364}{365}\\Big)^n\\ge\\frac12\\iff n\\ge253$$') }),
              P_('要 **253** 个人，是 23 人的十倍还多。差别在"撞"的对象：今天的生日，只能由每个人去和"今天"撞，$n$ 个人只有 $n$ 次机会；生日问题里任何两个人都可以撞，23 个人就有 $\\binom{23}2=253$ 对——恰好也是 253！'),
              P_('两个数并不完全相同（50.7% 对 50.05%），因为 253 对之间彼此有牵连：甲乙同日、乙丙同日，就推出甲丙同日。'),
            ];
            if (restored) els.forEach(e => text.appendChild(e)); else more(ctx, text, els);
            upd();
          }
          const g = PR.guess(text, ctx, {
            id: 'v1.union.today', label: '至少要多少人，"有人今天过生日"的概率才超过 50%？',
            min: 2, max: 400, step: 1, value: 60, fmt: v => Math.round(v) + ' 人', truth: 253,
            onLock: (v, restored) => { if (!restored) unlock(false); },
          });
          if (g.locked) unlock(true);
          upd();
        },
      },

      /* ================= 15 高观点：邦费罗尼不等式 ================= */
      {
        id: 'bonferroni', kind: 'deep', title: '截断的容斥：邦费罗尼不等式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '只算前几层', text: '容斥要算 $n$ 层，项数是 $2^n-1$：20 个检验就超过一百万项，而高层的交往往根本不知道。只算前一两层行不行？截断以后不再是精确值——但误差的**方向**是确定的。' });
          U.paras(text, ['记 $T_k=S_1-S_2+\\cdots\\pm S_k$（容斥只算到第 $k$ 层）。1936 年，意大利统计学家邦费罗尼证明：']);
          W.keybox(text, {
            title: '邦费罗尼不等式',
            tex: 'T_2\\le T_4\\le\\cdots\\;\\le\\;P\\Big(\\bigcup_i A_i\\Big)\\;\\le\\;\\cdots\\le T_3\\le T_1',
            note: '停在加号（$k$ 为奇数）得到上界，停在减号（$k$ 为偶数）得到下界。$k=1$ 就是布尔不等式。',
          });
          U.paras(text, [
            '证明沿用容斥原理那一幕的记账法：属于 $m$ 个事件的结果，在 $T_k$ 里被数了 $\\binom m1-\\binom m2+\\cdots\\pm\\binom mk$ 次。用帕斯卡法则可以验证这个截断和等于 $1-(-1)^k\\binom{m-1}k$：$k$ 为奇数时 $\\ge1$，为偶数时 $\\le1$。每个结果都多数（或少数），总数当然也多（或少）。',
            '右图换几个例子，拖动 $k$：{e|紫色}的累计和在{p|蓝色}真值的两侧来回跳，一步比一步近。各层的 $S_k$ 很快变小时（错排、多重检验的高层），截到两三层就够用了。',
          ]);
          const EXS = {
            tests: { label: '20 个检验', S: k => PR.Cn(20, k) * Math.pow(0.05, k), truth: 1 - Math.pow(0.95, 20), K: 20, note: '$S_k=\\binom{20}k0.05^k$（按互不相干计算）。$T_1=100\\%$，$T_2=52.5\\%$，$T_3=66.75\\%$……' },
            gifts: { label: '10 人抽礼物', S: k => 1 / FACT[k], truth: anyP(10), K: 10, note: '$S_k=\\tfrac1{k!}$，下降极快：截到第 3 层，误差已不到 4%。' },
            coprime: { label: '2、3、5 的倍数', S: k => [0, 1.03, 0.32, 0.03][k] || 0, truth: 0.74, K: 3, note: '1 到 100 中能被 2、3、5 之一整除的比例：$S_1=1.03$ 超过 1，显然只是上界。' },
          };
          let ex = 'tests', k = 2;
          const T = (E, kk) => { let s = 0; for (let j = 1; j <= kk; j++) s += (j % 2 ? 1 : -1) * E.S(j); return s; };
          const KMAX = E => Math.min(E.K, 8);
          const F = W.figure(fig, { title: '截到第 $k$ 层', legend: [['violet', '$T_k$'], ['blue', '真值']] });
          const p = new Plot(F.body, {
            xmin: 0.4, xmax: 8.6, ymin: 0, ymax: 1.15, height: 300, xstep: 1, ystep: 0.25, xlabel: 'k', ylabel: '', yfmt: y => PR.pct(y, 0),
            draw(p) {
              const c = C(), E = EXS[ex], pts = [];
              for (let j = 1; j <= KMAX(E); j++) pts.push([j, T(E, j)]);
              p.hline(E.truth, { color: c.blue, dash: [6, 5], width: 1.5 });
              p.path(pts, { color: Theme.a(c.violet, 0.6), width: 1.6 });
              pts.forEach(([x, y]) => {
                const on = x === k;
                p.dot(x, y, { r: on ? 6 : 3.5, color: c.violet, alpha: x <= k ? 1 : 0.35 });
                if (on) p.label(x % 2 ? '上界' : '下界', x, y, { dx: 10, dy: x % 2 ? -12 : 12, size: 12, color: c.violet, weight: '600', bg: true });
              });
            },
          });
          const sE = W.seg(Object.keys(EXS).map(key => ({ label: EXS[key].label, value: key })), { value: ex, onChange: v => { ex = v; k = Math.min(k, KMAX(EXS[v])); sk.value = k; upd(); } });
          const sk = W.slider({ label: '$k$', min: 1, max: 8, step: 1, value: k, decimals: 0, onInput: v => { k = Math.min(Math.round(v), KMAX(EXS[ex])); upd(); } });
          F.controls.append(sE, sk);
          const ro = W.readouts(fig);
          const rT = W.readout('$T_k$', { parent: ro, color: 'violet', big: true });
          const rV = W.readout('真值', { parent: ro, color: 'blue' });
          const rD = W.readout('方向', { parent: ro });
          function upd() {
            const E = EXS[ex], t = T(E, k);
            const lo = Math.min(E.truth, ...Array.from({ length: KMAX(E) }, (_, j) => T(E, j + 1)));
            const hi = Math.max(E.truth, ...Array.from({ length: KMAX(E) }, (_, j) => T(E, j + 1)));
            p.setView(0.4, KMAX(E) + 0.6, Math.min(0, lo - 0.05), Math.max(1.05, hi + 0.08));
            rT.set(PR.pct(t, 1)); rV.set(PR.pct(E.truth, 1));
            rD.set(k % 2 ? '上界（≥ 真值）' : '下界（≤ 真值）');
            F.setCaption(E.note);
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '"或者"的练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：加法公式、容斥、错排、补事件、布尔不等式，最后一道反过来用加法公式。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', fig: 'two', q: '$P(A)=0.5$，$P(B)=0.4$，$P(A\\cap B)=0.2$。$P(A\\cup B)=$ ？', ans: 0.7, tol: 1e-6, hint: '两个相加，再减去交。', ansTex: '0.7', sol: '$0.5+0.4-0.2=0.7$。' },
            { kind: 'num', fig: 'three', q: '1 到 60 里，能被 2、3、5 中**至少一个**整除的数有多少个？', ans: 44, tol: 1e-6, hint: '$30+20+12$，减去 6、10、15 的倍数，再加回 30 的倍数。', ansTex: '44', sol: '$30+20+12-(10+6+4)+2=44$。' },
            { kind: 'mc', fig: 'ring', q: '5 个人抽礼物，至少一人抽到自己的概率是？', opts: ['$\\tfrac15$', '$\\tfrac12$', '$\\tfrac{19}{30}$', '恰好 $1-\\tfrac1e$'], answer: 2, explain: '$1-\\tfrac1{2!}+\\tfrac1{3!}-\\tfrac1{4!}+\\tfrac1{5!}=\\tfrac{76}{120}=\\tfrac{19}{30}\\approx0.633$：很接近 $1-1/e\\approx0.632$，但不相等。' },
            { kind: 'num', fig: 'dice', q: '掷三颗骰子，至少一颗是 6 的概率是多少？（可以输入分数）', ans: 91 / 216, tol: 0.0015, hint: '先数"一颗 6 也没有"：每颗只有 5 种。', ansTex: '\\tfrac{91}{216}', sol: '$1-\\tfrac{5^3}{6^3}=1-\\tfrac{125}{216}=\\tfrac{91}{216}\\approx0.421$。' },
            { kind: 'mc', fig: 'bars', q: '一个账户有 5 条找回途径，每条一年里被攻破的概率都不超过 1%，怎样重叠不知道。账户一年里失守的概率**最多**是？', opts: ['1%', '5%', '约 4.9%', '没法给出上界'], answer: 1, explain: '布尔不等式：并的概率 ≤ 各项之和 = 5%。约 4.9% 是五条途径"互不相干"时的值，可题目没这么说。' },
            { kind: 'num', fig: 'strip', q: '$P(A)=0.7$，$P(B)=0.6$。$P(A\\cap B)$ **至少**是多少？', ans: 0.3, tol: 1e-6, hint: '$P(A\\cup B)$ 不能超过 1。', ansTex: '0.3', sol: '由加法公式，$P(A\\cap B)=P(A)+P(B)-P(A\\cup B)$；而 $P(A\\cup B)\\le1$，所以 $P(A\\cap B)\\ge0.7+0.6-1=0.3$。两件事各占七成、六成，不可能互不重叠。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -2.4, xmax: 2.4, ymin: -1.7, ymax: 1.7, equal: true, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.fig === 'two') {
                const S = [{ cx: -0.6, cy: 0, r: 1.05, color: c.accent, label: 'A', lx: -1.3, ly: 1.05 }, { cx: 0.6, cy: 0, r: 1.05, color: c.green, label: 'B', lx: 1.3, ly: 1.05 }];
                PR.venn(p, { sets: S, box: [-2.3, -1.5, 2.3, 1.5], shade: shown ? (x, y) => (x || y ? Theme.a(c.violet, x && y ? 0.5 : 0.3) : null) : null });
                p.label(shown ? '0.3' : '?', -1.05, 0, { align: 'center', size: 15, num: true, color: c.ink });
                p.label('0.2', 0, 0, { align: 'center', size: 15, num: true, color: c.ink });
                p.label(shown ? '0.2' : '?', 1.05, 0, { align: 'center', size: 15, num: true, color: c.ink });
              } else if (qq.fig === 'three') {
                const S = [{ cx: -0.6, cy: 0.33, r: 1, color: c.accent, label: '2', lx: -1.45, ly: 1.2 }, { cx: 0.6, cy: 0.33, r: 1, color: c.green, label: '3', lx: 1.45, ly: 1.2 }, { cx: 0, cy: -0.7, r: 1, color: c.gold, label: '5', lx: 1.05, ly: -1.45 }];
                PR.venn(p, { sets: S, box: [-2.3, -1.6, 2.3, 1.6], shade: shown ? (x, y, z) => (x || y || z ? Theme.a(c.blue, 0.35) : null) : null });
                if (shown) {
                  const cen = centroids(S, [-2.3, -1.6, 2.3, 1.6]), reg = new Array(8).fill(0);
                  for (let x = 1; x <= 60; x++) reg[(x % 2 ? 0 : 1) | (x % 3 ? 0 : 2) | (x % 5 ? 0 : 4)]++;
                  for (let m = 1; m < 8; m++) p.label(String(reg[m]), cen[m][0], cen[m][1], { align: 'center', size: 14, num: true, color: c.ink });
                }
              } else if (qq.fig === 'ring') {
                const perm = shown ? [1, 0, 2, 4, 3] : null;
                for (let i = 0; i < 5; i++) {
                  const t = Math.PI / 2 - 2 * Math.PI * i / 5, x = Math.cos(t) * 1.2, y = Math.sin(t) * 1.2;
                  const self = perm && perm[i] === i;
                  if (perm && !self) { const t2 = Math.PI / 2 - 2 * Math.PI * perm[i] / 5; p.arrow(x * 0.88, y * 0.88, Math.cos(t2) * 1.06, Math.sin(t2) * 1.06, { color: Theme.a(c.ink2, 0.5), width: 1.2, head: 7, glow: false }); }
                  p.dot(x, y, { r: 11, color: self ? c.accent : c.blue });
                  p.label(String(i + 1), x, y, { align: 'center', size: 11, num: true, color: c.panel, weight: '700' });
                }
                if (shown) p.label('一种抽法：3 号抽到了自己', 0, -1.55, { align: 'center', size: 12, color: c.accent });
              } else if (qq.fig === 'dice') {
                [6, 2, 4].forEach((f, i) => PR.die(p, -1.2 + i * 1.2, 0.3, f, { size: 46, ring: f === 6 ? c.accent : null }));
                if (shown) p.label('一颗 6 也没有：5 × 5 × 5 = 125 种', 0, -1.0, { align: 'center', size: 13, color: c.ink2 });
              } else if (qq.fig === 'bars') {
                for (let i = 0; i < 5; i++) p.rect(-2 + i * 0.6, -1.2, 0.4, 0.5, { fill: Theme.a(c.accent, 0.4), color: c.accent, width: 1.2, glow: false });
                p.label('每条 ≤ 1%', -0.8, -0.45, { align: 'center', size: 12, color: c.accent });
                if (shown) { p.rect(1.35, -1.2, 0.5, 2.5, { fill: Theme.a(c.violet, 0.35), color: c.violet, width: 1.4, glow: false }); p.label('≤ 5%', 1.6, 1.5, { align: 'center', size: 13, mono: true, color: c.violet }); }
              } else if (qq.fig === 'strip') {
                const X = v => -2 + 4 * v;
                p.seg(X(0), -0.9, X(1), -0.9, { color: c.ink2, width: 1.2 });
                p.label('0', X(0), -0.9, { dy: 14, align: 'center', size: 11, num: true, color: c.muted });
                p.label('1', X(1), -0.9, { dy: 14, align: 'center', size: 11, num: true, color: c.muted });
                p.rect(X(0), 0.3, 4 * 0.7, 0.4, { fill: Theme.a(c.accent, 0.45), color: c.accent, width: 1.2, glow: false });
                p.rect(X(0.4), -0.4, 4 * 0.6, 0.4, { fill: Theme.a(c.green, 0.45), color: c.green, width: 1.2, glow: false });
                p.label('A：0.7', X(0), 0.95, { size: 12, color: c.accent });
                p.label('B：0.6', X(1), -0.6, { size: 12, color: c.green, align: 'right', dy: 22 });
                if (shown) { p.rect(X(0.4), -0.45, 4 * 0.3, 1.2, { fill: Theme.a(c.violet, 0.3), color: c.violet, width: 1.6, glow: false }); p.label('至少重叠 0.3', X(0.55), 1.2, { align: 'center', size: 12, color: c.violet }); }
              }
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
            p.request();
          }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'un-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol, placeholder: '输入一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 $' + qq.ansTex + '$'); },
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
            shown = true; p.request();
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            const qq = QS[i], els = [];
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '"或者"的账已经算得很清楚了。' : '记住三句话：或者要加，加多了要减；至少一个 = 1 − 一个也没有；不知道重叠时，并不超过各项之和。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：至少一个红灯',
        render(body, ctx) {
          const fpr = PR.DET.fpr;
          Book.milestone(body, ctx, {
            text: [
              '"或者"要加，加多了要减：',
              '$$P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$$',
              '事件再多，就加单个、减两两、加三三……这就是容斥。',
              '年会抽礼物的答案：至少一人抽到自己的概率是 $1-\\tfrac1{2!}+\\tfrac1{3!}-\\cdots$，人数一多就稳在 $1-1/e\\approx63\\%$，几乎与人数无关。',
              '回到终极问题。人写的作文，单个检测器误报 ' + PR.pct(fpr, 0) + '。要是老师用 3 个检测器、只要有一个报警就算"被标记"，误报率由布尔不等式最多是 $3\\times' + PR.pctTex(fpr, 0) + '=' + PR.pctTex(3 * fpr, 0) + '$——检测器越多，冤枉人的机会越多。',
              '梁伟欣等的 91 篇托福作文里，' + PR.pct(PR.LIANG.any / PR.LIANG.n, 1) + ' 至少被一个检测器误判，' + PR.pct(PR.LIANG.all / PR.LIANG.n, 1) + ' 被 7 个全部误判；后者远远超过"互不相干"时的预测。这个疑问留给第六章。',
            ],
            notes: [
              '**加法公式** $P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$：交被数了两次，减掉一次。互斥时就是直接相加。',
              '**容斥原理** $P(\\bigcup A_i)=S_1-S_2+\\cdots+(-1)^{n+1}S_n$。证明：属于 $m$ 个事件的结果被数了 $\\binom m1-\\binom m2+\\cdots=1-(1-1)^m=1$ 次。',
              '**错排**（蒙莫尔，1708）：$S_k=\\tfrac1{k!}$，至少一人抽到自己的概率趋于 $1-1/e\\approx0.632$；4 人时已是 0.625。',
              '**至少一个 = 1 − 一个也没有**（德摩根律）。三颗骰子至少一个 6：$1-\\tfrac{125}{216}=\\tfrac{91}{216}$。',
              '**布尔不等式**：$\\max P(A_i)\\le P(\\bigcup A_i)\\le\\sum P(A_i)$。各项都小时几乎是精确的；倒过来用，就是邦费罗尼校正（门槛 $\\alpha/m$）。',
              '**多重检验**：20 个互不相干的检验，至少一个误报 $1-0.95^{20}\\approx64\\%$。死鲑鱼的"脑活动"就是这样来的。',
              '**邦费罗尼不等式**：容斥截到奇数层是上界，截到偶数层是下界。',
              '**今天有人过生日**要 253 人，生日问题只要 23 人——因为 23 人恰有 253 对。',
            ],
            next: '下一章：知道了以后。"报警的作文里有多少是人写的"和"人写的作文里有多少会报警"，是两个不同的数。',
            extra(t, fig) { PR.guessPanel(fig, 'v1'); },
          });
        },
      },
    ],
  });
})();
