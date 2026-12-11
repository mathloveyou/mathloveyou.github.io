/* =========================================================
   《偶然》卷三 · 第二章 等到第一次（几何分布与负二项）
   ---------------------------------------------------------
   幕表：
    1 prd          叙事               25% 的暴击为什么很少连着出（先猜 v3.geometric.prd；独立 vs PRD 两条序列）
    2 geom         讲解               等到第一次（几何分布、尾概率、平均 1/p）→ 卡 d2-geom
    3 memory       讲解               无记忆性（已经等了 m 下；独立 vs PRD 的条件分布与"风险"）→ 卡 d2-memory
      ＋ 长镜头「等待的阶梯」插在 memory 之后（js/v3/films/f2-geometric.js）
    5 negbin       讲解               第 r 次成功（负二项 = r 段几何等待首尾相接）→ 卡 d2-negbin
    6 sudden       讲解               突然死亡（终极问题：q = p₁(1−p₂)+(1−p₁)p₂，2022 年点球数据实时算）→ 卡 d2-sudden
    7 gacha        应用 · 游戏         抽卡（示意 0.6%：89 抽不出 58.5%，平均 166.7 抽；保底让等待有了记忆）
    8 boys         悖论               生到男孩为止（先猜 v3.geometric.boys）
    9 sixes        趣题               掷到 6 要几次，连续两个 6 呢（6、42；先 6 后 5 只要 36）
   10 ivf          应用 · 医学         试管婴儿的累计成功率（示意两类人群；马利齐亚等 2009 的乐观 / 保守估计）
   11 shots        应用 · 体育         第一个进球之前射了几脚（2022 年零进球的队·场倒推每脚进球率，射门数示意）
   12 jobs         应用 · 社会         投简历（示意回复率：九成把握 ≈ 2.3/p 份）
   13 banach       趣题               巴拿赫的火柴盒（负二项）
   14 streak       应用 · 日常         最长连败（先猜 v3.geometric.streak；精确分布 vs 模拟）
   15 memoryproof  证明               离散分布中只有几何分布无记忆（拖动"风险"）
   16 toexp        高观点             切得无限细：几何 → 指数（预告第四章）
   17 quiz         挑战（3 星）        六道题
   18 milestone    收获               里程碑：G
   色彩：理论分布（几何、负二项）蓝；模拟频率、真实数据、读者的猜测 金；暴击 / 焦点 / 第一支球队 朱；
         PRD 与条件（"已经等了 m 下"）、第二支球队 绿；平均与极限 紫。
   规格见 ouran/VOLUME3.md 第六节。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P_ = md => el('p', { html: U.md(md) });
  const pct = (v, d) => PR.pct(v, d);
  const tx = s => U.tex(s);
  const f1 = v => U.fmt(v, 1, { fixed: true });
  const f2 = v => U.fmt(v, 2, { fixed: true });
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（存档恢复时直接接在后面，只接一次） */
  function guessThen(parent, ctx, o, reveal) {
    let restored = false;
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, r) => { if (r) restored = true; else more(ctx, parent, reveal(v, false)); },
    }));
    if (restored) reveal(g.value, true).forEach(e => parent.appendChild(e));
    return g;
  }
  /** 计数器：n 次、总和、每个值出现的次数 */
  function tally() {
    const t = { n: 0, sum: 0, c: new Map() };
    t.add = v => { t.n++; t.sum += v; t.c.set(v, (t.c.get(v) || 0) + 1); };
    t.freq = k => (t.n ? (t.c.get(k) || 0) / t.n : 0);
    t.reset = () => { t.n = 0; t.sum = 0; t.c.clear(); };
    return t;
  }
  /** 跑 n 次 one()；量大时用 PR3.batch 分批（后台标签页里也能跑完） */
  function runN(job, n, one, upd) {
    if (job.h) { job.h.cancel(); job.h = null; }
    if (n < 2000) { for (let i = 0; i < n; i++) one(); upd(); return; }
    job.h = PR3.batch(n, 2000, (k, m) => { for (let i = 0; i < m; i++) one(); if (k % 4 === 3) upd(); }, () => { job.h = null; upd(); });
  }
  const tailP = (p, n) => Math.pow(1 - p, n);
  /** 改视窗：只在变了的时候改（draw 里调用也不会无限重绘） */
  const view = (p, x0, x1, y0, y1) => { const b = p.base; if (b.xmin !== x0 || b.xmax !== x1 || b.ymin !== y0 || b.ymax !== y1) p.setView(x0, x1, y0, y1); };
  /** PRD：上次暴击之后第 k 下才暴击的概率（下标从 1 开始） */
  function prdGap(Cc) {
    const out = [0]; let s = 1;
    for (let n = 1; s > 1e-12 && n < 400; n++) { const h = Math.min(1, n * Cc); out.push(s * h); s *= 1 - h; }
    return out;
  }
  const CC = {};
  const prdC = p => { const k = p.toFixed(3); if (CC[k] == null) CC[k] = PR3.prdC(+k); return CC[k]; };
  /** 几何分布的数组（下标 1..K） */
  const geomArr = (p, K) => { const a = [0]; for (let k = 1; k <= K; k++) a.push(PR3.geom(p, k)); return a; };
  /** 截掉前 m 个之后，剩余等待的条件分布：out[j] = P(T = m + j | T > m) */
  function condArr(d, m) {
    let tail = 0; for (let k = m + 1; k < d.length; k++) tail += d[k];
    const out = [0]; for (let k = m + 1; k < d.length; k++) out.push(tail > 0 ? d[k] / tail : 0);
    return out;
  }
  const meanArr = d => { let s = 0, w = 0; d.forEach((v, k) => { s += k * v; w += v; }); return w > 0 ? s / w : 0; };

  /* ---------- 2022 年世界杯的点球（PR3.WC2022，来源：维基百科 2022 FIFA World Cup 淘汰赛与决赛页面） ---------- */
  const PEN = (() => {
    let made = 0, taken = 0, n = 0, sd = 0;
    PR3.WC2022.forEach(m => { if (m.pens) { made += m.pens[0] + m.pens[2]; taken += m.pens[1] + m.pens[3]; n++; if (m.pens[1] > 5 || m.pens[3] > 5) sd++; } });
    return { made, taken, n, sd, p: made / taken };
  })();
  /** 2022 年 128 个队·场的 90 分钟进球：0、1、2、3、4、≥5 各几次 */
  const GOALS = (() => { const h = [0, 0, 0, 0, 0, 0]; PR3.teamGoals().forEach(g => { h[Math.min(5, g)]++; }); return h; })();

  /* ---------- 公式卡 ---------- */
  Book.card({ id: 'd2-geom', chapter: 'geometric', name: '几何分布', formula: 'P(T=k)=(1-p)^{k-1}p,\\quad P(T>n)=(1-p)^n', desc: '每次成功的概率是 $p$、次与次独立，第一次成功落在第 $T$ 次。前 $k-1$ 次失败、第 $k$ 次成功，独立让概率相乘。平均要等 $1/p$ 次。' });
  Book.card({ id: 'd2-memory', chapter: 'geometric', name: '无记忆性', formula: 'P(T>m+n\\mid T>m)=P(T>n)', desc: '已经等了 $m$ 次，还要再等的次数和从头开始一样分布；下一次成功的条件概率始终是 $p$。取正整数值的分布里，只有几何分布无记忆。' });
  Book.card({ id: 'd2-negbin', chapter: 'geometric', name: '负二项分布', formula: 'P(T_r=k)=\\binom{k-1}{r-1}p^r(1-p)^{k-r},\\quad k\\ge r', desc: '第 $r$ 次成功落在第 $k$ 次：前 $k-1$ 次里恰有 $r-1$ 次成功，第 $k$ 次成功。$T_r$ 是 $r$ 段独立的几何等待之和，平均 $r/p$。又叫帕斯卡分布。' });
  Book.card({ id: 'd2-sudden', chapter: 'geometric', name: '突然死亡', formula: 'q=p_1(1-p_2)+(1-p_1)p_2,\\quad P(R=k)=(1-q)^{k-1}q', desc: '点球大战五轮打平后，每轮两队各罚一球，"一进一失"才分出胜负。分出胜负的轮次 $R$ 是参数 $q$ 的几何分布；两队一样准时 $q=2p(1-p)$，罚得越准，突然死亡拖得越长。' });

  if (!document.getElementById('css-d2-geometric')) {
    document.head.appendChild(el('style', { id: 'css-d2-geometric', text: [
      '.geometric-q .num-input { margin: .2em 0 .4em; }',
    ].join('\n') }));
  }

  Book.chapter({
    id: "geometric",
    title: "等到第一次",
    subtitle: "几何分布与负二项",
    blurb: "第一次成功之前要等多久——以及\"已经等了很久\"为什么不算数。",
    question: "游戏里写着\"25% 暴击\"。**为什么有的游戏里，暴击很少连着出、也很少连着不出？**",
    outro: "几何分布是\"等到第一次\"，而且没有记忆。下一章，我们看成功的机会很小、次数很多时，会长出什么分布。",
    scenes: [
      /* ================= 1 叙事：25% 的暴击为什么很少连着出 ================= */
      {
        id: 'prd', kind: 'story', title: '25% 的暴击为什么很少连着出',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '不少多人对战游戏里，装备说明写着："攻击时有 25% 的概率造成暴击。"',
            '如果每一下都独立地掷一次 25% 的骰子，运气差时会连着好多下不出，运气好时又会扎堆地出。玩家对这两种情形都很敏感。',
          ]);
          const NA = 100;
          let p0 = 0.25, seed = 2013, seqI = null, seqP = null, unlocked = false;
          function sim() {
            const r1 = PR.rng(seed), r2 = PR.rng(seed + 7), f = PR3.prd(r2, prdC(p0));
            seqI = []; seqP = [];
            for (let i = 0; i < 2 * NA; i++) { seqI.push(r1() < p0); seqP.push(f()); }
          }
          sim();
          const longest = s => { let best = 0, cur = 0; s.forEach(x => { cur = x ? 0 : cur + 1; best = Math.max(best, cur); }); return best; };
          const F = W.figure(fig, { title: '200 下攻击（模拟）', legend: [['accent', '暴击'], ['gold', '连续 8 下以上不暴击']] });
          const p = new Plot(F.body, {
            xmin: -17, xmax: 101, ymin: -0.2, ymax: 6.4, height: 200, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (!unlocked) { p.label('先锁定你的猜测', 42, 3.1, { align: 'center', size: 13, color: c.muted }); return; }
              const row = (s, y0, name, col) => {
                p.label(name, -1.5, y0 + 0.2, { align: 'right', size: 12, color: col });
                // 连续 8 下以上不暴击：金色下划线
                let run = 0;
                for (let i = 0; i <= s.length; i++) {
                  if (i < s.length && !s[i]) { run++; continue; }
                  if (run >= 8) {
                    for (let j = i - run; j < i; j++) { const x = j % NA, y = y0 - Math.floor(j / NA) * 1.25; p.rect(x + 0.05, y - 0.42, 0.9, 0.14, { fill: Theme.a(c.gold, 0.9), stroke: false }); }
                  }
                  run = 0;
                }
                s.forEach((v, i) => {
                  const x = i % NA, y = y0 - Math.floor(i / NA) * 1.25;
                  p.rect(x + 0.1, y - 0.2, 0.8, 0.85, { fill: v ? c.accent : Theme.a(col, 0.22), stroke: false });
                });
              };
              row(seqI, 5.2, '独立', c.blue);
              row(seqP, 2.0, 'PRD', c.green);
            },
          });
          F.setCaption('每一格是一下攻击，每一组两行共 200 下。上面每一下独立地掷 $p$；下面用 PRD。');
          const F2 = W.figure(fig, { title: '两次暴击之间隔几下', legend: [['blue', '独立：几何分布'], ['green', 'PRD']] });
          const p2 = new Plot(F2.body, {
            xmin: 0.3, xmax: 16.7, ymin: -0.01, ymax: 0.3, height: 150, xstep: 1, ystep: 0.1, xlabel: 'k', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), g = prdGap(prdC(p0));
              let mx = 0;
              for (let k = 1; k <= 16; k++) {
                const a = PR3.geom(p0, k), b = g[k] || 0; mx = Math.max(mx, a, b);
                p.rect(k - 0.38, 0, 0.36, a, { fill: Theme.a(c.blue, 0.3), color: c.blue, width: 1.4, glow: false });
                p.rect(k + 0.02, 0, 0.36, b, { fill: Theme.a(c.green, 0.3), color: c.green, width: 1.4, glow: false });
              }
              view(p, 0.3, 16.7, -mx * 0.04, mx * 1.12);
            },
          });
          F2.setCaption('横轴：距上次暴击第 $k$ 下再暴击。PRD 的间隔挤在平均值附近，独立的尾巴拖得长。');
          const sP = W.slider({ label: '名义暴击率', min: 0.05, max: 0.6, step: 0.01, value: p0, fmt: v => pct(v, 0), color: 'accent', onInput: v => { p0 = v; sim(); upd(); } });
          const again = W.btn('再打 200 下', () => { seed = PR.seed(); sim(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          const ro = W.readouts(fig);
          const rC = W.readout('PRD 的 $C$（由定义解出）', { parent: ro, color: 'green' });
          const r8 = W.readout('暴击后连续 8 下不出：独立 · PRD', { parent: ro, color: 'accent' });
          const rL = W.readout('这 200 下里最长的不暴击', { parent: ro, color: 'gold' });
          function upd() {
            const Cc = prdC(p0); let q = 1; for (let n = 1; n <= 8; n++) q *= 1 - Math.min(1, n * Cc);
            rC.set(pct(Cc, 2));
            r8.set(pct(tailP(p0, 8), 1) + ' · ' + pct(q, 2));
            rL.set(unlocked ? '独立 ' + longest(seqI) + ' 下 · PRD ' + longest(seqP) + ' 下' : '—');
            p.request(); p2.request();
          }
          function unlock() { if (unlocked) return; unlocked = true; F.controls.append(sP, again); upd(); }
          const C25 = prdC(0.25); let q8 = 1; for (let n = 1; n <= 8; n++) q8 *= 1 - n * C25;
          guessThen(text, ctx, {
            id: 'v3.geometric.prd', label: '设每一下**独立**地有 25% 的概率暴击。刚暴击过之后，接下来**连续 8 下都不暴击**的概率是多少？',
            min: 0, max: 0.4, step: 0.005, value: 0.04, fmt: v => pct(v, 1), truth: tailP(0.25, 8),
          }, (v) => {
            unlock();
            return [
              W.callout(null, { kind: 'key', title: '算一算', text: '每一下不暴击的概率是 0.75，8 下互不相干，连乘：$0.75^8\\approx' + PR.pctTex(tailP(0.25, 8), 1) + '$。' + (Math.abs(v - tailP(0.25, 8)) < 0.025 ? '你猜得很准。' : '你猜的是 ' + pct(v, 1) + '。') + '每十次暴击之后，大约就有一次要"哑火"8 下以上。' }),
              P_('不少游戏不这样掷骰子。《Dota 2》等游戏用一种**伪随机分布**（pseudo-random distribution，PRD）：上次暴击之后的第 $n$ 下，暴击的概率是 $nC$；一旦暴击，$n$ 归零重来。'),
              P_('$C$ 要取得让长期的暴击率仍是 25%。把这个条件写成方程、数值解出：$C\\approx' + f2(C25 * 100) + '\\%$（玩家社区整理的常数表也是这个值）。'),
              P_('PRD 下，暴击之后连续 8 下都不出的概率是 $\\prod_{n=1}^{8}(1-nC)\\approx' + PR.pctTex(q8, 2) + '$，只有独立时的约 ' + U.fmt(tailP(0.25, 8) / q8, 0) + ' 分之一。右图比一比两种序列，也拖一拖名义暴击率。'),
              P_('平均一样，**间隔**却不一样。这一章研究的就是间隔：第一次成功之前，要等多久？'),
              W.callout(null, { kind: 'note', title: '示意', text: '各游戏的实际机制以其实现为准；这里只用公开描述的 PRD 定义做模型，数字都是由定义实时算出的。' }),
            ];
          });
          upd();
        },
      },

      /* ================= 2 讲解：等到第一次 ================= */
      {
        id: 'geom', kind: 'lesson', title: '等到第一次',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '暴击、抽卡、射门、投简历，问的是同一件事：一次次独立地试，第一次成功落在第几次？这个"等待"需要自己的分布。' });
          U.paras(text, [
            '设每次试验成功的概率是 $p$，次与次独立。记 $T$ 为**第一次成功**是第几次。$T=k$ 意味着前 $k-1$ 次都失败、第 $k$ 次成功；独立让这些概率相乘：',
          ]);
          W.keybox(text, {
            title: '几何分布', tex: 'P(T=k)=(1-p)^{k-1}\\,p,\\qquad k=1,2,3,\\dots',
            note: '每多等一次，概率乘上 $1-p$：柱子按同一个比例一级级矮下去，是一个等比（几何）数列，"几何分布"由此得名。',
          });
          U.paras(text, [
            '"等了 $n$ 次还没成功"就是前 $n$ 次全失败：$$P(T>n)=(1-p)^n.$$这个尾概率最常用：$p=25\\%$ 时 $P(T>8)=0.75^8\\approx10\\%$，正是开场那道题。',
            '平均要等多久？长期来看，每 $1/p$ 次里大约有一次成功，所以 $T$ 的平均是 $1/p$（严格的证明在卷四）。右图模拟一下：{s|金色}的频率一点点填进{p|蓝色}的轮廓。',
          ]);
          W.quiz(text, {
            q: '掷一颗骰子直到出 6。**第 3 次**才第一次出 6 的概率是？',
            options: ['$\\tfrac{25}{216}$', '$\\tfrac16$', '$\\tfrac1{216}$', '$\\tfrac12$'], answer: 0, cols: 2,
            explain: '前两次不是 6、第三次是 6：$\\tfrac56\\cdot\\tfrac56\\cdot\\tfrac16=\\tfrac{25}{216}\\approx11.6\\%$。',
            onResult: () => ctx.award('d2-geom'),
          });

          let pr = 0.25, n = 8, seed = 1, r = PR.rng(seed);
          const t = tally(), job = {};
          const K = () => U.clamp(Math.ceil(Math.log(0.004) / Math.log(1 - pr)), 8, 40);
          const F = W.figure(fig, { title: '第一次成功在第 $k$ 次', legend: [['blue', '$P(T=k)$'], ['gold', '模拟频率'], ['accent', '$T>n$'], ['violet', '平均 $1/p$']] });
          const p = new Plot(F.body, {
            xmin: 0.3, xmax: 20.7, ymin: -0.01, ymax: 0.3, height: 280, xlabel: 'k', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), k = K(), xs = U.range(k).map(i => i + 1);
              PR.bars(p, { xs, theory: xs.map(j => PR3.geom(pr, j)), sample: t.n ? xs.map(j => t.freq(j)) : null, highlight: i => xs[i] > n });
              if (1 / pr < k + 0.5) { p.vline(1 / pr, { color: c.violet, dash: [6, 4], width: 1.6 }); p.label('1/p', 1 / pr, pr * 1.02, { dx: 4, size: 11, color: c.violet }); }
            },
          });
          F.setCaption('朱框是 $T>n$ 的部分，它们的面积之和就是 $(1-p)^n$。');
          const sp = W.slider({ label: '$p$', min: 0.05, max: 0.9, step: 0.01, value: pr, fmt: v => pct(v, 0), onInput: v => { pr = v; reset(); } });
          const sn = W.slider({ label: '$n$', min: 0, max: 30, step: 1, value: n, decimals: 0, color: 'accent', onInput: v => { n = Math.round(v); upd(); } });
          function reset() { if (job.h) { job.h.cancel(); job.h = null; } t.reset(); seed = PR.seed(); r = PR.rng(seed); upd(); }
          const sim = PR.simPanel(null, { verb: '等', onStep: m => runN(job, m, () => t.add(PR3.sampleGeom(r, pr)), upd), onReset: reset });
          F.controls.append(sp, sn, sim.el);
          const ro = W.readouts(fig);
          const rN = W.readout('模拟次数', { parent: ro, color: 'gold' });
          const rM = W.readout('平均：模拟 · $1/p$', { parent: ro, color: 'violet' });
          const rT = W.readout('$P(T>n)$：理论 · 频率', { parent: ro, color: 'accent', big: true });
          function upd() {
            const k = K(); let over = 0; t.c.forEach((v, key) => { if (key > n) over += v; });
            view(p, 0.3, k + 0.7, -pr * 0.04, pr * 1.15);
            rN.set(PR.big(t.n));
            rM.set((t.n ? f2(t.sum / t.n) : '—') + ' · ' + f2(1 / pr));
            rT.set(pct(tailP(pr, n), 1) + ' · ' + (t.n ? pct(over / t.n, 1) : '—'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：无记忆性 ================= */
      {
        id: 'memory', kind: 'lesson', title: '无记忆',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '抽了 80 抽还没出，很多人觉得"快了"。已经等过的部分，会不会改变还要等多久？' });
          U.paras(text, [
            '已经失败了 $m$ 次（$T>m$），再等 $n$ 次以上的条件概率是$$P(T>m+n\\mid T>m)=\\frac{(1-p)^{m+n}}{(1-p)^m}=(1-p)^n.$$',
          ]);
          W.keybox(text, {
            title: '无记忆性', tex: 'P(T>m+n\\mid \\cB{T>m})=P(T>n)',
            note: '已经等过 $m$ 次，剩下的等待 $T-m$ 和从头开始的 $T$ 分布完全相同。每一次试验都"不记得"之前失败过多少次。',
          });
          U.paras(text, [
            '换一种说法：等了 $m$ 次还没成功，**下一次**成功的条件概率仍是 $p$，不增也不减。"快了"的感觉，是把独立的试验想成了有记性的过程——这就是赌徒谬误（回看卷一第六章的蒙特卡洛赌场）。',
            '{b|PRD} 恰恰是**有记忆**的：上次暴击之后等得越久，下一下暴击的概率越高（$nC$）。右图切换两种机制，拖动"已经等了 $m$ 下"。',
          ]);
          W.quiz(text, {
            q: '公平的硬币已经连续 5 次反面。下一次是正面的概率？',
            options: ['$\\tfrac12$', '大于 $\\tfrac12$', '小于 $\\tfrac12$', '$\\tfrac1{64}$'], answer: 0, cols: 2,
            explain: '硬币不记得。罕见的是"连续 6 次反面"本身（$\\tfrac1{64}$），不是第 6 次。',
            onResult: () => ctx.award('d2-memory'),
          });

          let mode = 'ind', m = 3, pr = 0.25;
          const dist = () => (mode === 'ind' ? geomArr(pr, 400) : prdGap(prdC(pr)));
          const KS = 14;
          const F = W.figure(fig, { title: '已经等了 $m$ 下，还要等几下', legend: [['blue', '从头开始'], ['gold', '已等 $m$ 下之后']] });
          const p = new Plot(F.body, {
            xmin: 0.3, xmax: KS + 0.7, ymin: -0.01, ymax: 0.5, height: 230, xstep: 1, xlabel: 'j', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const d = dist(), cd = condArr(d, m), xs = U.range(KS).map(i => i + 1);
              let mx = 0; xs.forEach(j => { mx = Math.max(mx, d[j] || 0, cd[j] || 0); });
              view(p, 0.3, KS + 0.7, -mx * 0.04, mx * 1.12);
              PR.bars(p, { xs, theory: xs.map(j => d[j] || 0), sample: xs.map(j => cd[j] || 0) });
            },
          });
          F.setCaption('蓝色轮廓：$P(T=j)$。金色：$P(T-m=j\\mid T>m)$，即已经等了 $m$ 下之后、还要再等 $j$ 下。');
          const F2 = W.figure(fig, { title: '"下一下就成功"的条件概率', legend: [['blue', '独立'], ['green', 'PRD']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.5, xmax: KS + 0.5, ymin: -0.04, ymax: 1.08, height: 130, xstep: 2, ystep: 0.5, xlabel: 'm', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), Cc = prdC(pr), a = [], b = [];
              for (let k = 0; k <= KS; k++) { a.push([k, pr]); b.push([k, Math.min(1, (k + 1) * Cc)]); }
              p.path(a, { color: c.blue, width: mode === 'ind' ? 2.4 : 1.4 });
              p.path(b, { color: c.green, width: mode === 'prd' ? 2.4 : 1.4 });
              p.dot(m, mode === 'ind' ? pr : Math.min(1, (m + 1) * Cc), { r: 5, color: c.gold });
            },
          });
          F2.setCaption('横轴：已经连续失败了 $m$ 下。独立时是一条水平线。');
          const sMode = W.seg([{ label: '独立', value: 'ind' }, { label: 'PRD', value: 'prd' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const sm = W.slider({ label: '已经等了 $m$ 下', min: 0, max: 10, step: 1, value: m, decimals: 0, color: 'gold', onInput: v => { m = Math.round(v); upd(); } });
          const sp = W.slider({ label: '名义 $p$', min: 0.1, max: 0.5, step: 0.01, value: pr, fmt: v => pct(v, 0), onInput: v => { pr = v; upd(); } });
          F.controls.append(sMode, sm, sp);
          const ro = W.readouts(fig);
          const rH = W.readout('下一下成功的概率', { parent: ro, color: mode === 'ind' ? 'blue' : 'green' });
          const rE = W.readout('平均还要等：从头 · 已等 $m$ 下', { parent: ro, color: 'gold', big: true });
          function upd() {
            const d = dist(), cd = condArr(d, m);
            rH.set(pct(mode === 'ind' ? pr : Math.min(1, (m + 1) * prdC(pr)), 1));
            rE.set(f2(meanArr(d)) + ' · ' + f2(meanArr(cd)) + ' 下');
            p.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：第 r 次成功 ================= */
      {
        id: 'negbin', kind: 'lesson', title: '第 r 次成功',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '有时要等的不是第一次，而是第 $r$ 次：攒够 3 次暴击、收到 5 个面试。第 $r$ 次成功落在第几次，需要另一个分布。' });
          U.paras(text, [
            '记 $T_r$ 为第 $r$ 次成功是第几次。$T_r=k$ 意味着：前 $k-1$ 次里恰有 $r-1$ 次成功（第一章的二项分布数排法），第 $k$ 次成功。',
          ]);
          W.keybox(text, {
            title: '负二项分布', tex: 'P(T_r=k)=\\binom{k-1}{r-1}p^{r}(1-p)^{k-r},\\qquad k=r,r+1,\\dots',
            note: '$r=1$ 就是几何分布。它又叫**帕斯卡分布**。',
          });
          U.paras(text, [
            '另一种看法更直观：等到第 1 次成功，再从头等第 2 次……由无记忆性，每一段等待都是独立的几何分布。所以 $T_r$ 是 $r$ 段几何等待首尾相接，平均 $r/p$。右下图画出一次模拟的 $r$ 段。',
          ]);
          W.quiz(text, {
            q: '每次投篮命中率 $0.5$。投进第 3 个球**恰好**在第 5 投的概率？',
            options: ['$\\tfrac{3}{16}$', '$\\tfrac{5}{16}$', '$\\tfrac{1}{32}$', '$\\tfrac{3}{32}$'], answer: 0, cols: 2,
            explain: '前 4 投恰进 2 个：$\\binom42=6$ 种排法；再第 5 投命中：$6\\times0.5^5=\\tfrac{6}{32}=\\tfrac{3}{16}$。',
            onResult: () => ctx.award('d2-negbin'),
          });
          W.callout(text, { kind: 'note', title: '第三章还会见到它', text: '把 $r$ 放宽成任意正数，负二项分布能描述"比泊松更散"的计数。2022 年世界杯每队每场的进球，就可以用 $r\\approx3.6$ 的负二项去拟合。' });

          let r = 3, pr = 0.3, seed = 3, rg = PR.rng(seed), last = null;
          const t = tally(), job = {};
          const pmf = k => (k < r ? 0 : PR3.negbin(r, pr, k - r));
          const kmax = () => Math.min(80, Math.ceil(r / pr + 4 * Math.sqrt(r * (1 - pr)) / pr) + 2);
          const F = W.figure(fig, { title: '第 $r$ 次成功在第 $k$ 次', legend: [['blue', '负二项'], ['gold', '模拟'], ['violet', '平均 $r/p$']] });
          const p = new Plot(F.body, {
            xmin: 0.3, xmax: 30, ymin: -0.01, ymax: 0.3, height: 230, xlabel: 'k', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), K = kmax(), xs = U.range(K).map(i => i + 1);
              let mx = 0; xs.forEach(k => { mx = Math.max(mx, pmf(k), t.freq(k)); });
              view(p, 0.3, K + 0.7, -mx * 0.04, mx * 1.15);
              PR.bars(p, { xs, theory: xs.map(pmf), sample: t.n ? xs.map(k => t.freq(k)) : null, w: K > 40 ? 0.8 : 0.7 });
              p.vline(r / pr, { color: c.violet, dash: [6, 4], width: 1.6 });
            },
          });
          const F2 = W.figure(fig, { title: '最近一次模拟：$r$ 段等待' });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 30, ymin: -0.6, ymax: 1.4, height: 90, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (!last) { p.label('按"等"模拟一次', 15, 0.4, { align: 'center', size: 12, color: c.muted }); return; }
              const tot = last.reduce((a, b) => a + b, 0), W0 = Math.max(tot, 10);
              view(p, -0.02 * W0, W0 * 1.02, -0.6, 1.4);
              let x = 0;
              last.forEach((g, i) => {
                p.rect(x + 0.06, 0, g - 0.12, 0.8, { fill: Theme.a(i % 2 ? c.blue : c.violet, 0.5), color: i % 2 ? c.blue : c.violet, width: 1, glow: false });
                x += g;
                p.dot(x - 0.5, 0.4, { r: 4, color: c.accent, ring: 0 });
                if (g * p.W / W0 > 22) p.label(String(g), x - g / 2 - 0.3, 0.4, { align: 'center', size: 11, mono: true, color: c.ink });
              });
              p.label('共 ' + tot + ' 次', W0, -0.35, { align: 'right', size: 11, color: c.gold });
            },
          });
          F2.setCaption('每一段是一次几何等待，朱点是那一次的成功。');
          const one = () => { const segs = []; for (let i = 0; i < r; i++) segs.push(PR3.sampleGeom(rg, pr)); last = segs; t.add(segs.reduce((a, b) => a + b, 0)); };
          function reset() { if (job.h) { job.h.cancel(); job.h = null; } t.reset(); last = null; seed = PR.seed(); rg = PR.rng(seed); upd(); }
          const sr = W.slider({ label: '$r$', min: 1, max: 10, step: 1, value: r, decimals: 0, onInput: v => { r = Math.round(v); reset(); } });
          const sp = W.slider({ label: '$p$', min: 0.1, max: 0.9, step: 0.01, value: pr, fmt: v => pct(v, 0), onInput: v => { pr = v; reset(); } });
          const sim = PR.simPanel(null, { verb: '等', onStep: m => runN(job, m, one, upd), onReset: reset });
          F.controls.append(sr, sp, sim.el);
          const ro = W.readouts(fig);
          const rN = W.readout('模拟次数', { parent: ro, color: 'gold' });
          const rM = W.readout('平均：模拟 · $r/p$', { parent: ro, color: 'violet', big: true });
          function upd() {
            rN.set(PR.big(t.n)); rM.set((t.n ? f2(t.sum / t.n) : '—') + ' · ' + f2(r / pr));
            p.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 6 讲解：突然死亡（终极问题） ================= */
      {
        id: 'sudden', kind: 'lesson', title: '突然死亡',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const D = PR3.shootoutDetail(PEN.p, PEN.p), q0 = 2 * PEN.p * (1 - PEN.p);
          W.why(text, { text: '点球大战五轮打平后进入"突然死亡"：一轮一轮地踢，直到某一轮一进一失。要踢几轮，是一个"等到第一次"的问题。' });
          U.paras(text, [
            '每一轮两队各罚一球。设第一队罚进的概率是 $\\cA{p_1}$，第二队是 $\\cB{p_2}$，罚与罚独立。这一轮分出胜负，当且仅当恰好一队罚进：',
          ]);
          W.keybox(text, {
            title: '突然死亡', tex: 'q=\\cA{p_1}(1-\\cB{p_2})+(1-\\cA{p_1})\\cB{p_2},\\qquad P(R=k)=(1-q)^{k-1}q',
            note: '轮与轮独立、每轮分出胜负的概率都是 $q$，所以分出胜负的轮次 $R$ 是几何分布，平均 $1/q$ 轮。两队一样准时 $q=2p(1-p)$。',
          });
          U.paras(text, [
            '2022 年卡塔尔世界杯 ' + PEN.n + ' 场点球大战共罚 ' + PEN.taken + ' 球、进 ' + PEN.made + ' 球，命中率 ' + pct(PEN.p, 1) + '（数据：维基百科 2022 FIFA World Cup 淘汰赛与决赛页面）。按这个命中率，$q=2p(1-p)\\approx' + PR.pctTex(q0, 1) + '$：一轮就分出胜负的机会还不到一半。',
            '要走到突然死亡，先得五轮打平：两队都按这个命中率，概率约 ' + pct(D.levelAfter5, 1) + '（第一章的二项分布）。那 ' + PEN.n + ' 场里，' + (PEN.sd === 0 ? '没有一场' : '有 ' + PEN.sd + ' 场') + '踢进了突然死亡；' + PEN.n + ' 场都没踢进去的概率约 ' + pct(Math.pow(1 - D.levelAfter5, PEN.n), 0) + '，不算稀奇。',
            '一个反直觉的地方：$2p(1-p)$ 在 $p=\\tfrac12$ 时最大。罚得越准，越难"一进一失"，突然死亡反而拖得越长（右下图）。',
          ]);
          W.quiz(text, {
            q: '两队每脚都有 75% 罚进。突然死亡**第一轮**就分出胜负的概率？',
            options: ['$37.5\\%$', '$75\\%$', '$56.25\\%$', '$25\\%$'], answer: 0, cols: 2,
            explain: '一进一失：$0.75\\times0.25+0.25\\times0.75=0.375$。',
            onResult: () => ctx.award('d2-sudden'),
          });

          let p1 = PEN.p, p2v = PEN.p, seed = 1218, r = PR.rng(seed), winA = 0;
          const t = tally(), job = {};
          const qOf = () => p1 * (1 - p2v) + (1 - p1) * p2v;
          const KR = 10;
          const F = W.figure(fig, { title: '突然死亡第几轮分出胜负', legend: [['blue', '几何分布'], ['gold', '模拟'], ['violet', '平均 $1/q$']] });
          const p = new Plot(F.body, {
            xmin: 0.3, xmax: KR + 0.7, ymin: -0.02, ymax: 0.6, height: 220, xstep: 1, ystep: 0.1, xlabel: '轮', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), q = qOf(), xs = U.range(KR).map(i => i + 1);
              view(p, 0.3, KR + 0.7, -q * 0.04, Math.max(q, t.freq(1)) * 1.15);
              PR.bars(p, { xs, theory: xs.map(k => PR3.geom(q, k)), sample: t.n ? xs.map(k => t.freq(k)) : null });
              if (1 / q < KR) p.vline(1 / q, { color: c.violet, dash: [6, 4], width: 1.6 });
            },
          });
          const F2 = W.figure(fig, { title: '一轮分出胜负的概率 $2p(1-p)$', legend: [['blue', '两队一样准'], ['accent', '当前']] });
          const pq = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: -0.03, ymax: 0.58, height: 120, xstep: 0.25, ystep: 0.25, xlabel: 'p', ylabel: '', xfmt: x => pct(x, 0), yfmt: y => pct(y, 0),
            draw(p) {
              const c = C();
              p.fn(x => 2 * x * (1 - x), { color: c.blue, width: 2 });
              p.dot((p1 + p2v) / 2, qOf(), { r: 5, color: c.accent });
              p.vline(PEN.p, { color: Theme.a(c.gold, 0.6) });
              p.label('2022', PEN.p, 0.52, { dx: 4, size: 10.5, color: c.gold });
            },
          });
          F2.setCaption('横轴取两队命中率的平均。金线是 2022 年的 ' + pct(PEN.p, 1) + '。');
          function reset() { if (job.h) { job.h.cancel(); job.h = null; } t.reset(); winA = 0; seed = PR.seed(); r = PR.rng(seed); upd(); }
          const one = () => { let k = 0, a, b; do { k++; a = r() < p1; b = r() < p2v; } while (a === b && k < 2000); if (a && !b) winA++; t.add(k); };
          const s1 = W.slider({ label: '第一队 $p_1$', min: 0.3, max: 0.95, step: 0.01, value: p1, fmt: v => pct(v, 0), color: 'accent', onInput: v => { p1 = v; reset(); } });
          const s2 = W.slider({ label: '第二队 $p_2$', min: 0.3, max: 0.95, step: 0.01, value: p2v, fmt: v => pct(v, 0), color: 'green', onInput: v => { p2v = v; reset(); } });
          const sim = PR.simPanel(null, { verb: '踢', onStep: m => runN(job, m, one, upd), onReset: reset });
          F.controls.append(s1, s2, sim.el);
          const ro = W.readouts(fig);
          const rq = W.readout('$q$', { parent: ro, color: 'blue' });
          const rm = W.readout('平均轮数：理论 · 模拟', { parent: ro, color: 'violet', big: true });
          const r3 = W.readout('超过 3 轮', { parent: ro });
          const rw = W.readout('第一队赢下突然死亡', { parent: ro, color: 'accent' });
          function upd() {
            const q = qOf();
            rq.set(pct(q, 1));
            rm.set(f2(1 / q) + ' · ' + (t.n ? f2(t.sum / t.n) : '—'));
            r3.set(pct(tailP(q, 3), 1));
            rw.set(pct(p1 * (1 - p2v) / q, 1) + (t.n ? '<small class="muted"> 模拟 ' + pct(winA / t.n, 1) + '</small>' : ''));
            p.request(); pq.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 游戏：抽卡 ================= */
      {
        id: 'gacha', kind: 'world', tag: '游戏', title: '抽卡',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const q = 0.006, med = Math.ceil(Math.log(0.5) / Math.log(1 - q));
          U.paras(text, [
            '抽卡游戏里，某个稀有角色每一抽出现的概率是 0.6%（示意），抽与抽独立。卷二第四章算过：只要一直抽，迟早出货。这一章问：要等多久？',
            '等待的抽数是 $p=0.6\\%$ 的几何分布：平均 $1/p\\approx' + f1(1 / q) + '$ 抽；可一半的人在第 ' + med + ' 抽之前就出货了——尾巴很长，把平均拉高了。',
            '连续 89 抽都不出：$0.994^{89}\\approx' + PR.pctTex(tailP(q, 89), 1) + '$，超过一半。',
            '无记忆性在这里很扎心：已经抽了 80 抽没出，接下来 10 抽之内出货的概率仍是 $1-0.994^{10}\\approx' + PR.pctTex(1 - tailP(q, 10), 1) + '$，和刚开始一样。',
          ]);
          W.callout(text, { kind: 'key', title: '所以才有保底', text: '若规定第 90 抽必出（示意），等待就有了记忆：抽得越多，离保底越近。按上面的数，' + pct(tailP(q, 89), 1) + ' 的人要靠保底出货。保底让平均少了多少，卷四再算。' });
          let n = 89, pity = false;
          const surv = k => (pity && k >= 90 ? 0 : tailP(q, k));
          const F = W.figure(fig, { title: '前 $n$ 抽都没出货的比例', legend: [['blue', '$0.994^n$'], ['green', '第 90 抽保底（示意）'], ['violet', '平均 $1/p$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 500, ymin: -0.03, ymax: 1.05, height: 260, xstep: 100, ystep: 0.25, xlabel: 'n', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), a = [], b = [];
              for (let k = 0; k <= 500; k += 1) a.push([k, tailP(q, k)]);
              p.path(a, { color: c.blue, width: pity ? 1.4 : 2.4 });
              if (pity) { for (let k = 0; k <= 500; k++) b.push([k, surv(k)]); p.path(b, { color: c.green, width: 2.4 }); }
              p.vline(1 / q, { color: c.violet, dash: [6, 4], width: 1.4 });
              p.vline(n, { color: Theme.a(c.accent, 0.7) });
              p.dot(n, surv(n), { r: 5, color: c.accent });
            },
          });
          const sn = W.slider({ label: '抽数 $n$', min: 0, max: 500, step: 1, value: n, decimals: 0, color: 'accent', onInput: v => { n = Math.round(v); upd(); } });
          const sg = W.seg([{ label: '无保底', value: false }, { label: '第 90 抽保底（示意）', value: true }], { value: pity, onChange: v => { pity = v; upd(); } });
          F.controls.append(sg, sn);
          const ro = W.readouts(fig);
          const rS = W.readout('前 $n$ 抽都不出', { parent: ro, color: 'accent', big: true });
          const rM = W.readout('一半人在此前出货', { parent: ro });
          const r10 = W.readout('已抽 80 抽不出，再 10 抽内出', { parent: ro, color: 'green' });
          function upd() {
            rS.set(pct(surv(n), 1));
            rM.set((pity ? Math.min(med, 90) : med) + ' 抽');
            r10.set(pct(pity ? 1 : 1 - tailP(q, 10), 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 悖论：生到男孩为止 ================= */
      {
        id: 'boys', kind: 'paradox', title: '生到男孩为止',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '设想一个社会：每个家庭都一直生，直到生出第一个男孩就不再生（设每一胎男女各一半，胎与胎独立；只是一个思想实验）。',
            '于是每家恰有一个男孩，女孩却有的家多、有的家没有。看上去，这种做法会让女孩"多出来"，又好像会让男孩"多出来"。',
          ]);
          let seed = 1, r = PR.rng(seed), fams = [], boys = 0, girls = 0, unlocked = false;
          const t = tally(), job = {};
          const SHOW = 24;
          const one = () => { const k = PR3.sampleGeom(r, 0.5); t.add(k); boys++; girls += k - 1; fams.push(k); if (fams.length > SHOW) fams.shift(); };
          const F = W.figure(fig, { title: '一个个家庭（模拟）', legend: [['blue', '男孩'], ['accent', '女孩']] });
          const p = new Plot(F.body, {
            xmin: -0.5, xmax: 13, ymin: -0.5, ymax: SHOW + 0.2, height: 230, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (!unlocked) { p.label('先锁定你的猜测', 6, SHOW / 2, { align: 'center', size: 13, color: c.muted }); return; }
              fams.slice(-SHOW).forEach((k, i) => {
                const y = SHOW - 1 - i;
                for (let j = 0; j < Math.min(k, 12); j++) p.dot(j + 0.5, y + 0.4, { r: 3.6, color: j === k - 1 ? c.blue : c.accent, ring: 0, glow: false });
                if (k > 12) p.label('…+' + (k - 12), 12.2, y + 0.4, { size: 10, color: c.muted });
              });
            },
          });
          F.setCaption('每一行是一个家庭，最后那个蓝点是男孩。');
          const F2 = W.figure(fig, { title: '每家几个孩子', legend: [['blue', '几何分布 $p=\\tfrac12$'], ['gold', '模拟']] });
          const p2 = new Plot(F2.body, {
            xmin: 0.3, xmax: 8.7, ymin: -0.02, ymax: 0.58, height: 120, xstep: 1, ystep: 0.25, xlabel: '孩子数', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) { const xs = U.range(8).map(i => i + 1); PR.bars(p, { xs, theory: xs.map(k => PR3.geom(0.5, k)), sample: t.n && unlocked ? xs.map(k => t.freq(k)) : null }); },
          });
          function reset() { if (job.h) { job.h.cancel(); job.h = null; } t.reset(); fams = []; boys = 0; girls = 0; seed = PR.seed(); r = PR.rng(seed); upd(); }
          const sim = PR.simPanel(null, { steps: [1, 10, 100, 10000], verb: '新增', onStep: m => runN(job, m, one, upd), onReset: reset });
          const ro = W.readouts(fig);
          const rF = W.readout('家庭', { parent: ro });
          const rB = W.readout('男孩 · 女孩', { parent: ro });
          const rR = W.readout('全部孩子里男孩占', { parent: ro, color: 'blue', big: true });
          function upd() {
            rF.set(PR.big(t.n)); rB.set(PR.big(boys) + ' · ' + PR.big(girls));
            rR.set(unlocked && boys + girls ? pct(boys / (boys + girls), 1) : '—');
            p.request(); p2.request();
          }
          guessThen(text, ctx, {
            id: 'v3.geometric.boys', label: '长期来看，这个社会的全部孩子里，**男孩占多少**？',
            min: 0.3, max: 0.8, step: 0.01, value: 0.6, fmt: v => pct(v, 0), truth: 0.5,
          }, (v, restored) => {
            unlocked = true; F.controls.append(sim.el);
            if (!t.n) runN(job, 100, one, upd); else upd();
            return [
              W.callout(null, { kind: 'key', title: '还是一半', text: '每一胎都是独立的 $\\tfrac12$。停不停只决定"还生不生"，不改变任何一胎的性别。' + (Math.abs(v - 0.5) < 0.02 ? '你猜对了。' : '你猜的是 ' + pct(v, 0) + '。') }),
              P_('用本章的话说：每家的孩子数 $T$ 是 $p=\\tfrac12$ 的几何分布，平均 2 个——恰好 1 个男孩，平均 1 个女孩。右边多按几次"×10 000"。'),
              W.callout(null, { kind: 'think', title: '哪里变了', text: '变的是家庭的构成：一半的家庭只有一个男孩，女孩集中在少数大家庭里。若先算"每家男孩占几成"再对家庭取平均，得到 $\\sum_k\\tfrac1k\\big(\\tfrac12\\big)^k=\\ln2\\approx' + PR.pctTex(Math.LN2, 0) + '$。按家庭平均与按人头平均，是两个不同的问题。' }),
            ];
          });
          upd();
        },
      },

      /* ================= 9 趣题：掷到 6 要几次，连续两个 6 呢 ================= */
      {
        id: 'sixes', kind: 'puzzle', title: '连续两个 6',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '掷一颗骰子，平均要掷几次才出第一个 6？几何分布说：$1/p=6$ 次。',
            '那么要**连续两个 6** 呢？很多人会说 $6\\times6=36$ 次。',
          ]);
          W.reveal(text, {
            text: [
              '答案是 **42** 次。设平均要 $E$ 次。先等到一个 6，平均 6 次；再掷一次：$\\tfrac16$ 的机会成功，$\\tfrac56$ 的机会前功尽弃、从头再来：$$E=6+1+\\tfrac56E\\ \\Rightarrow\\ E=42.$$',
            ],
            onReveal: () => more(ctx, text, [
              P_('奇怪的是，"先 6 后 5"只要 **36** 次：等到 6 之后，下一次若不是 5 而又是 6，进度并没有清零——这个 6 正好是新的开头。同样长、同样概率的两个图样，等待却不一样长。'),
              P_('卷二第二章算过"第一次凑成 11"要等多久，用的是同一种"看最后几位"的递推。右图换着三个目标，看模拟能不能对上。'),
            ]),
          });
          const PAT = {
            one: { label: '一个 6', mean: 6, tr: [[[1, 1 / 6], [0, 5 / 6]]] },
            sixsix: { label: '连续两个 6', mean: 42, tr: [[[1, 1 / 6], [0, 5 / 6]], [[2, 1 / 6], [0, 5 / 6]]] },
            sixfive: { label: '先 6 后 5', mean: 36, tr: [[[1, 1 / 6], [0, 5 / 6]], [[2, 1 / 6], [1, 1 / 6], [0, 4 / 6]]] },
          };
          // 精确分布：马尔可夫链逐步推（状态 = 已经凑上的长度），返回 P(T ≤ n)，n = 0..NMAX
          const NMAX = 250;
          const cdf = key => {
            const tr = PAT[key].tr, S = tr.length;
            let v = new Array(S).fill(0); v[0] = 1; let done = 0; const out = [0];
            for (let n = 1; n <= NMAX; n++) {
              const w = new Array(S).fill(0);
              for (let s = 0; s < S; s++) if (v[s]) tr[s].forEach(([to, pr]) => { if (to >= S) done += v[s] * pr; else w[to] += v[s] * pr; });
              v = w; out.push(done);
            }
            return out;
          };
          const CDF = {}; Object.keys(PAT).forEach(k => { CDF[k] = cdf(k); });
          let key = 'sixsix', seed = 42, r = PR.rng(seed), samples = [];
          const job = {};
          const roll = () => 1 + Math.floor(r() * 6);
          const one = () => {
            let n = 0, prev = 0;
            for (;;) {
              const d = roll(); n++;
              if (key === 'one' && d === 6) break;
              if (key === 'sixsix' && prev === 6 && d === 6) break;
              if (key === 'sixfive' && prev === 6 && d === 5) break;
              prev = d;
            }
            samples.push(n);
          };
          const F = W.figure(fig, { title: '$n$ 次之内凑成的比例', legend: [['blue', '精确值'], ['gold', '模拟'], ['violet', '平均']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: NMAX, ymin: -0.03, ymax: 1.05, height: 260, xstep: 50, ystep: 0.25, xlabel: 'n', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), cd = CDF[key];
              p.path(cd.map((v, n) => [n, v]), { color: c.blue, width: 2.2 });
              if (samples.length) {
                const s = samples.slice().sort((a, b) => a - b), pts = [[0, 0]];
                s.forEach((v, i) => { if (v <= NMAX) pts.push([v, i / s.length], [v, (i + 1) / s.length]); });
                pts.push([NMAX, pts[pts.length - 1][1]]);
                p.path(pts, { color: c.gold, width: 1.8 });
              }
              p.vline(PAT[key].mean, { color: c.violet, dash: [6, 4], width: 1.6 });
            },
          });
          const sk = W.seg(Object.keys(PAT).map(k => ({ label: PAT[k].label, value: k })), { value: key, onChange: v => { key = v; reset(); } });
          function reset() { if (job.h) { job.h.cancel(); job.h = null; } samples = []; seed = PR.seed(); r = PR.rng(seed); upd(); }
          const sim = PR.simPanel(null, { verb: '掷到为止', steps: [1, 100, 10000], onStep: m => runN(job, m, one, upd), onReset: reset });
          F.controls.append(sk, sim.el);
          const ro = W.readouts(fig);
          const rN = W.readout('模拟次数', { parent: ro, color: 'gold' });
          const rM = W.readout('平均：模拟 · 理论', { parent: ro, color: 'violet', big: true });
          const rH = W.readout('一半在几次之内', { parent: ro });
          function upd() {
            rN.set(PR.big(samples.length));
            rM.set((samples.length ? f1(samples.reduce((a, b) => a + b, 0) / samples.length) : '—') + ' · ' + PAT[key].mean);
            rH.set(CDF[key].findIndex(v => v >= 0.5) + ' 次');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 应用 · 医学：试管婴儿的累计成功率 ================= */
      {
        id: 'ivf', kind: 'world', tag: '医学', title: '试管婴儿的累计成功率',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '试管婴儿（体外受精，IVF）常常要做不止一个周期。医生和患者都关心：**做 $n$ 个周期，至少一次活产**的概率有多大？',
            '若每个周期的成功率都是 $p$、周期之间独立，答案就是几何分布的 $1-(1-p)^n$：$p=30\\%$（示意）时，3 个周期是 ' + pct(1 - tailP(0.3, 3), 1) + '。',
            '可病人之间并不一样。成功率高的人往往早早成功、离开了统计；一次次失败、继续做下去的，更多是成功率低的人。于是对"还在做"的人，下一个周期的条件成功率一个周期比一个周期**低**——这不再是无记忆的。',
            '右图把人群分成人数相等的两类（示意）：拖动"差异"，平均成功率不变，累计曲线却落到独立模型下面。',
          ]);
          W.callout(text, { kind: 'world', title: '真实的研究', text: '马利齐亚（Malizia）等人 2009 年在《新英格兰医学杂志》上统计了美国一家大型生殖中心的 6164 位患者：做到 6 个周期，累计活产率在 51% 与 72% 之间。' });
          U.paras(text, ['51% 是保守估计：没回来继续治疗的人都算没成功；72% 是乐观估计：她们和继续治疗的人机会相同。差别正在"谁留了下来"。']);
          let pm = 0.3, d = 0.6;
          const grp = () => [pm * (1 + d), pm * (1 - d)];
          const mixCum = n => { const [a, b] = grp(); return 1 - 0.5 * tailP(a, n) - 0.5 * tailP(b, n); };
          const mixHaz = n => { const [a, b] = grp(); const sa = 0.5 * tailP(a, n - 1), sb = 0.5 * tailP(b, n - 1); return (sa * a + sb * b) / (sa + sb); };
          const NC = 8;
          const F = W.figure(fig, { title: '前 $n$ 个周期至少一次活产', legend: [['blue', '独立：$1-(1-p)^n$'], ['green', '两类人群（示意）']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: NC + 0.3, ymin: -0.03, ymax: 1.05, height: 220, xstep: 1, ystep: 0.25, xlabel: '周期', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), a = [], b = [];
              for (let n = 0; n <= NC; n++) { a.push([n, 1 - tailP(pm, n)]); b.push([n, mixCum(n)]); }
              p.path(a, { color: c.blue, width: 2 }); p.path(b, { color: c.green, width: 2.4 });
              a.forEach(q => p.dot(q[0], q[1], { r: 3, color: c.blue, ring: 0 })); b.forEach(q => p.dot(q[0], q[1], { r: 3.5, color: c.green, ring: 0 }));
              p.vline(3, { color: Theme.a(c.gold, 0.6) });
            },
          });
          const F2 = W.figure(fig, { title: '还在做的人：第 $n$ 个周期的条件成功率', legend: [['blue', '独立'], ['green', '两类人群']] });
          const p2 = new Plot(F2.body, {
            xmin: 0.3, xmax: NC + 0.7, ymin: -0.02, ymax: 0.6, height: 120, xstep: 1, ystep: 0.2, xlabel: '周期', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C();
              for (let n = 1; n <= NC; n++) {
                p.rect(n - 0.36, 0, 0.34, pm, { fill: Theme.a(c.blue, 0.3), color: c.blue, width: 1.2, glow: false });
                p.rect(n + 0.02, 0, 0.34, mixHaz(n), { fill: Theme.a(c.green, 0.35), color: c.green, width: 1.2, glow: false });
              }
            },
          });
          const sp = W.slider({ label: '平均每周期成功率', min: 0.1, max: 0.5, step: 0.01, value: pm, fmt: v => pct(v, 0), onInput: v => { pm = v; upd(); } });
          const sd = W.slider({ label: '两类人的差异', min: 0, max: 0.9, step: 0.01, value: d, fmt: v => { const [a, b] = [pm * (1 + v), pm * (1 - v)]; return pct(a, 0) + ' / ' + pct(b, 0); }, color: 'green', onInput: v => { d = v; upd(); } });
          F.controls.append(sp, sd);
          const ro = W.readouts(fig);
          const r3 = W.readout('3 个周期：独立 · 两类人群', { parent: ro, color: 'green', big: true });
          const rh = W.readout('第 3 周期的条件成功率', { parent: ro, color: 'green' });
          function upd() {
            r3.set(pct(1 - tailP(pm, 3), 1) + ' · ' + pct(mixCum(3), 1));
            rh.set(pct(mixHaz(3), 1) + '<small class="muted"> 对 ' + pct(pm, 0) + '</small>');
            sd.value = d;
            p.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 体育：第一个进球之前射了几脚 ================= */
      {
        id: 'shots', kind: 'world', tag: '体育', title: '第一个进球之前射了几脚',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const N = GOALS.reduce((a, b) => a + b, 0), z = GOALS[0] / N;
          U.paras(text, [
            '一支球队一场射门十几次，进球却常常只有一两个，甚至没有。把每一脚射门看成一次试验：每脚进球的概率是 $p$（示意：所有射门一视同仁），脚与脚独立。',
            '那么第一个进球之前射了几脚，服从几何分布；一场射 $s$ 脚都不进的概率是 $(1-p)^s$。',
            '2022 年卡塔尔世界杯 ' + N + ' 个"队·场"里，90 分钟内一球未进的有 **' + GOALS[0] + '** 次（' + pct(z, 1) + '；数据：维基百科 2022 FIFA World Cup 各场比赛页面）。',
            '若每队每场射门 $s$ 次（示意），由 $(1-p)^s=' + f2(z * 100) + '\\%$ 就能倒推出每脚的进球率 $p$。右图拖动 $s$。',
            '下图把同一个模型推到底：每场进球数是二项分布 $B(s,p)$，和 2022 年的真实分布比一比。零球被对齐了，其余对得并不好——每脚射门质量不同（第一章的 xG），每支球队也不同。第三章再来处理。',
          ]);
          let s = 12;
          const pOf = () => 1 - Math.pow(z, 1 / s);
          const F = W.figure(fig, { title: '第一个进球是第几脚', legend: [['blue', '几何分布'], ['violet', '平均 $1/p$']] });
          const p = new Plot(F.body, {
            xmin: 0.3, xmax: 40.7, ymin: -0.004, ymax: 0.12, height: 170, xlabel: '第几脚', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), q = pOf(), xs = U.range(40).map(i => i + 1);
              view(p, 0.3, 40.7, -q * 0.04, q * 1.15);
              PR.bars(p, { xs, theory: xs.map(k => PR3.geom(q, k)), highlight: i => xs[i] > s });
              p.vline(1 / q, { color: c.violet, dash: [6, 4], width: 1.6 });
            },
          });
          F.setCaption('朱框：射满 $s$ 脚还没进的部分，合计恰好是零进球的比例。');
          const F2 = W.figure(fig, { title: '每队每场进几个球（90 分钟）', legend: [['gold', '2022 年实际'], ['blue', '$B(s,p)$ 预测']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.6, xmax: 5.6, ymin: -2, ymax: 60, height: 140, xstep: 1, ystep: 20, xlabel: '进球', ylabel: '', xfmt: x => (x === 5 ? '≥5' : String(x)),
            draw(p) {
              const q = pOf(), th = [0, 1, 2, 3, 4].map(k => PR.binom(s, q, k) * N);
              th.push(N - th.reduce((a, b) => a + b, 0));
              PR.bars(p, { xs: U.range(6), theory: th, sample: GOALS });
            },
          });
          const ss = W.slider({ label: '每队每场射门 $s$（示意）', min: 5, max: 25, step: 1, value: s, decimals: 0, onInput: v => { s = Math.round(v); upd(); } });
          F.controls.append(ss);
          const ro = W.readouts(fig);
          const rz = W.readout('零进球的队·场（实际）', { parent: ro, color: 'gold' });
          const rp = W.readout('倒推的每脚进球率 $p$', { parent: ro, color: 'blue', big: true });
          const rm = W.readout('平均几脚进第一个球', { parent: ro, color: 'violet' });
          function upd() { const q = pOf(); rz.set(GOALS[0] + ' / ' + N); rp.set(pct(q, 1)); rm.set(f1(1 / q) + ' 脚'); p.request(); p2.request(); }
          upd();
        },
      },

      /* ================= 12 应用 · 社会：投简历 ================= */
      {
        id: 'jobs', kind: 'world', tag: '社会', title: '投简历',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const need = (p, c) => Math.ceil(Math.log(1 - c) / Math.log(1 - p));
          U.paras(text, [
            '求职时，简历的回复率常常很低。设每投一份收到面试邀请的概率是 $p$（示意 4%），份与份独立。',
            '要有九成把握至少收到一个面试，需要 $1-(1-p)^n\\ge0.9$，即$$n\\ge\\frac{\\ln0.1}{\\ln(1-p)}\\approx\\frac{2.3}{p}.$$$p=4\\%$ 时要投 ' + need(0.04, 0.9) + ' 份；平均却只要 $1/p=25$ 份。',
            '"平均"和"有把握"差了一倍多：几何分布的尾巴很长。恰好投满 $1/p$ 份时，把握只有 $1-(1-p)^{1/p}\\approx1-\\tfrac1e\\approx63\\%$。',
            '现实里份与份并不独立：同一份简历的短板会让许多申请一起落空，就像上一幕试管婴儿的两类人群。改简历相当于提高 $p$，往往比多投几份更管用。',
          ]);
          let pr = 0.04, conf = 0.9;
          const F = W.figure(fig, { title: '投 $n$ 份，至少一个面试', legend: [['blue', '$1-(1-p)^n$'], ['accent', '要几份'], ['violet', '平均 $1/p$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 150, ymin: -0.03, ymax: 1.05, height: 260, ystep: 0.25, xlabel: 'n', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), n0 = need(pr, conf), X = Math.max(20, Math.min(2000, n0 * 1.5)), pts = [];
              view(p, 0, X, -0.03, 1.05);
              for (let i = 0; i <= 300; i++) { const n = X * i / 300; pts.push([n, 1 - tailP(pr, n)]); }
              p.hline(conf, { color: Theme.a(c.accent, 0.6) });
              p.path(pts, { color: c.blue, width: 2.2 });
              p.vline(1 / pr, { color: c.violet, dash: [6, 4], width: 1.6 });
              p.vline(n0, { color: c.accent, dash: [3, 3], width: 1.4 });
              p.dot(n0, 1 - tailP(pr, n0), { r: 5, color: c.accent });
              p.dot(1 / pr, 1 - tailP(pr, 1 / pr), { r: 4.5, color: c.violet });
            },
          });
          const sp = W.slider({ label: '回复率 $p$（示意）', min: 0.005, max: 0.3, log: true, value: pr, fmt: v => pct(v, 1), onInput: v => { pr = v; upd(); } });
          const sc = W.slider({ label: '想要的把握', min: 0.5, max: 0.99, step: 0.01, value: conf, fmt: v => pct(v, 0), color: 'accent', onInput: v => { conf = v; upd(); } });
          F.controls.append(sp, sc);
          const ro = W.readouts(fig);
          const rN = W.readout('需要投几份', { parent: ro, color: 'accent', big: true });
          const rM = W.readout('平均 $1/p$', { parent: ro, color: 'violet' });
          const rC = W.readout('投满 $1/p$ 份时的把握', { parent: ro });
          function upd() { rN.set(need(pr, conf) + ' 份'); rM.set(f1(1 / pr) + ' 份'); rC.set(pct(1 - tailP(pr, Math.round(1 / pr)), 1)); p.request(); }
          upd();
        },
      },

      /* ================= 13 趣题：巴拿赫的火柴盒 ================= */
      {
        id: 'banach', kind: 'puzzle', title: '巴拿赫的火柴盒',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一个吸烟的人左右口袋各装一盒火柴，每盒 $N$ 根。每次点烟，随手从左或右掏一盒（各一半），用掉一根。某一次掏出一盒，发现它是空的——这时另一盒里还剩几根？',
            '这道题以波兰数学家巴拿赫命名。费勒把它收进了自己的概率论教材，并说它出自施坦豪斯在一次纪念巴拿赫的讲话里，对巴拿赫烟瘾的一句打趣。',
          ]);
          const lC = (n, k) => { let s = 0; for (let i = 0; i < k; i++) s += Math.log(n - i) - Math.log(i + 1); return s; };
          const pmf = (N, k) => (k < 0 || k > N ? 0 : Math.exp(lC(2 * N - k, N) - (2 * N - k) * Math.LN2));
          W.reveal(text, {
            text: [
              '发现左盒空了，意味着左盒被掏了第 $N+1$ 次，而这时右盒被掏了 $N-k$ 次（还剩 $k$ 根）。这正是"第 $N+1$ 次成功落在第 $2N-k+1$ 次"：$p=\\tfrac12$ 的**负二项分布**。也可能右盒先空，再乘 2：',
              '$$P(K=k)=\\binom{2N-k}{N}\\Big(\\frac12\\Big)^{2N-k},\\qquad k=0,1,\\dots,N.$$',
            ],
            onReveal: () => more(ctx, text, [
              P_('$N=50$ 时，平均剩约 ' + f1([...Array(51).keys()].reduce((s, k) => s + k * pmf(50, k), 0)) + ' 根。还有一个小巧合：剩 0 根和剩 1 根的概率恰好相等（把两个式子约一约就看出来）。'),
            ]),
          });
          let N = 50, seed = 1952, r = PR.rng(seed);
          const t = tally(), job = {};
          const one = () => { const box = [N, N]; for (;;) { const i = r() < 0.5 ? 0 : 1; if (box[i] === 0) { t.add(box[1 - i]); return; } box[i]--; } };
          const F = W.figure(fig, { title: '另一盒还剩 $k$ 根', legend: [['blue', '负二项算出的 $P(K=k)$'], ['gold', '模拟'], ['violet', '平均']] });
          const p = new Plot(F.body, {
            xmin: -0.7, xmax: 30, ymin: -0.004, ymax: 0.12, height: 260, xlabel: 'k', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(); let mean = 0, K = 0, mx = 0;
              for (let k = 0; k <= N; k++) { const v = pmf(N, k); mean += k * v; if (v > 1e-4) K = k; mx = Math.max(mx, v, t.freq(k)); }
              view(p, -0.7, K + 0.7, -mx * 0.04, mx * 1.15);
              const xs = U.range(K + 1);
              PR.bars(p, { xs, theory: xs.map(k => pmf(N, k)), sample: t.n ? xs.map(k => t.freq(k)) : null });
              p.vline(mean, { color: c.violet, dash: [6, 4], width: 1.6 });
            },
          });
          function reset() { if (job.h) { job.h.cancel(); job.h = null; } t.reset(); seed = PR.seed(); r = PR.rng(seed); upd(); }
          const sN = W.slider({ label: '每盒 $N$ 根', min: 5, max: 100, step: 1, value: N, decimals: 0, onInput: v => { N = Math.round(v); reset(); } });
          const sim = PR.simPanel(null, { verb: '模拟', steps: [1, 100, 10000], onStep: m => runN(job, m, one, upd), onReset: reset });
          F.controls.append(sN, sim.el);
          const ro = W.readouts(fig);
          const rN = W.readout('模拟次数', { parent: ro, color: 'gold' });
          const rM = W.readout('平均剩几根：理论 · 模拟', { parent: ro, color: 'violet', big: true });
          const r0 = W.readout('$P(K=0)=P(K=1)$', { parent: ro, color: 'blue' });
          function upd() {
            let mean = 0; for (let k = 0; k <= N; k++) mean += k * pmf(N, k);
            rN.set(PR.big(t.n)); rM.set(f2(mean) + ' · ' + (t.n ? f2(t.sum / t.n) : '—')); r0.set(pct(pmf(N, 0), 2));
            p.request();
          }
          upd();
        },
      },

      /* ================= 14 应用 · 日常：最长连败 ================= */
      {
        id: 'streak', kind: 'world', tag: '日常', title: '最长连败',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一枚公平的硬币抛 100 次，反面算"输"。一路抛下来，最长会连输几次？',
          ]);
          /** P(最长连续反面 < m)，n 次抛掷（按"末尾连着几个反面"递推） */
          const below = (n, m) => {
            let v = new Float64Array(m); v[0] = 1;
            for (let i = 0; i < n; i++) { const w = new Float64Array(m); for (let j = 0; j < m; j++) { if (!v[j]) continue; w[0] += v[j] / 2; if (j + 1 < m) w[j + 1] += v[j] / 2; } v = w; }
            let s = 0; for (let j = 0; j < m; j++) s += v[j]; return s;
          };
          const MM = 26;
          const distOf = n => { const F = [0]; for (let m = 1; m <= MM + 1; m++) F.push(below(n, m)); const d = []; for (let m = 0; m <= MM; m++) d.push(F[m + 1] - F[m]); return d; };
          const D100 = distOf(100), E100 = D100.reduce((s, v, m) => s + m * v, 0);
          let n = 100, D = D100, seed = 7, r = PR.rng(seed), seq = [], unlocked = false;
          const t = tally(), job = {};
          const longest = s => { let b = 0, c = 0; s.forEach(x => { c = x ? c + 1 : 0; b = Math.max(b, c); }); return b; };
          const flip = () => { seq = []; for (let i = 0; i < 100; i++) seq.push(r() < 0.5); };
          flip();
          const one = () => { let b = 0, c = 0; for (let i = 0; i < n; i++) { if (r() < 0.5) { c++; if (c > b) b = c; } else c = 0; } t.add(b); };
          const F = W.figure(fig, { title: '这 100 次', legend: [['accent', '最长的一段反面'], ['blue', '反面'], ['muted', '正面']] });
          const p = new Plot(F.body, {
            xmin: -0.2, xmax: 20.2, ymin: -0.2, ymax: 5.2, height: 120, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (!unlocked) { p.label('先锁定你的猜测', 10, 2.5, { align: 'center', size: 13, color: c.muted }); return; }
              const L0 = longest(seq); let end = -1, cnt = 0;
              seq.forEach((x, i) => { cnt = x ? cnt + 1 : 0; if (cnt === L0 && end < 0) end = i; });
              seq.forEach((x, i) => {
                const hl = end >= 0 && i > end - L0 && i <= end;
                p.rect(i % 20 + 0.1, 4 - Math.floor(i / 20) + 0.1, 0.8, 0.8, { fill: hl ? c.accent : x ? Theme.a(c.blue, 0.6) : Theme.a(c.ink2, 0.12), stroke: false });
              });
            },
          });
          F.setCaption('从左到右、从上到下读。');
          const F2 = W.figure(fig, { title: '$n$ 次里最长的连续反面', legend: [['blue', '精确分布'], ['gold', '模拟'], ['violet', '$\\log_2 n$']] });
          const p2 = new Plot(F2.body, {
            xmin: 0.3, xmax: 16.7, ymin: -0.01, ymax: 0.32, height: 170, xstep: 2, ystep: 0.1, xlabel: '最长连败', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), lo = Math.max(1, Math.floor(Math.log2(n)) - 5), hi = lo + 15, xs = []; for (let k = lo; k <= hi; k++) xs.push(k);
              let mx = 0; xs.forEach(k => { mx = Math.max(mx, D[k] || 0, t.freq(k)); });
              view(p, lo - 0.7, hi + 0.7, -mx * 0.04, mx * 1.15);
              PR.bars(p, { xs, theory: xs.map(k => D[k] || 0), sample: t.n && unlocked ? xs.map(k => t.freq(k)) : null });
              p.vline(Math.log2(n), { color: c.violet, dash: [6, 4], width: 1.6 });
            },
          });
          function reset() { if (job.h) { job.h.cancel(); job.h = null; } t.reset(); seed = PR.seed(); r = PR.rng(seed); upd(); }
          const sN = W.slider({ label: '抛的次数 $n$', min: 10, max: 2000, log: true, value: n, fmt: v => String(Math.round(v)), onInput: v => { n = Math.max(10, Math.round(v)); D = distOf(n); reset(); } });
          const again = W.btn('再抛 100 次', () => { flip(); p.request(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          const sim = PR.simPanel(null, { verb: '抛', steps: [100, 1000, 10000], onStep: m => runN(job, m, one, upd), onReset: reset });
          const ro = W.readouts(fig);
          const rL = W.readout('这 100 次最长', { parent: ro, color: 'accent' });
          const rE = W.readout('平均最长（精确）', { parent: ro, color: 'blue', big: true });
          const rG = W.readout('$\\log_2 n$', { parent: ro, color: 'violet' });
          function upd() {
            rL.set(unlocked ? longest(seq) + ' 次' : '—');
            rE.set(f2(D.reduce((s, v, m) => s + m * v, 0)) + ' 次' + (t.n ? '<small class="muted"> 模拟 ' + f2(t.sum / t.n) + '</small>' : ''));
            rG.set(f2(Math.log2(n)));
            p.request(); p2.request();
          }
          guessThen(text, ctx, {
            id: 'v3.geometric.streak', label: '抛 100 次，**最长的一段连续反面**平均有多长？',
            min: 1, max: 20, step: 0.5, value: 3, fmt: v => U.fmt(v, 1) + ' 次', truth: E100,
          }, (v) => {
            unlocked = true;
            F.controls.append(again); F2.controls.append(sN, sim.el);
            upd();
            let p8 = 0; for (let m = 8; m < D100.length; m++) p8 += D100[m];
            return [
              W.callout(null, { kind: 'key', title: '约 ' + Math.round(E100) + ' 次', text: '逐次递推可以精确算出：平均最长约 ' + f2(E100) + ' 次，有 ' + pct(p8, 0) + ' 的机会达到 8 次以上。' + (Math.abs(v - E100) <= 1 ? '你猜得很准。' : '你猜的是 ' + U.fmt(v, 1) + ' 次。') }),
              P_('为什么这么长？每一段反面的长度是几何分布：长度至少 $L$ 的概率是 $(\\tfrac12)^{L-1}$。100 次里大约有 25 段反面，最长那段大约是 $\\log_2$ 的量级：抛的次数翻一倍，最长连败只多 1 次左右。'),
              P_('体育里的"连败"也是这样：胜率五成的球队打一个几十场的赛季，出现五六连败再正常不过，未必是状态变差（回看卷一第六章的"热手"）。'),
            ];
          });
          upd();
        },
      },

      /* ================= 15 证明：只有几何分布无记忆 ================= */
      {
        id: 'memoryproof', kind: 'proof', title: '只有几何分布无记忆',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          let qedShown = false;
          W.why(text, { title: '为什么要证', text: '几何分布无记忆，前面已经算过。反过来：无记忆的等待，是否一定是几何分布？' });
          U.paras(text, ['设 $T$ 取值 $1,2,3,\\dots$，记 $G(n)=P(T>n)$，$G(0)=1$。无记忆性说：只要 $G(m)>0$，就有 $G(m+n)=G(m)\\,G(n)$。']);
          W.steps(text, [
            '取 $n=1$：$G(m+1)=G(m)\\,G(1)$。记 $q=G(1)=1-P(T=1)$。',
            '$q=0$ 时 $T$ 恒为 1（$p=1$ 的退化情形）；$q>0$ 时归纳得 $G(m)=q^m>0$。',
          ], { onDone: () => { if (!qedShown) { qedShown = true; more(ctx, text, [
            P_('于是 $P(T=k)=G(k-1)-G(k)=q^{k-1}(1-q)$：参数 $p=1-q$ 的几何分布。（$q=1$ 时 $T$ 永不结束，不是有限的等待，排除。）'),
            P_('反过来，几何分布满足无记忆性（第三幕）。所以在取正整数值的分布里，**无记忆 ⇔ 几何**。'),
            P_('换个角度看：无记忆就是"风险" $h(m)=P(T=m+1\\mid T>m)=1-G(m+1)/G(m)$ 处处相同。右图拖动每一级的风险，只有拉成一条水平线时，偏差才是 0。'),
            W.qed(null),
          ]); } } });

          const KH = 10;
          let h = new Array(KH + 1).fill(0.3); h[0] = 0;
          const PRESET = {
            geom: () => { for (let k = 1; k <= KH; k++) h[k] = 0.3; },
            prd: () => { const Cc = prdC(0.25); for (let k = 1; k <= KH; k++) h[k] = Math.min(1, k * Cc); },
            unif: () => { for (let k = 1; k <= KH; k++) h[k] = k <= 6 ? 1 / (7 - k) : 1; },
          };
          // 第 KH 级以后沿用 h[KH]
          const hz = k => h[Math.min(k, KH)];
          const G = n => { let g = 1; for (let k = 1; k <= n; k++) g *= 1 - hz(k); return g; };
          const pmf = k => G(k - 1) * hz(k);
          const dev = () => { let mx = 0; for (let m = 0; m <= 8; m++) for (let n = 0; n <= 8; n++) if (G(m) > 1e-9) mx = Math.max(mx, Math.abs(G(m + n) - G(m) * G(n))); return mx; };
          const F = W.figure(fig, { title: '风险 $h(k)=P(T=k\\mid T\\ge k)$（可拖动）', legend: [['green', '风险'], ['blue', '几何：水平线']] });
          const p = new Plot(F.body, {
            xmin: 0.3, xmax: KH + 0.7, ymin: -0.04, ymax: 1.08, height: 180, xstep: 1, ystep: 0.25, xlabel: 'k', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C();
              p.hline(h[1], { color: Theme.a(c.blue, 0.6), dash: [6, 4] });
              const pts = []; for (let k = 1; k <= KH; k++) pts.push([k, h[k]]);
              p.path(pts, { color: c.green, width: 2 });
            },
          });
          for (let k = 1; k <= KH; k++) p.handle({ get: () => [k, h[k]], set: (x, y) => { h[k] = U.clamp(y, 0.02, 1); seg.value = null; upd(); }, color: 'green' });
          const F2 = W.figure(fig, { title: '由风险算出的分布 $P(T=k)$', legend: [['blue', '$P(T=k)$']] });
          const p2 = new Plot(F2.body, {
            xmin: 0.3, xmax: KH + 0.7, ymin: -0.01, ymax: 0.5, height: 130, xstep: 1, ystep: 0.1, xlabel: 'k', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) { const xs = U.range(KH).map(i => i + 1); let mx = 0; xs.forEach(k => { mx = Math.max(mx, pmf(k)); }); view(p, 0.3, KH + 0.7, -mx * 0.04, mx * 1.15); PR.bars(p, { xs, theory: xs.map(pmf) }); },
          });
          const seg = W.seg([{ label: '几何', value: 'geom' }, { label: 'PRD 25%', value: 'prd' }, { label: '均匀 1–6', value: 'unif' }], { value: 'geom', onChange: v => { PRESET[v](); upd(); } });
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rD = W.readout('$\\max|G(m+n)-G(m)G(n)|$', { parent: ro, color: 'accent', big: true });
          const rV = W.readout('无记忆？', { parent: ro });
          function upd() { const d = dev(); rD.set(d < 1e-12 ? '0' : U.fmt(d, 4, { fixed: true })); rV.set(d < 1e-9 ? '是：几何分布，' + tx('p=' + PR.pctTex(h[1], 0)) : '否'); p.request(); p2.request(); }
          upd();
        },
      },

      /* ================= 16 高观点：切得无限细 ================= */
      {
        id: 'toexp', kind: 'deep', title: '切得无限细',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const lam = PR3.lambda(), N = GOALS.reduce((a, b) => a + b, 0), z = GOALS[0] / N;
          W.why(text, { text: '时间是连续的：进球可以发生在任何一刻，没有"第几次试验"。可以把时间切成很短的小段，每段当一次试验，再让小段无限变短。' });
          U.paras(text, [
            '把比赛切成长 $\\Delta$ 分钟的小段。2022 年世界杯每队每场 90 分钟平均进 $\\lambda=' + U.fmt(lam, 4) + '$ 球，每一段进球的概率就取 $\\lambda\\Delta/90$。等到第一个进球的段数是几何分布。',
            '$t$ 分钟之后还没进球的概率：$$\\Big(1-\\frac{\\lambda\\Delta}{90}\\Big)^{t/\\Delta}\\ \\xrightarrow{\\ \\Delta\\to0\\ }\\ e^{-\\lambda t/90}.$$',
            '这就是**指数分布**。几何分布的无记忆性在极限里留了下来：$P(T>s+t\\mid T>s)=e^{-\\lambda t/90}$。连续的分布里，只有指数分布无记忆——第四章证明它。',
          ]);
          W.callout(text, { kind: 'deep', title: '回看《瞬息》', text: '$(1-x/n)^n\\to e^{-x}$，就是《瞬息》卷一第一章里复利与 $e$ 的那个极限。' });
          U.paras(text, [
            '和数据对一对：模型说一支球队 90 分钟不进球的概率是 $e^{-\\lambda}\\approx' + PR.pctTex(Math.exp(-lam), 1) + '$，2022 年实际是 ' + GOALS[0] + '/' + N + '（' + pct(z, 1) + '）。实际偏多——强队弱队混在一起（第三章），进球也更多发生在比赛末段（第四章）。',
          ]);
          let dl = 15;
          const F = W.figure(fig, { title: '$t$ 分钟后还没进球', legend: [['blue', '切成 $\\Delta$ 分钟：几何'], ['violet', '$e^{-\\lambda t/90}$'], ['gold', '2022 年：90 分钟零进球']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 270, ymin: -0.03, ymax: 1.05, height: 280, xstep: 45, ystep: 0.25, xlabel: 't（分钟）', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const c = C(), q = lam * dl / 90, pts = [[0, 1]];
              for (let k = 1; k * dl <= 270 + dl; k++) { const y0 = tailP(q, k - 1), y1 = tailP(q, k); pts.push([k * dl, y0], [k * dl, y1]); }
              p.path(pts, { color: c.blue, width: 2 });
              p.fn(x => Math.exp(-lam * x / 90), { color: c.violet, width: 2, dash: [6, 4] });
              p.dot(90, z, { r: 5.5, color: c.gold });
              p.vline(90, { color: Theme.a(c.ink2, 0.3) });
            },
          });
          F.setCaption('横轴到 270 分钟（三场比赛连起来）。阶梯每一级是一段 $\\Delta$。');
          const sd = W.slider({ label: '每段 $\\Delta$', min: 1 / 6, max: 45, log: true, value: dl, fmt: v => (v < 1 ? U.fmt(v * 60, 0) + ' 秒' : U.fmt(v, v < 10 ? 1 : 0) + ' 分钟'), onInput: v => { dl = v; upd(); } });
          F.controls.append(sd);
          const ro = W.readouts(fig);
          const rG = W.readout('90 分钟不进球：几何', { parent: ro, color: 'blue' });
          const rE = W.readout('极限 $e^{-\\lambda}$', { parent: ro, color: 'violet', big: true });
          const rS = W.readout('段数', { parent: ro });
          function upd() {
            const q = lam * dl / 90;
            rG.set(pct(tailP(q, 90 / dl), 2)); rE.set(pct(Math.exp(-lam), 2)); rS.set(PR.big(Math.round(90 / dl)) + ' 段 / 90 分钟');
            p.request();
          }
          upd();
        },
      },

      /* ================= 17 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '等待的练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：几何分布、无记忆、平均等待、负二项、突然死亡。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'num', p: 0.2, hl: k => k === 3, q: '每次成功的概率 $p=0.2$，次与次独立。第一次成功**恰在第 3 次**的概率？（小数）', ans: 0.128, tol: 0.002, hint: '前两次失败、第三次成功。', ansTex: '0.8^2\\times0.2=0.128', sol: '$0.8\\times0.8\\times0.2=0.128$。' },
            { kind: 'mc', p: 0.01, q: '每抽 1%（示意，独立、无保底）。已经连续 100 抽没出，**下一抽**出货的概率？', opts: ['$1\\%$', '大于 $1\\%$', '小于 $1\\%$', '$100\\%$'], answer: 0, explain: '无记忆：已经等过多少抽都不算数，仍是 1%。' },
            { kind: 'num', p: 1 / 36, q: '两颗骰子一起掷，平均要掷几次才第一次掷出双六？', ans: 36, tol: 0.01, hint: '一次掷出双六的概率是 $\\tfrac1{36}$。', ansTex: '36', sol: '几何分布，平均 $1/p=36$ 次。' },
            { kind: 'mc', p: 0.8, q: '罚球命中率 0.8。投进**第 4 个**球，平均要投几次？', opts: ['4', '5', '3.2', '6'], answer: 1, explain: '负二项：4 段几何等待，每段平均 $1/0.8=1.25$ 次，共 $4/0.8=5$ 次。' },
            { kind: 'num', p: 0.42, hl: k => k === 1, q: '突然死亡里两队每脚都是 70% 罚进。**一轮**就分出胜负的概率？（小数）', ans: 0.42, tol: 0.005, hint: '恰好一队罚进：两种情形。', ansTex: '2\\times0.7\\times0.3=0.42', sol: '$0.7\\times0.3+0.3\\times0.7=0.42$。' },
            { kind: 'mc', p: 0.25, q: '哪一个等待是**无记忆**的？', opts: ['独立的暴击', 'PRD 的暴击', '有保底的抽卡', '1–6 次里均匀成功'], answer: 0, explain: '只有独立重复的风险处处相同。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0.3, xmax: 12.7, ymin: -0.02, ymax: 0.5, height: 260, xstep: 1, xlabel: 'k', ylabel: '', yfmt: y => pct(y, 0),
            draw(p) {
              const qq = QS[qi], xs = U.range(12).map(i => i + 1), th = xs.map(k => PR3.geom(qq.p, k));
              const mx = Math.max(...th);
              view(p, 0.3, 12.7, -mx * 0.04, mx * 1.2);
              PR.bars(p, { xs, theory: th, highlight: shown && qq.hl ? i => qq.hl(xs[i]) : null });
            },
          });
          F.setCaption('每道题对应的几何分布（$p$ 随题目变）。');
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; shown = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题 · ' + U.tex('p=' + U.fmt(QS[i].p, 3));
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'geometric-q' });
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '"等待"已经会算了。' : '记住三句话：第一次成功在第 $k$ 次是 $(1-p)^{k-1}p$；平均等 $1/p$ 次，第 $r$ 次平均 $r/p$ 次；独立的等待没有记忆。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 18 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：G',
        render(body, ctx) {
          const q0 = 2 * PEN.p * (1 - PEN.p), D = PR3.shootoutDetail(PEN.p, PEN.p), C25 = prdC(0.25);
          let q8 = 1; for (let n = 1; n <= 8; n++) q8 *= 1 - n * C25;
          Book.milestone(body, ctx, {
            text: [
              '第一次成功落在第几次，是**几何分布**：$P(T=k)=(1-p)^{k-1}p$，尾巴 $P(T>n)=(1-p)^n$，平均 $1/p$。第 $r$ 次成功是 $r$ 段几何等待之和：负二项分布。',
              '几何分布**没有记忆**。开场的答案就在这里：PRD 故意让等待有记忆，暴击之后连续 8 下不出从 ' + pct(tailP(0.25, 8), 1) + ' 降到 ' + pct(q8, 2) + '，暴击也很少扎堆。保底、试管婴儿的人群差异，也都是有记忆的等待。',
              '回到终极问题。点球大战五轮打平（2022 年的命中率 ' + pct(PEN.p, 1) + ' 下约 ' + pct(D.levelAfter5, 1) + '）之后进入突然死亡，每轮"一进一失"的概率 $q=2p(1-p)\\approx' + PR.pctTex(q0, 1) + '$。第几轮分出胜负服从几何分布：平均 ' + f2(1 / q0) + ' 轮，超过 3 轮的概率约 ' + pct(tailP(q0, 3), 0) + '。',
            ],
            notes: [
              '**几何分布** $P(T=k)=(1-p)^{k-1}p$，$P(T>n)=(1-p)^n$，平均 $1/p$。九成把握要约 $2.3/p$ 次；等满 $1/p$ 次只有约 63% 的把握。',
              '**无记忆** $P(T>m+n\\mid T>m)=P(T>n)$：风险处处是 $p$。取正整数值的分布里只有几何分布无记忆（证明幕）。',
              '**有记忆的等待**：PRD（风险 $nC$ 递增）、保底、人群混合（风险递减，试管婴儿的累计成功率）。',
              '**负二项** $P(T_r=k)=\\binom{k-1}{r-1}p^r(1-p)^{k-r}$，平均 $r/p$；巴拿赫的火柴盒。',
              '**突然死亡** $q=p_1(1-p_2)+(1-p_1)p_2$；罚得越准，拖得越长。',
              '**图样的等待**：一个 6 平均 6 次，连续两个 6 平均 42 次，先 6 后 5 平均 36 次。',
              '**最长连败**：$n$ 次里最长的连续反面约为 $\\log_2 n$ 的量级，100 次平均约 6 次。',
              '**切得无限细**：$(1-\\lambda\\Delta)^{t/\\Delta}\\to e^{-\\lambda t}$，几何分布的极限是指数分布（第四章）。',
            ],
            next: '下一章：稀有的事。一场比赛里有很多次进攻，每一次进球的机会都很小：每队每场进几个球，会是什么分布？',
            extra(t, fig) { PR.guessPanel(fig, 'v3'); },
          });
        },
      },
    ],
  });
})();
