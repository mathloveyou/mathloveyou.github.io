/* =========================================================
   《偶然》卷一 · 第二章 数一数（计数原理）
   ---------------------------------------------------------
   幕表：
    1 crack        叙事            8 位密码能撑多久（先猜 v1.count.crack）
    2 mult         讲解            乘法原理（取件码的树）                 → 卡 o2-mult
    3 perm         讲解            排列（排座位 · 一副牌 52!；先猜 v1.count.deck） → 卡 o2-perm
    4 comb         讲解            组合（除掉重复的次序 · 双色球）         → 卡 o2-comb
    ＋ 长镜头「从树到三角形」插在 comb 之后（js/v1/films/f2-count.js）
    6 natural      讲解            一千篇作文：自然频率（终极问题）
    7 birthday     悖论            生日问题（先猜 v1.count.birthday）
    8 hash         应用 · 信息安全  生日攻击
    9 codon        应用 · 生物学    64 个密码子
   10 go           应用 · 游戏      围棋有多少种局面
   11 worldcup     应用 · 体育      为什么是 64 场
   12 tea          应用 · 科学方法  品茶的女士
   13 paths        趣题            横平竖直的街道
   14 yanghui      应用 · 历史      杨辉三角
   15 pascalproof  证明            组合数的三个结论                       → 卡 o2-binom
   16 stirling     高观点          n! 有多大
   17 quiz         挑战（3 星）     数一数（六题）
   18 milestone    收获            里程碑：52 与 72
   色彩：理论 / 精确值 蓝，模拟 / 频率 / 读者的猜测 金，焦点 / AI 写的 朱，已知 / 被标记 绿。
   规格见 ouran/VOLUME1.md 第五节。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'o2-mult', chapter: 'count', name: '乘法原理', formula: 'N=n_1\\times n_2\\times\\cdots\\times n_k', desc: '分 $k$ 步完成一件事，第 $i$ 步有 $n_i$ 种做法（不论前面怎么选，种数都一样），总共 $n_1n_2\\cdots n_k$ 种。分类时用加法：分类相加，分步相乘。' });
  Book.card({ id: 'o2-perm', chapter: 'count', name: '排列', formula: 'A_n^k=\\frac{n!}{(n-k)!}', desc: '从 $n$ 个不同元素里取 $k$ 个排成一排；$k=n$ 时是 $n!$。一副牌有 $52!\\approx8.07\\times10^{67}$ 种顺序。' });
  Book.card({ id: 'o2-comb', chapter: 'count', name: '组合', formula: '\\binom nk=\\frac{A_n^k}{k!}=\\frac{n!}{k!\\,(n-k)!}', desc: '只问取了哪 $k$ 个、不管次序：每一组被排列数了 $k!$ 次，除掉。双色球一等奖：$\\binom{33}{6}\\times16=17\\,721\\,088$ 分之一。' });
  Book.card({ id: 'o2-binom', chapter: 'count', name: '二项式定理 · 杨辉三角', formula: '(a+b)^n=\\sum_{k=0}^{n}\\binom nk a^{n-k}b^k', desc: '每个括号出 $a$ 或 $b$，选 $k$ 个出 $b$ 有 $\\binom nk$ 种。杨辉三角每个数等于肩上两数之和：$\\binom nk=\\binom{n-1}{k-1}+\\binom{n-1}{k}$；第 $n$ 行之和是 $2^n$。' });

  if (!document.getElementById('css-o2-count')) {
    document.head.appendChild(el('style', { id: 'css-o2-count', text: [
      '.cnt-q .num-input { margin: .2em 0 .4em; }',
      '.cnt-reveal { border-left: 2px solid var(--gold); padding-left: 12px; }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  /** 先猜：锁定后（或从存档恢复时）把 reveal(v) 给出的段落接在后面 */
  function guess(text, ctx, o, reveal) {
    let restored = false;
    const g = PR.guess(null, ctx, Object.assign({}, o, { onLock: (v, r) => { if (r) restored = true; else more(ctx, text, reveal(v)); } }));
    text.appendChild(g.el);
    if (restored) reveal(g.value).forEach(e => text.appendChild(e));
    return g;
  }
  const para = md => el('p', { html: U.md(md) });
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = n => String(n).split('').map(ch => (ch === '-' ? '⁻' : SUP[+ch])).join('');
  /** BigInt → [尾数, 指数]（d 位小数） */
  function bigParts(b, d = 2) {
    const s = (b < 0n ? -b : b).toString();
    let e = s.length - 1;
    let m = Math.round(Number(s.slice(0, d + 2).padEnd(d + 2, '0')) / 10) / Math.pow(10, d);
    if (m >= 10) { m /= 10; e++; }
    return [m, e];
  }
  const bigTxt = (b, d = 2) => { if (b < 10n ** 12n) return PR.big(b); const [m, e] = bigParts(b, d); return U.fmt(m, d, { fixed: true }) + '×10' + sup(e); };
  const bigTex = (b, d = 2) => { if (b < 10n ** 9n) return PR.big(b).replace(/ /g, '\\,'); const [m, e] = bigParts(b, d); return U.fmt(m, d, { fixed: true }) + '\\times10^{' + e + '}'; };
  const sciTxt = (x, d = 2) => { if (x < 1e4) return U.fmt(x, x < 10 ? 1 : 0); const e = Math.floor(Math.log10(x)); let m = x / Math.pow(10, e); return U.fmt(m, d, { fixed: true }) + '×10' + sup(e); };
  /** 秒数 → 读得懂的时长 */
  function dur(t) {
    const Y = 3.156e7, AGE = 1.38e10;
    if (t < 1e-3) return '不到 1 毫秒';
    if (t < 1) return U.fmt(t * 1e3, 0) + ' 毫秒';
    if (t < 60) return U.fmt(t, 1) + ' 秒';
    if (t < 3600) return U.fmt(t / 60, 1) + ' 分钟';
    if (t < 86400) return U.fmt(t / 3600, 1) + ' 小时';
    if (t < Y) return U.fmt(t / 86400, 1) + ' 天';
    const y = t / Y;
    if (y < 1e4) return U.fmt(y, y < 10 ? 1 : 0) + ' 年';
    if (y < AGE) return sciTxt(y) + ' 年';
    return '宇宙年龄的 ' + sciTxt(y / AGE) + ' 倍';
  }
  const A = (n, k) => { let r = 1n; for (let i = 0; i < k; i++) r *= BigInt(n - i); return r; };
  /** 0…n−1 中取 k 个的全部组合（字典序） */
  function combos(n, k) {
    const out = [], a = [];
    (function rec(s) { if (a.length === k) { out.push(a.slice()); return; } for (let i = s; i < n; i++) { a.push(i); rec(i + 1); a.pop(); } })(0);
    return out;
  }
  /** 一个数组的全部排列 */
  function perms(arr) {
    if (arr.length <= 1) return [arr.slice()];
    const out = [];
    arr.forEach((x, i) => perms(arr.slice(0, i).concat(arr.slice(i + 1))).forEach(p => out.push([x].concat(p))));
    return out;
  }
  const LET = 'ABCDEFGHIJ';

  /* 第一幕：显卡速度（hashcat v6.2.6 在 RTX 4090 上的基准，2022 年 10 月公开） */
  const RATE = { ntlm: 288.5e9, bcrypt: 184.0e3 };
  const SETS = [
    { k: 26, label: '小写字母' },
    { k: 62, label: '大小写 + 数字' },
    { k: 95, label: '全部可打印字符' },
  ];
  const crackTime = (K, L, rate) => Math.pow(K, L) / rate;

  /* 遗传密码表（标准密码表，按 U C A G 排列：第一、二、三位） */
  const AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const AANAME = { F: '苯丙氨酸', L: '亮氨酸', S: '丝氨酸', Y: '酪氨酸', '*': '终止', C: '半胱氨酸', W: '色氨酸', P: '脯氨酸', H: '组氨酸', Q: '谷氨酰胺', R: '精氨酸', I: '异亮氨酸', M: '甲硫氨酸（起始）', T: '苏氨酸', N: '天冬酰胺', K: '赖氨酸', V: '缬氨酸', A: '丙氨酸', D: '天冬氨酸', E: '谷氨酸', G: '甘氨酸' };
  const BASES = 'UCAG';

  /* 围棋合法局面（Tromp 的计算；19×19 于 2016 年 1 月完成） */
  const GO_LEGAL = { 1: 1n, 2: 57n, 3: 12675n, 4: 24318165n, 5: 414295148741n };
  const GO19 = 2.08168199382e170;
  /** 一盘棋是否合法：每一块棋都至少有一口气；返回没气的子的下标 */
  function deadStones(b, n) {
    const seen = new Int8Array(n * n), dead = [];
    for (let s = 0; s < n * n; s++) {
      if (!b[s] || seen[s]) continue;
      const st = [s], chain = [s]; seen[s] = 1;
      let lib = false; const col = b[s];
      while (st.length) {
        const c = st.pop(), x = c % n, y = (c / n) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + dx, Y = y + dy;
          if (X < 0 || Y < 0 || X >= n || Y >= n) continue;
          const d = Y * n + X;
          if (!b[d]) lib = true;
          else if (b[d] === col && !seen[d]) { seen[d] = 1; st.push(d); chain.push(d); }
        }
      }
      if (!lib) dead.push(...chain);
    }
    return dead;
  }

  Book.chapter({
    id: "count",
    title: "数一数",
    subtitle: "计数原理",
    blurb: "乘法原理、排列与组合：在动手列举之前，先数清楚有多少种。",
    question: "一块高端显卡每秒能试几千亿个密码。**你的 8 位密码能撑多久？**",
    outro: "会数数，就会算\"等可能\"时的概率。可\"等可能\"从哪里来？下一章，我们回到 1654 年的一场赌局。",
    scenes: [
      /* ================= 1 叙事：8 位密码能撑多久 ================= */
      {
        id: 'crack', kind: 'story', title: '8 位密码能撑多久',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '网站不保存你的密码本身，只保存它的**哈希**：由密码算出来的一串乱码，算得出来，却倒推不回去。',
            '数据库一旦泄露，攻击者只能一个一个地猜：猜一个密码，算出哈希，比一比。拼的是速度。',
            '2022 年 10 月，RTX 4090 显卡刚上市，安全研究者用开源工具 hashcat 给它测了速度：对 NTLM（Windows 保存密码的一种哈希），每秒约 **2885 亿**次。',
          ]);
          const t62 = crackTime(62, 8, RATE.ntlm);
          const cat = t => (t < 1 ? 0 : t < 86400 ? 1 : t < 3.156e7 ? 2 : t < 3.156e7 * 1.38e10 ? 3 : 4);
          guess(text, ctx, {
            id: 'v1.count.crack',
            label: '一个完全随机的 8 位密码，由大小写字母和数字组成（62 种字符）。这块显卡把所有可能**全部试完**，要多久？',
            choices: [{ label: '1 秒内', value: 0 }, { label: '几分钟到几小时', value: 1 }, { label: '几天到几个月', value: 2 }, { label: '几年到几亿年', value: 3 }, { label: '比宇宙年龄还长', value: 4 }],
            truth: cat(t62),
          }, v => [el('div', { class: 'cnt-reveal', html: U.md((v === cat(t62) ? '猜对了。' : '答案是"几分钟到几小时"。') + '这样的密码一共 $62^8\\approx' + bigTex(62n ** 8n) + '$ 种，全部试完约 **' + dur(t62) + '**；平均试到一半就中，约 ' + dur(t62 / 2) + '。') })]);
          U.paras(text, [
            '右图换一换长度和字符集。8 位小写字母只要不到 1 秒；同样的字符，每加一位，时间就乘一次字符数。',
            '为什么是"乘"？每一位都有同样多种选法，8 位就是 8 个数相乘：$62\\times62\\times\\cdots\\times62=62^8$。下一幕把这条**乘法原理**讲清楚。',
          ]);
          W.callout(text, { kind: 'note', title: '速度取决于哈希', text: '同一份基准里，这块显卡对 bcrypt（一种故意设计得很慢的哈希）每秒只能试约 18 万次。网站用慢哈希，你用长密码：长度在指数上，比加几个花样更管用。' });

          let Lc = 8, si = 1, mode = 'ntlm';
          const F = W.figure(fig, { title: '全部试完要多久', legend: [['blue', '各个长度'], ['accent', '当前长度']] });
          const LMIN = 4, LMAX = 16, YB = -7;
          const p = new Plot(F.body, {
            xmin: 2.6, xmax: 17.2, ymin: YB - 2.2, ymax: 30, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), K = SETS[si].k, rate = RATE[mode];
              const marks = [[0, '1 秒'], [Math.log10(3600), '1 小时'], [Math.log10(3.156e7), '1 年'], [Math.log10(3.156e7 * 1.38e10), '宇宙年龄']];
              marks.forEach(([y, s]) => {
                p.seg(3.2, y, 16.6, y, { color: Theme.a('ink2', 0.35), width: 1, dash: [4, 5], glow: false });
                p.label(s, 3.2, y, { size: 11, color: c.muted, dy: -9 });
              });
              for (let Lx = LMIN; Lx <= LMAX; Lx++) {
                const y = Math.log10(crackTime(K, Lx, rate)), on = Lx === Lc;
                const top = Math.max(YB, y);
                p.rect(Lx - 0.36, YB, 0.72, top - YB, { fill: Theme.a(on ? 'accent' : 'blue', on ? 0.7 : 0.28), color: on ? c.accent : Theme.a('blue', 0.7), width: on ? 1.8 : 1, glow: false });
                p.label(String(Lx), Lx, YB - 1.1, { size: 11.5, num: true, align: 'center', color: on ? c.accent : c.muted });
              }
            },
          });
          p.pointer({ down: x => { const v = Math.round(x); if (v >= LMIN && v <= LMAX) { Lc = v; sl.value = v; upd(); } } });
          const sl = W.slider({ label: '长度', min: LMIN, max: LMAX, step: 1, value: Lc, onInput: v => { Lc = Math.round(v); upd(); } });
          const seg = W.seg(SETS.map((s, i) => ({ label: s.label + ' ' + s.k, value: i })), { value: si, onChange: v => { si = v; upd(); } });
          const seg2 = W.seg([{ label: 'NTLM', value: 'ntlm' }, { label: 'bcrypt', value: 'bcrypt' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(sl, seg, seg2);
          F.setCaption('横轴是密码长度（点柱子可以选），纵轴是对数刻度：每高一格，时间乘 10。速度按 hashcat 基准（RTX 4090）：NTLM 每秒 2885 亿次，bcrypt 每秒 18.4 万次。');
          const ro = W.readouts(fig);
          const rN = W.readout('一共多少种', { parent: ro, color: 'blue' });
          const rT = W.readout('全部试完', { parent: ro, color: 'accent', big: true });
          const rH = W.readout('平均（试到一半）', { parent: ro });
          function upd() {
            const K = SETS[si].k, t = crackTime(K, Lc, RATE[mode]);
            rN.set(K + '<sup>' + Lc + '</sup> = ' + bigTxt(BigInt(K) ** BigInt(Lc)));
            rT.set(dur(t)); rH.set(dur(t / 2));
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：乘法原理 ================= */
      {
        id: 'mult', kind: 'lesson', title: '乘法原理',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '$62^8$ 种密码，谁也列不完。好在不必列：只要知道**每一步有几种选法**，就能直接数出总数。' });
          U.paras(text, [
            '先看一个小的。一个三位取件码：第一位从 {A, B} 里选，第二位从 {1, 2, 3} 里选，第三位从 {x, y} 里选。',
            '把选法画成一棵树，每一步分一次叉。第一步 2 枝，每枝再分 3 枝，每枝再分 2 枝：叶子一共 $2\\times3\\times2=12$ 片，每片叶子就是一个取件码。',
          ]);
          W.keybox(text, { title: '乘法原理', tex: 'N=n_1\\times n_2\\times\\cdots\\times n_k', note: '分 $k$ 步，第 $i$ 步有 $n_i$ 种选法。要紧的条件：不管前面选了什么，**这一步**的选法数都一样。' });
          U.paras(text, ['密码就是 8 步、每步 62 种：$62^8$。右图拖动三个滑块，树跟着长；点"随机挑一个"，看一个取件码是树上的哪条路。']);
          W.quiz(text, {
            q: '一家店的套餐：主食 3 选 1，饮料 4 选 1，甜点 2 选 1。一共有几种搭配？',
            options: ['9', '24', '12', '48'], answer: 1, cols: 2,
            explain: '三步，$3\\times4\\times2=24$。加起来的 9 是"只选一样"的种数。',
            onResult: ok => { if (ok) ctx.award('o2-mult'); },
          });
          W.callout(text, { kind: 'think', title: '什么时候相加', text: '"要么……要么……"时相加。手机密码设成 4 位或 6 位数字：$10^4+10^6=1\\,010\\,000$ 种。口诀：**分类相加，分步相乘**。' });

          let n = [2, 3, 2], sel = [0, 0, 0];
          const r = PR.rng(202);
          const SYM = ['ABCD', '1234', 'xyzw'];
          const F = W.figure(fig, { title: '每一步分一次叉', legend: [['blue', '选法'], ['accent', '挑中的一条']] });
          function tree() {
            const total = n[0] * n[1] * n[2];
            const mk = (d, idx) => {
              if (d === 3) return [];
              return U.range(n[d]).map(i => {
                const k = idx.concat([i]);
                const showLab = (d === 0) || (d === 1 && n[0] * n[1] <= 12);   // 第 3 步的字母写在叶子的取件码里
                return { label: showLab ? SYM[d][i] : '', color: C().blue, idx: k, children: mk(d + 1, k) };
              });
            };
            return { label: '', children: mk(0, []) };
          }
          const p = new Plot(F.body, {
            xmin: -0.04, xmax: 1.1, ymin: -0.02, ymax: 1.02, height: 330, grid: false, axes: false,
            draw(p) {
              const total = n[0] * n[1] * n[2];
              PR.tree(p, {
                root: tree(), x0: 0.02, x1: 1.02, y0: 0, y1: 1,
                hl: pp => pp.slice(1).every((nd, d) => nd.idx[d] === sel[d]),
                leaf: pp => (total <= 24 ? pp.slice(1).map(nd => SYM[nd.idx.length - 1][nd.idx[nd.idx.length - 1]]).join('') : ''),
              });
            },
          });
          const mkS = (i, lab) => W.slider({ label: lab, min: 1, max: 4, step: 1, value: n[i], onInput: v => { n[i] = Math.round(v); sel = sel.map((s, j) => Math.min(s, n[j] - 1)); upd(); } });
          F.controls.append(mkS(0, '第 1 步'), mkS(1, '第 2 步'), mkS(2, '第 3 步'));
          F.controls.append(W.btn('随机挑一个', () => { sel = n.map(k => r.int(k)); upd(); }, { small: true }));
          const ro = W.readouts(fig);
          const rP = W.readout('叶子数', { parent: ro, color: 'blue', big: true });
          const rS = W.readout('挑中的取件码', { parent: ro, color: 'accent' });
          function upd() {
            rP.set(n.join(' × ') + ' = ' + (n[0] * n[1] * n[2]));
            rS.set(sel.map((s, d) => SYM[d][s]).join(''));
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：排列 ================= */
      {
        id: 'perm', kind: 'lesson', title: '排列',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '密码的每一位可以重复。可排座位、排名次、洗牌时，用掉的就不能再用，选法一步比一步少。乘法原理照样管用，只是乘数在变小。' });
          U.paras(text, [
            '5 个人排成一排：第一个位置 5 种选法，第二个位置只剩 4 种……一共 $5\\times4\\times3\\times2\\times1=120$ 种。这个连乘积记作 $5!$，读作"5 的阶乘"。',
            '只排前 $k$ 个位置呢？从 $n$ 个里取 $k$ 个排成一排，有 $n(n-1)\\cdots(n-k+1)$ 种，记作 $A_n^k$。',
          ]);
          W.keybox(text, { title: '排列', tex: 'A_n^k=n(n-1)\\cdots(n-k+1)=\\frac{n!}{(n-k)!},\\qquad n!=1\\times2\\times\\cdots\\times n', note: '约定 $0!=1$（什么都不排，只有一种排法）。' });
          U.paras(text, ['阶乘长得极快。一副 52 张的扑克牌，能洗出多少种不同的顺序？$52!$ 种。']);
          const lg = Math.log10(Number(PR.fact(52)));
          guess(text, ctx, {
            id: 'v1.count.deck', label: '$52!$ 大约是 10 的多少次方？', min: 1, max: 100, step: 1, value: 20,
            fmt: v => '10' + sup(Math.round(v)), truth: lg,
          }, () => {
            const f52 = PR.fact(52), [m, e] = bigParts(f52);
            const shuffles = 8e9 * 4.35e17;
            ctx.award('o2-perm');
            return [
              el('div', { class: 'cnt-reveal', html: U.md('$52!\\approx' + U.fmt(m, 2, { fixed: true }) + '\\times10^{' + e + '}$，是一个 ' + f52.toString().length + ' 位数。') }),
              para('设想地球上 80 亿人，从宇宙大爆炸（约 138 亿年前）起每人每秒洗一副牌，到今天一共洗出约 $' + PR.sci(shuffles) + '$ 副——还不到 $52!$ 的 $' + PR.sci(shuffles / Number(f52), 1) + '$。'),
              para('所以，一副**洗得足够乱**的牌，它的顺序几乎肯定从来没有人见过。右下图洗一洗：每次都是 $52!$ 种之一。'),
            ];
          });

          /* 图一：一个位置一个位置地填 */
          let nn = 5, kk = 3, fill = null;
          const r = PR.rng(303);
          const F = W.figure(fig, { title: '一个位置一个位置地填', legend: [['blue', '还能选的'], ['accent', '排好的']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 4.4, height: 220, grid: false, axes: false,
            draw(p) {
              const c = C(), w = 10 / Math.max(nn, 5), used = fill ? fill.slice(0, kk) : [];
              for (let i = 0; i < nn; i++) {
                const x = w * (i + 0.5) + (10 - w * nn) / 2, u = used.includes(i);
                p.dot(x, 3.5, { r: 13, color: u ? Theme.a('ink2', 0.25) : c.blue, ring: 0, glow: !u });
                p.label(LET[i], x, 3.5, { size: 13, align: 'center', color: u ? c.muted : c.panel, weight: '700' });
              }
              const sw = 10 / Math.max(kk, 5);
              for (let j = 0; j < kk; j++) {
                const x = sw * (j + 0.5) + (10 - sw * kk) / 2;
                p.rect(x - sw * 0.38, 1.3, sw * 0.76, 1.1, { fill: Theme.a(fill ? 'accent' : 'ink2', fill ? 0.3 : 0.08), color: fill ? c.accent : Theme.a('ink2', 0.5), width: 1.4, glow: false });
                if (fill) p.label(LET[fill[j]], x, 1.85, { size: 16, align: 'center', color: c.ink, weight: '700' });
                p.label(String(nn - j) + ' 种', x, 0.75, { size: 12, align: 'center', color: c.blue, mono: true });
                if (j < kk - 1) p.label('×', x + sw / 2, 0.75, { size: 13, align: 'center', color: c.muted });
              }
            },
          });
          const sN = W.slider({ label: '$n$', min: 1, max: 10, step: 1, value: nn, onInput: v => { nn = Math.round(v); if (kk > nn) { kk = nn; sK.value = kk; } fill = null; upd(); } });
          const sK = W.slider({ label: '$k$', min: 1, max: 10, step: 1, value: kk, onInput: v => { kk = Math.min(nn, Math.round(v)); sK.value = kk; fill = null; upd(); } });
          F.controls.append(sN, sK, W.btn('排一次', () => { fill = r.shuffle(U.range(nn)); upd(); }, { small: true }));
          const ro = W.readouts(fig);
          const rA = W.readout('$A_n^k$', { parent: ro, color: 'blue', big: true });
          const rF = W.readout('$n!$', { parent: ro });

          /* 图二：洗一副牌 */
          const SU = ['♠', '♥', '♣', '♦'], RK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
          let deck = U.range(52), nsh = 0;
          const r2 = PR.rng(5252);
          const F2 = W.figure(fig, { title: '洗一副牌', legend: [['ink', '♠ ♣'], ['accent', '♥ ♦']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 13, ymin: 0, ymax: 4, height: 190, grid: false, axes: false,
            draw(p) {
              const c = C();
              deck.forEach((card, i) => {
                const x = i % 13, y = 3 - Math.floor(i / 13), s = Math.floor(card / 13), red = s % 2 === 1;
                p.rect(x + 0.06, y + 0.08, 0.88, 0.84, { fill: Theme.a('ink', 0.9), color: Theme.a(red ? 'accent' : 'ink2', 0.6), width: 1, glow: false });
                p.label(RK[card % 13] + SU[s], x + 0.5, y + 0.5, { size: Math.max(9, Math.min(13, p.sx(1) * 0.3)), align: 'center', color: red ? c.accent : c.panel, weight: '600' });
              });
            },
          });
          F2.controls.append(W.btn('洗一次', () => { r2.shuffle(deck); nsh++; upd2(); }, { small: true, kind: 'primary' }), W.btn('新牌', () => { deck = U.range(52); nsh = 0; upd2(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro2 = W.readouts(fig);
          const rD = W.readout('$52!$', { parent: ro2, color: 'blue' });
          const rC = W.readout('已洗', { parent: ro2, color: 'gold' });
          rD.set(bigTxt(PR.fact(52)));
          function upd() { rA.set(A(nn, kk).toString()); rF.set(PR.fact(nn).toString()); p.request(); }
          function upd2() { rC.set(nsh + ' 次'); p2.request(); }
          upd(); upd2();
        },
      },

      /* ================= 4 讲解：组合 ================= */
      {
        id: 'comb', kind: 'lesson', title: '组合',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '双色球买的是"哪 6 个红球"，不管它们按什么次序摇出来。用排列去数，同一组号码会被数上好多次。要数"组"，得把重复的除掉。' });
          U.paras(text, [
            '从 5 个字母里取 3 个排成一排：$A_5^3=60$ 种。可如果只问"取了哪 3 个"，{A, B, C} 的 $3!=6$ 种排法都是同一组。',
            '右图把排列按"组"分列：每一列是一组，每组都恰好有 $k!$ 种排法。60 种排列，正好排成 $60\\div6=10$ 列。',
          ]);
          W.keybox(text, { title: '组合', tex: '\\binom nk=\\frac{A_n^k}{k!}=\\frac{n!}{k!\\,(n-k)!}', note: '读作"$n$ 选 $k$"，课本上也写作 $C_n^k$。' });
          const ssq = PR.C(33, 6) * 16n;
          U.paras(text, [
            '双色球：从 33 个红球里选 6 个，再从 16 个蓝球里选 1 个。一等奖要全中：',
            '$$\\binom{33}{6}\\times16=' + PR.big(PR.C(33, 6)).replace(/ /g, '\\,') + '\\times16=' + PR.big(ssq).replace(/ /g, '\\,') + '.$$',
            '每注 2 元，把所有组合都买下来，要 ' + PR.big(ssq * 2n) + ' 元。',
          ]);
          W.quiz(text, {
            q: '从 10 名同学里选 3 人组成一个小组（不分职务），有几种选法？',
            options: ['30', '120', '720', '1000'], answer: 1, cols: 2,
            explain: '$\\binom{10}{3}=\\frac{10\\times9\\times8}{3!}=\\frac{720}{6}=120$。720 是排了次序的。',
            onResult: ok => { if (ok) ctx.award('o2-comb'); },
          });

          /* 图一：排列按组分列 */
          let nn = 5, kk = 3, pick = 0;
          let cols = [];
          const build = () => { cols = combos(nn, kk).map(cb => ({ set: cb, ords: perms(cb) })); pick = Math.min(pick, cols.length - 1); };
          build();
          const F = W.figure(fig, { title: '排列，按组分列', legend: [['blue', '一种排列'], ['gold', '同一组']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 250, grid: false, axes: false,
            draw(p) {
              const c = C(), nc = cols.length, nr = cols[0].ords.length;
              const top = 26, bot = 6, cw = p.W / nc, ch = (p.H - top - bot) / nr;
              p.px(g => {
                cols.forEach((col, i) => {
                  const on = i === pick;
                  col.ords.forEach((o, j) => {
                    g.fillStyle = Theme.a(on ? 'gold' : 'blue', on ? 0.55 : 0.22);
                    g.fillRect(i * cw + 1.5, top + j * ch + 1, cw - 3, ch - 2);
                  });
                });
              });
              const fs = Math.min(12, cw / (kk * 0.72 + 0.8));
              cols.forEach((col, i) => {
                const on = i === pick;
                if (fs >= 7 && ch >= fs + 2) col.ords.forEach((o, j) => p.labelPx(o.map(x => LET[x]).join(''), i * cw + cw / 2, top + j * ch + ch / 2, { size: fs, mono: true, align: 'center', color: on ? c.ink : c.ink2 }));
                if (fs >= 7) p.labelPx(col.set.map(x => LET[x]).join(''), i * cw + cw / 2, 12, { size: Math.min(12, fs), mono: true, align: 'center', color: on ? c.gold : c.muted, weight: on ? '700' : '500' });
              });
            },
          });
          p.pointer({ down: x => { pick = U.clamp(Math.floor(x * cols.length), 0, cols.length - 1); upd(); } });
          const sN = W.slider({ label: '$n$', min: 3, max: 6, step: 1, value: nn, onInput: v => { nn = Math.round(v); if (kk > Math.min(4, nn)) { kk = Math.min(4, nn); sK.value = kk; } build(); upd(); } });
          const sK = W.slider({ label: '$k$', min: 1, max: 4, step: 1, value: kk, onInput: v => { kk = Math.min(nn, Math.round(v)); sK.value = kk; build(); upd(); } });
          F.controls.append(sN, sK);
          F.setCaption('点任意一列：同一组的几种排法，只算一次。');
          const ro = W.readouts(fig);
          const rA = W.readout('$A_n^k$', { parent: ro });
          const rK = W.readout('$k!$（每列几行）', { parent: ro });
          const rC = W.readout('$\\binom nk$（几列）', { parent: ro, color: 'blue', big: true });

          /* 图二：双色球机选 */
          const r = PR.rng(3316);
          let reds = [], blue = -1, nb = 0;
          const F2 = W.figure(fig, { title: '双色球：机选一注', legend: [['accent', '红球 6 / 33'], ['blue', '蓝球 1 / 16']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 160, grid: false, axes: false,
            draw(p) {
              const c = C();
              // 红球 11 列 × 3 行，蓝球 4 列 × 4 行，中间空一列
              const cell = Math.min(p.W / 16.6, p.H / 4.3), x0 = (p.W - cell * 16) / 2, y0 = (p.H - cell * 4) / 2, R = cell * 0.42;
              const ball = (cx, cy, s, col, on) => {
                p.px(g => {
                  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2);
                  g.fillStyle = Theme.a(col, on ? 0.9 : 0.1); g.fill();
                  g.lineWidth = 1.2; g.strokeStyle = Theme.a(col, on ? 1 : 0.45); g.stroke();
                });
                p.labelPx(s, cx, cy, { size: Math.min(11, R * 0.95), mono: true, align: 'center', color: on ? c.panel : c.muted, weight: on ? '700' : '500' });
              };
              for (let i = 0; i < 33; i++) ball(x0 + cell * (i % 11 + 0.5), y0 + cell * (Math.floor(i / 11) + 0.5), String(i + 1).padStart(2, '0'), 'accent', reds.includes(i));
              for (let i = 0; i < 16; i++) ball(x0 + cell * (12 + i % 4 + 0.5), y0 + cell * (Math.floor(i / 4) + 0.5), String(i + 1).padStart(2, '0'), 'blue', i === blue);
            },
          });
          F2.controls.append(W.btn('机选一注', () => { reds = r.shuffle(U.range(33)).slice(0, 6).sort((a, b) => a - b); blue = r.int(16); nb++; upd2(); }, { small: true, kind: 'primary' }));
          const ro2 = W.readouts(fig);
          const rP = W.readout('这一注中一等奖', { parent: ro2, color: 'accent' });
          rP.set('1 / ' + PR.big(ssq));
          function upd() {
            rA.set(A(nn, kk).toString()); rK.set(PR.fact(kk).toString()); rC.set(String(cols.length));
            p.request();
          }
          function upd2() { p2.request(); }
          upd();
        },
      },

      /* ================= 6 讲解：一千篇作文（自然频率） ================= */
      {
        id: 'natural', kind: 'lesson', title: '一千篇作文',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么要数篇数', text: '回到序章的红灯。"两成作文用了 AI，检出 26%，误报 9%"——百分比套百分比，很容易乱。换个说法：不谈概率，**只数篇数**。' });
          const n1 = (pr) => { const ai = Math.round(1000 * pr), hu = 1000 - ai; const fa = Math.round(ai * PR.DET.tpr), fh = Math.round(hu * PR.DET.fpr); return { ai, hu, fa, fh }; };
          const d = n1(0.2);
          U.paras(text, [
            '取 1000 篇作文，其中两成用了 AI：',
            '{a|AI 写的} $1000\\times20\\%=' + d.ai + '$ 篇，被标记的有 $' + d.ai + '\\times26\\%=' + d.fa + '$ 篇；',
            '{p|人写的} ' + d.hu + ' 篇，被误报的有 $' + d.hu + '\\times9\\%=' + d.fh + '$ 篇。',
          ]);
          W.keybox(text, {
            title: '四个格子（1000 篇）',
            tex: '\\begin{array}{r|cc|c}&\\cB{\\text{报警}}&\\text{不报警}&\\\\\\hline\\cA{\\text{AI 写}}&\\cA{' + d.fa + '}&' + (d.ai - d.fa) + '&' + d.ai + '\\\\\\cP{\\text{人写}}&\\cP{' + d.fh + '}&' + (d.hu - d.fh) + '&' + d.hu + '\\\\\\hline&' + (d.fa + d.fh) + '&' + (1000 - d.fa - d.fh) + '&1000\\end{array}',
            note: '每一格都是乘法原理"倒着用"：1000 篇 × 两成 × 26%。',
          });
          U.paras(text, [
            '这就是**自然频率**：把概率换成"在一群具体的个体里，有多少个"。心理学家吉仁泽（Gerd Gigerenzer）等人的实验发现，这样写，人们算这类问题时错得少得多——第七章细说。',
            '红灯亮了的一共 ' + (d.fa + d.fh) + ' 篇：{a|朱色}的 ' + d.fa + ' 篇，{p|蓝色}的 ' + d.fh + ' 篇。"被标记的作文里 AI 写的占多少"，答案已经藏在这两个数里了——先别急，第五章和终章再把它说清楚。',
          ]);
          W.numInput(text, { label: '要是只有一成作文用了 AI，1000 篇里被误报的**人写**作文有几篇？', answer: 81, tol: 0.5, noText: () => '✗ 人写的有 900 篇，再乘 9%。' });

          let pr = 0.2, sorted = true;
          const perm = PR.rng(1000).shuffle(U.range(1000));
          const F = W.figure(fig, { title: '1000 篇作文', legend: [['accent', 'AI 写的'], ['blue', '人写的'], ['green', '被标记']] });
          let cls = [];
          const build = () => {
            const q = n1(pr); cls = [];
            for (let i = 0; i < q.fa; i++) cls.push([1, 1]);
            for (let i = q.fa; i < q.ai; i++) cls.push([1, 0]);
            for (let i = 0; i < q.fh; i++) cls.push([0, 1]);
            for (let i = q.fh; i < q.hu; i++) cls.push([0, 0]);
          };
          build();
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C();
              const at = i => cls[sorted ? i : perm[i]];
              PR.people(p, { n: 1000, cols: 40, color: i => (at(i)[0] ? c.accent : Theme.a('blue', 0.75)), ring: i => (at(i)[1] ? c.green : null) });
            },
          });
          const sl = W.slider({ label: '用了 AI 的比例', min: 0.05, max: 0.5, step: 0.05, value: pr, fmt: v => PR.pct(v), color: 'accent', onInput: v => { pr = v; build(); upd(); } });
          const sg = W.seg([{ label: '排好', value: true }, { label: '打散', value: false }], { value: sorted, onChange: v => { sorted = v; p.request(); } });
          F.controls.append(sl, sg);
          F.setCaption('检出率 26%、误报率 9% 是 OpenAI 2023 年公布的成绩（序章）。人数四舍五入到整篇。');
          const ro = W.readouts(fig);
          const rA = W.readout('被标记 · AI 写', { parent: ro, color: 'accent' });
          const rH = W.readout('被标记 · 人写', { parent: ro, color: 'blue' });
          const rT = W.readout('被标记 · 合计', { parent: ro, color: 'green', big: true });
          function upd() { const q = n1(pr); rA.set(String(q.fa)); rH.set(String(q.fh)); rT.set(String(q.fa + q.fh)); p.request(); }
          upd();
        },
      },

      /* ================= 7 悖论：生日问题 ================= */
      {
        id: 'birthday', kind: 'paradox', title: '生日问题',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const P = n => { let q = 1; for (let i = 0; i < n; i++) q *= (365 - i) / 365; return 1 - q; };
          let half = 1; while (P(half) < 0.5) half++;
          U.paras(text, ['一个班四十来人，有两个人同一天生日。你会觉得巧吗？']);
          guess(text, ctx, {
            id: 'v1.count.birthday', label: '至少要多少人，"有两人同一天生日"的概率才超过一半？（一年按 365 天、每天等可能）',
            min: 2, max: 200, step: 1, value: 100, fmt: v => Math.round(v) + ' 人', truth: half,
          }, v => [el('div', { class: 'cnt-reveal', html: U.md('答案是 **' + half + ' 人**' + (Math.abs(v - half) <= 3 ? '，你猜得很准。' : '。多数人猜一百多，甚至 183。') + '右图把人数调到 ' + half + '，多跑几次看看。') })]);
          U.paras(text, [
            '**算一算。**"至少两人同一天"的情形太多，反过来数"人人都不同"：第一个人 365 种，第二个人只剩 364 种……这是排列；而所有可能的生日组合是 $365^n$ 种。',
          ]);
          W.keybox(text, { title: '生日问题', tex: 'P(\\cA{\\text{至少两人同一天}})=1-\\frac{A_{365}^{\\,n}}{365^n}=1-\\frac{365\\times364\\times\\cdots\\times(365-n+1)}{365^n}', note: '这里"概率 = 符合的种数 ÷ 全部种数"，前提是每种生日组合等可能——下一章细说。' });
          U.paras(text, ['$n=' + half + '$ 时约 ' + PR.pct(P(half), 1) + '；57 人约 ' + PR.pct(P(57), 1) + '；70 人约 ' + PR.pct(P(70), 1) + '。']);
          let mine = 1; while (1 - Math.pow(364 / 365, mine) < 0.5) mine++;
          W.callout(text, { kind: 'think', title: '直觉错在哪', text: '我们下意识想的是"有人和**我**同一天"：那要 ' + mine + ' 人才过半。可这里任意两人撞上都算：' + half + ' 人之间有 $\\binom{' + half + '}{2}=' + PR.Cn(half, 2) + '$ 对，每一对都是一次机会。' });

          let n = half, runs = 0, hits = 0, last = null;
          const r = PR.rng(365);
          const F = W.figure(fig, { title: '有人同一天生日的概率', legend: [['blue', '理论'], ['gold', '模拟频率'], ['accent', '当前人数']] });
          const p = new Plot(F.body, {
            xmin: -4, xmax: 104, ymin: -0.1, ymax: 1.08, height: 250, grid: true, xlabel: 'n', ylabel: '', xstep: 20, ystep: 0.25,
            draw(p) {
              const c = C();
              p.hline(0.5, { color: Theme.a('ink2', 0.5) });
              const pts = []; for (let k = 1; k <= 100; k++) pts.push([k, P(k)]);
              p.path(pts, { color: c.blue, width: 2.2 });
              p.seg(n, 0, n, P(n), { color: c.accent, width: 1.4, dash: [4, 4] });
              p.dot(n, P(n), { r: 5, color: c.blue });
              if (runs) p.dot(n, hits / runs, { r: 5.5, color: c.gold });
            },
          });
          const sl = W.slider({ label: '人数 $n$', min: 2, max: 100, step: 1, value: n, color: 'accent', onInput: v => { n = Math.round(v); runs = hits = 0; last = null; upd(); } });
          F.controls.append(sl);
          PR.simPanel(F.controls, {
            verb: '凑', steps: [1, 10, 100, 10000],
            onStep: k => {
              const seen = new Uint8Array(365);
              for (let t = 0; t < k; t++) {
                seen.fill(0); let dup = false; const bd = [];
                for (let i = 0; i < n; i++) { const d = r.int(365); bd.push(d); if (seen[d]) dup = true; seen[d]++; }
                runs++; if (dup) hits++;
                if (t === k - 1) last = bd;
              }
              upd();
            },
            onReset: () => { runs = hits = 0; last = null; upd(); },
          });
          const ro = W.readouts(fig);
          const rP = W.readout('理论', { parent: ro, color: 'blue' });
          const rF = W.readout('模拟频率', { parent: ro, color: 'gold' });
          const rN = W.readout('凑了几群', { parent: ro });

          const F2 = W.figure(fig, { title: '最近一群人的生日（一行一个月）', legend: [['gold', '有人'], ['accent', '撞上了']] });
          const ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
          const p2 = new Plot(F2.body, {
            xmin: -1.2, xmax: 31.2, ymin: -0.2, ymax: 12.2, height: 190, grid: false, axes: false,
            draw(p) {
              const c = C(), cnt = new Uint8Array(365);
              if (last) last.forEach(d => cnt[d]++);
              let day = 0;
              ML.forEach((len, m) => {
                const y = 11.5 - m;
                p.label(String(m + 1), -0.6, y, { size: 10, num: true, align: 'center', color: c.muted });
                for (let k = 0; k < len; k++, day++) {
                  const v = cnt[day];
                  p.rect(k + 0.1, y - 0.4, 0.8, 0.8, { fill: v >= 2 ? c.accent : v === 1 ? Theme.a('gold', 0.8) : Theme.a('ink2', 0.08), stroke: false });
                }
              });
            },
          });
          function upd() {
            rP.set(PR.pct(P(n), 1)); rF.set(runs ? PR.pct(hits / runs, 1) : '—'); rN.set(PR.big(runs));
            p.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 信息安全：生日攻击 ================= */
      {
        id: 'hash', kind: 'world', tag: '信息安全', title: '生日攻击',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '哈希函数把任意长的输入压成固定长度：$n$ 位的哈希只有 $2^n$ 种值。输入却有无穷多种，所以一定有两段不同的输入撞上同一个值，叫**碰撞**。碰撞多了，签名和校验就能被伪造。',
            '要撞上**某一个指定的**值，平均得试 $2^n$ 次左右。可如果只要"随便哪两个撞上"，就是生日问题：$N$ 种"生日"，大约 $1.18\\sqrt N$ 次时，撞上的概率就过了一半。',
            '$n$ 位的哈希，$\\sqrt{2^n}=2^{n/2}$。128 位的哈希，抵御碰撞只相当于 64 位。这叫**生日攻击**，所以今天常用的哈希是 256 位：$2^{128}$ 次谁也够不着。',
            '右图把哈希缩小到 $b$ 位，一次次地试到撞上为止，记下试了几次。横轴除以 $\\sqrt N$ 之后，不管 $b$ 取多少，形状都一样。',
          ]);
          W.callout(text, { kind: 'world', title: 'SHA-1 的碰撞', text: '2017 年 2 月，谷歌与荷兰国家数学与计算机科学研究中心（CWI）公布了第一对 SHA-1（160 位）碰撞，用了约 $2^{63}$ 次计算，比生日攻击的 $2^{80}$ 还少——靠的是算法自身的弱点。生日攻击给的是任何哈希都逃不掉的上限。' });

          let b = 16, trials = [];
          const r = PR.rng(1616);
          const BW = 0.25, NB = 16;
          let theory = [], med = 0;
          const prep = () => {
            const N = Math.pow(2, b), s = Math.sqrt(N);
            theory = new Array(NB).fill(0);
            let S = 1; med = 0;
            for (let t = 1; S > 1e-10 && t < 10 * s; t++) {
              const nS = S * (1 - (t - 1) / N), pt = S - nS;   // P(T = t)
              const bin = Math.floor(t / s / BW);
              if (bin < NB) theory[bin] += pt;
              if (!med && 1 - nS >= 0.5) med = t;
              S = nS;
            }
          };
          prep();
          const F = W.figure(fig, { title: '试到第一次碰撞：试了几次', legend: [['blue', '理论'], ['gold', '模拟']] });
          const p = new Plot(F.body, {
            xmin: -0.2, xmax: 4.15, ymin: -0.03, ymax: 0.2, height: 290, grid: true, xlabel: 'T/√N', ylabel: '', xstep: 0.5, ystep: 0.05,
            draw(p) {
              const xs = U.range(NB).map(i => (i + 0.5) * BW);
              let sample = null;
              if (trials.length) {
                sample = new Array(NB).fill(0);
                const s = Math.sqrt(Math.pow(2, b));
                trials.forEach(t => { const k = Math.floor(t / s / BW); if (k < NB) sample[k]++; });
                sample = sample.map(v => v / trials.length);
              }
              PR.bars(p, { xs, theory, sample, w: BW * 0.86 });
              p.vline(med / Math.sqrt(Math.pow(2, b)), { color: C().accent, dash: [5, 4], width: 1.4 });
            },
          });
          const sl = W.slider({ label: '哈希位数 $b$', min: 8, max: 24, step: 1, value: b, onInput: v => { b = Math.round(v); trials = []; prep(); upd(); } });
          F.controls.append(sl);
          PR.simPanel(F.controls, {
            verb: '撞', steps: [1, 10, 100, 1000],
            onStep: k => {
              const N = Math.pow(2, b);
              for (let i = 0; i < k; i++) { const seen = new Set(); let t = 0; for (;;) { t++; const v = r.int(N); if (seen.has(v)) break; seen.add(v); } trials.push(t); }
              upd();
            },
            onReset: () => { trials = []; upd(); },
          });
          F.setCaption('朱色虚线是理论中位数：试到这里，一半的情形已经撞上了。');
          const ro = W.readouts(fig);
          const rN = W.readout('$N=2^b$', { parent: ro });
          const rM = W.readout('理论中位数', { parent: ro, color: 'blue' });
          const rS = W.readout('模拟中位数', { parent: ro, color: 'gold' });
          const rK = W.readout('撞了几回', { parent: ro });
          function upd() {
            const N = Math.pow(2, b);
            rN.set(PR.big(N)); rM.set(med + ' 次（' + U.fmt(med / Math.sqrt(N), 2, { fixed: true }) + '√N）');
            if (trials.length) { const s = trials.slice().sort((x, y) => x - y); rS.set(s[Math.floor((s.length - 1) / 2)] + ' 次'); } else rS.set('—');
            rK.set(PR.big(trials.length));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用 · 生物学：64 个密码子 ================= */
      {
        id: 'codon', kind: 'world', tag: '生物学', title: '64 个密码子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            'DNA 只有四种碱基（A、C、G、T；抄成 RNA 时 T 换成 U）。蛋白质却由 20 种氨基酸组成。四个字母，怎么写出 20 个字？',
            '一个碱基对应一个氨基酸：只有 4 种，不够。两个一组：$4\\times4=16$ 种，还是不够 20 种，何况还要一个"到此为止"的信号。三个一组：$4^3=64$ 种，够了，还有富余。',
            '生物用的正是三个一组的**密码子**。64 个里，61 个编码氨基酸，3 个表示"停"。富余的拿来重复：同一种氨基酸常有好几个密码子（亮氨酸有 6 个），第三位抄错一个，往往还是同一个氨基酸。',
            '1961 年，克里克、布伦纳等人用噬菌体的突变实验推断出密码是三个一组读的；同年，尼伦伯格和马太破译了第一个密码子：UUU 对应苯丙氨酸。',
          ]);
          W.callout(text, { kind: 'think', title: '乘法原理', text: '长度为 $L$ 的"词"，用 4 个字母，一共 $4^L$ 个。至少要 21 个（20 种氨基酸 + 停止），所以 $L\\ge3$。' });

          let Lsel = 3, pick = 0;
          const F = W.figure(fig, { title: '四个字母，几个一组', legend: [['blue', '一种组合'], ['accent', '终止'], ['gold', '选中']] });
          const hue = ch => { const i = 'FLSYCWPHQRIMTNKVADEG'.indexOf(ch); return 'hsla(' + Math.round(i * 360 / 20) + ',55%,62%,'; };
          const layout = () => (Lsel === 1 ? [4, 1] : Lsel === 2 ? [4, 4] : [16, 4]);   // [行, 列]
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), [rows, cols] = layout(), N = rows * cols;
              const top = 8, bot = 34, cw = Math.min(110, p.W / cols), ch = (p.H - top - bot) / rows, x0 = (p.W - cw * cols) / 2;
              for (let i = 0; i < N; i++) {
                const row = Lsel === 3 ? Math.floor(i / 16) * 4 + (i % 4) : Math.floor(i / cols);
                const col = Lsel === 3 ? Math.floor((i % 16) / 4) : i % cols;
                const x = x0 + col * cw, y = top + row * ch;
                const code = Lsel === 1 ? BASES[i] : Lsel === 2 ? BASES[Math.floor(i / 4)] + BASES[i % 4] : BASES[Math.floor(i / 16)] + BASES[Math.floor(i / 4) % 4] + BASES[i % 4];
                const aa = Lsel === 3 ? AA[i] : null;
                p.px(g => {
                  g.fillStyle = aa ? (aa === '*' ? Theme.a('accent', 0.55) : hue(aa) + '0.35)') : Theme.a('blue', 0.3);
                  g.fillRect(x + 1.5, y + 1, cw - 3, ch - 2);
                  if (i === pick && Lsel === 3) { g.strokeStyle = c.gold; g.lineWidth = 2.4; g.strokeRect(x + 1.5, y + 1, cw - 3, ch - 2); }
                });
                const fs = Math.min(13, ch * 0.62);
                p.labelPx(code + (aa ? '  ' + aa : ''), x + cw / 2, y + ch / 2, { size: fs, mono: true, align: 'center', color: c.ink });
              }
              const need = 21, have = N, ok = have >= need;
              p.labelPx('有 ' + have + ' 种　　需要 ' + need + ' 种（20 种氨基酸 + 终止）', p.W / 2, p.H - 15, { size: 12.5, align: 'center', color: ok ? c.green : c.accent });
            },
          });
          p.pointer({ down: (x, y) => {
            if (Lsel !== 3) return;
            const px = p.X(x), py = p.Y(y), cw = Math.min(110, p.W / 4), ch = (p.H - 42) / 16, x0 = (p.W - cw * 4) / 2;
            const col = Math.floor((px - x0) / cw), row = Math.floor((py - 8) / ch);
            if (col < 0 || col > 3 || row < 0 || row > 15) return;
            pick = Math.floor(row / 4) * 16 + col * 4 + (row % 4); upd();
          } });
          F.controls.append(W.seg([{ label: '1 个一组', value: 1 }, { label: '2 个一组', value: 2 }, { label: '3 个一组', value: 3 }], { value: Lsel, onChange: v => { Lsel = v; upd(); } }));
          F.setCaption('三个一组时，字母是氨基酸的单字母缩写，"*" 是终止。点一格，看它编码什么。');
          const ro = W.readouts(fig);
          const rN = W.readout('$4^L$', { parent: ro, color: 'blue', big: true });
          const rC = W.readout('选中的密码子', { parent: ro, color: 'gold' });
          const rA = W.readout('编码', { parent: ro });
          function upd() {
            rN.set(String(Math.pow(4, Lsel)));
            const code = BASES[Math.floor(pick / 16)] + BASES[Math.floor(pick / 4) % 4] + BASES[pick % 4];
            const same = [...AA].filter(ch => ch === AA[pick]).length;
            rC.set(Lsel === 3 ? code : '—');
            rA.set(Lsel === 3 ? AANAME[AA[pick]] + '（共 ' + same + ' 个）' : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 应用 · 游戏：围棋有多少种局面 ================= */
      {
        id: 'go', kind: 'world', tag: '游戏', title: '围棋有多少种局面',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const up = 3n ** 361n;
          U.paras(text, [
            '2016 年 3 月，AlphaGo 以 4:1 战胜李世乭。人们常说围棋难下，是因为"变化太多"。到底有多少？',
            '19×19 的棋盘有 361 个交叉点，每点空、黑、白三种：按乘法原理，最多 $3^{361}\\approx' + bigTex(up) + '$ 种摆法。',
            '可不是每种摆法都合法：一块棋没有"气"（相邻的空点），就得被提掉。2016 年 1 月，特罗姆普（John Tromp）等人用计算机算出了合法局面的精确数目：一个 171 位数，约 $2.08\\times10^{170}$，只占 $3^{361}$ 的 ' + PR.pct(GO19 / Number(up), 1) + ' 左右。',
            '作个对比：可观测宇宙里的原子，通常估计约 $10^{80}$ 个。',
            '右图每点随机取空、黑、白，摆一盘，查一查哪些棋子没有气。小棋盘可以拿模拟的合法比例，对照精确值。',
          ]);
          W.callout(text, { kind: 'note', title: '棋盘越大，越难合法', text: '合法的比例：2×2 约 ' + PR.pct(57 / 81) + '，3×3 约 ' + PR.pct(12675 / 19683) + '，5×5 约 ' + PR.pct(Number(GO_LEGAL[5]) / Math.pow(3, 25)) + '，19×19 只有约 ' + PR.pct(GO19 / Number(up), 1) + '。点越多，总有某块棋被围死的机会就越大。' });

          let n = 9, board = null, runs = 0, ok = 0;
          const r = PR.rng(361);
          const roll = () => { const b = new Int8Array(n * n); for (let i = 0; i < n * n; i++) b[i] = r.int(3); return b; };
          board = roll();
          let dead = deadStones(board, n);
          const F = W.figure(fig, { title: '随机摆一盘', legend: [['accent', '没有气的子']] });
          const p = new Plot(F.body, {
            xmin: -0.8, xmax: 9.8, ymin: -0.8, ymax: 9.8, height: 320, grid: false, axes: false, equal: true,
            draw(p) {
              const c = C(), s = 9 / Math.max(1, n - 1 || 1), off = n === 1 ? 4.5 : 0;
              const P = i => [off + (i % n) * (n > 1 ? s : 0), 9 - off - Math.floor(i / n) * (n > 1 ? s : 0)];
              p.rect(-0.75, -0.75, 10.5, 10.5, { fill: 'rgba(196,160,98,0.22)', stroke: false });
              for (let k = 0; k < n; k++) {
                const v = off + k * (n > 1 ? s : 0);
                p.seg(off, v, off + (n - 1) * s, v, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
                p.seg(v, off, v, off + (n - 1) * s, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              }
              const rad = Math.min(0.46 * s, 2.2);
              const dset = new Set(dead);
              for (let i = 0; i < n * n; i++) {
                if (!board[i]) continue;
                const [x, y] = P(i);
                p.circle(x, y, rad, { fill: board[i] === 1 ? '#15171c' : '#eceae4', color: dset.has(i) ? c.accent : Theme.a('ink2', 0.4), width: dset.has(i) ? 2.2 : 1, glow: false });
              }
            },
          });
          const simOne = k => { for (let t = 0; t < k; t++) { board = roll(); dead = deadStones(board, n); runs++; if (!dead.length) ok++; } upd(); };
          F.controls.append(W.seg([2, 3, 4, 5, 9, 13, 19].map(v => ({ label: v + '×' + v, value: v })), { value: n, onChange: v => { n = v; runs = ok = 0; board = roll(); dead = deadStones(board, n); upd(); } }));
          PR.simPanel(F.controls, { verb: '摆', steps: [1, 100, 10000], onStep: simOne, onReset: () => { runs = ok = 0; upd(); } });
          const ro = W.readouts(fig);
          const rU = W.readout('$3^{n^2}$', { parent: ro });
          const rE = W.readout('合法比例 · 精确', { parent: ro, color: 'blue' });
          const rS = W.readout('合法比例 · 模拟', { parent: ro, color: 'gold' });
          const rD = W.readout('这一盘', { parent: ro, color: 'accent' });
          function upd() {
            const tot = 3n ** BigInt(n * n);
            rU.set(bigTxt(tot));
            rE.set(GO_LEGAL[n] ? PR.pct(Number(GO_LEGAL[n]) / Number(tot), 1) : n === 19 ? '约 ' + PR.pct(GO19 / Number(tot), 1) : '—');
            rS.set(runs ? PR.pct(ok / runs, 1) + '（' + PR.big(runs) + ' 盘）' : '—');
            rD.set(dead.length ? dead.length + ' 子没气' : '合法');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 体育：为什么是 64 场 ================= */
      {
        id: 'worldcup', kind: 'world', tag: '体育', title: '为什么是 64 场',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2022 年卡塔尔世界杯，32 支球队一共踢了 64 场。这个数不看赛程，也能直接数出来。',
            '**小组赛**：8 个小组，每组 4 队，每两队踢一场。从 4 队里选 2 队：$\\binom42=6$ 场；8 组共 $8\\times6=48$ 场。',
            '**淘汰赛**：16 队进入淘汰赛。每场淘汰一队，打到只剩冠军，要淘汰 15 队，就是 15 场；再加一场三四名决赛，共 16 场。',
            '$48+16=64$。',
            '2026 年的世界杯扩到 48 队：12 个小组，每组 4 队，32 队进入淘汰赛。右图换成 2026 年的赛制，算一算一共多少场。',
          ]);
          W.callout(text, { kind: 'think', title: '两个数数的窍门', text: '单循环就是"握手问题"：$s$ 个人两两握手，$\\binom s2=\\frac{s(s-1)}2$ 次。淘汰赛不必画对阵图：$K$ 队决出冠军，恰好淘汰 $K-1$ 队。' });

          let g = 8, s = 4, K = 16, third = true;
          const F = W.figure(fig, { title: '小组循环 + 淘汰', legend: [['blue', '小组赛的一场'], ['gold', '淘汰赛的一场']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C();
              const cols = Math.min(g, 6), rows = Math.ceil(g / cols), gw = p.W / cols, gh = Math.min(86, p.H * 0.55 / rows);
              for (let k = 0; k < g; k++) {
                const cx = gw * (k % cols + 0.5), cy = 14 + gh * (Math.floor(k / cols) + 0.5), R = Math.min(gw, gh) * 0.36;
                const pts = U.range(s).map(i => [cx + R * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / s), cy + R * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / s)]);
                p.px(cx2 => {
                  cx2.strokeStyle = Theme.a('blue', 0.75); cx2.lineWidth = 1.2;
                  for (let i = 0; i < s; i++) for (let j = i + 1; j < s; j++) { cx2.beginPath(); cx2.moveTo(pts[i][0], pts[i][1]); cx2.lineTo(pts[j][0], pts[j][1]); cx2.stroke(); }
                  cx2.fillStyle = c.ink2;
                  pts.forEach(q => { cx2.beginPath(); cx2.arc(q[0], q[1], 2.6, 0, Math.PI * 2); cx2.fill(); });
                });
              }
              // 淘汰赛：从下往上的对阵树
              const top = 14 + gh * rows + 12, h = p.H - top - 8, lv = Math.round(Math.log2(K));
              p.px(cx2 => {
                cx2.strokeStyle = Theme.a('gold', 0.85); cx2.lineWidth = 1.3;
                for (let l = 0; l < lv; l++) {
                  const m = K >> (l + 1), y0 = top + h - (l / lv) * h, y1 = top + h - ((l + 1) / lv) * h;
                  for (let i = 0; i < m; i++) {
                    const xa = p.W * (2 * i + 0.5) / (2 * m) , xb = p.W * (2 * i + 1.5) / (2 * m), xm = (xa + xb) / 2;
                    const ya = y0, yb = y0;
                    cx2.beginPath(); cx2.moveTo(xa, ya); cx2.lineTo(xa, (y0 + y1) / 2); cx2.lineTo(xb, (y0 + y1) / 2); cx2.lineTo(xb, yb);
                    cx2.moveTo(xm, (y0 + y1) / 2); cx2.lineTo(xm, y1); cx2.stroke();
                  }
                }
              });
            },
          });
          const sG = W.slider({ label: '小组数', min: 1, max: 16, step: 1, value: g, onInput: v => { g = Math.round(v); upd(); } });
          const sS = W.slider({ label: '每组队数', min: 2, max: 6, step: 1, value: s, onInput: v => { s = Math.round(v); upd(); } });
          const sK = W.slider({ label: '淘汰赛队数', min: 1, max: 5, step: 1, value: Math.log2(K), fmt: v => String(Math.pow(2, Math.round(v))), onInput: v => { K = Math.pow(2, Math.round(v)); upd(); } });
          F.controls.append(sG, sS, sK,
            W.btn('2022 年', () => { g = 8; s = 4; K = 16; sG.value = g; sS.value = s; sK.value = 4; upd(); }, { small: true, kind: 'quiet' }),
            W.btn('2026 年', () => { g = 12; s = 4; K = 32; sG.value = g; sS.value = s; sK.value = 5; upd(); }, { small: true, kind: 'quiet' }));
          F.setCaption('都算上三四名决赛。淘汰赛的队数要不多于参赛队数。');
          const ro = W.readouts(fig);
          const rG = W.readout('小组赛', { parent: ro, color: 'blue' });
          const rK = W.readout('淘汰赛', { parent: ro, color: 'gold' });
          const rT = W.readout('一共', { parent: ro, big: true });
          function upd() {
            const gm = g * PR.Cn(s, 2), km = K - 1 + (third && K >= 4 ? 1 : 0);
            rG.set(g + ' × ' + PR.Cn(s, 2) + ' = ' + gm); rK.set((K - 1) + (third && K >= 4 ? ' + 1' : '') + ' = ' + km);
            rT.set(g * s < K ? '队不够' : String(gm + km));
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用 · 科学方法：品茶的女士 ================= */
      {
        id: 'tea', kind: 'world', tag: '科学方法', title: '品茶的女士',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const h = k => PR.hyper(8, 4, 4, k);
          U.paras(text, [
            '据说 20 世纪 20 年代的剑桥，一位女士说她尝得出一杯奶茶是先倒的茶还是先倒的奶。统计学家费希尔后来在《实验设计》（1935）里，把它写成了一个实验的范例。',
            '8 杯茶，4 杯先倒奶、4 杯先倒茶，随机排好让她尝；告诉她各有 4 杯，请她挑出先倒奶的那 4 杯。',
            '如果她其实尝不出来、纯靠猜，全挑对的概率是多少？从 8 杯里挑 4 杯有 $\\binom84=70$ 种挑法，只有 1 种全对：$1/70\\approx' + PR.pctTex(1 / 70, 1) + '$。',
            '恰好挑对 3 杯呢？从 4 杯"奶先"里挑对 3 杯、从 4 杯"茶先"里错挑 1 杯：$\\binom43\\binom41=16$ 种，概率 $16/70\\approx' + PR.pctTex(16 / 70, 0) + '$——靠猜也常常碰上，不能算数。',
          ]);
          W.callout(text, { kind: 'world', title: '显著性检验的雏形', text: '先假定"她只是在猜"，用计数算出全对有多难；难到 1/70 这种程度，我们才愿意相信她真有本事。卷五会把这套想法讲完整。' });

          /* 图一：你来挑 */
          const r = PR.rng(1935);
          let truth = [], chosen = [], shown = false;
          const newRound = () => { truth = r.shuffle(U.range(8)).slice(0, 4); chosen = []; shown = false; };
          newRound();
          const F = W.figure(fig, { title: '你来挑：哪 4 杯先倒的奶', legend: [['gold', '你挑的'], ['green', '真是奶先']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 8, ymin: 0, ymax: 2, height: 130, grid: false, axes: false,
            draw(p) {
              const c = C();
              for (let i = 0; i < 8; i++) {
                const x = i + 0.5, on = chosen.includes(i), milk = truth.includes(i);
                p.rect(x - 0.3, 0.45, 0.6, 0.9, { fill: 'rgba(200,160,110,0.55)', color: on ? c.gold : Theme.a('ink2', 0.5), width: on ? 2.6 : 1, glow: false });
                p.arc(x + 0.3, 0.9, 0.16, -Math.PI / 2, Math.PI / 2, { color: Theme.a('ink2', 0.6), width: 1.4 });
                if (shown) p.label(milk ? '奶先' : '茶先', x, 1.65, { size: 12, align: 'center', color: milk ? c.green : c.muted, weight: '600' });
                p.label(String(i + 1), x, 0.2, { size: 11, num: true, align: 'center', color: c.muted });
              }
            },
          });
          p.pointer({ down: x => {
            if (shown) return;
            const i = Math.floor(x); if (i < 0 || i > 7) return;
            const k = chosen.indexOf(i);
            if (k >= 0) chosen.splice(k, 1); else if (chosen.length < 4) chosen.push(i);
            upd();
          } });
          const bR = W.btn('揭晓', () => { if (chosen.length < 4) { ctx.toast('先挑满 4 杯'); return; } shown = true; upd(); }, { small: true, kind: 'primary' });
          F.controls.append(bR, W.btn('再来一轮', () => { newRound(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rC = W.readout('挑对了', { parent: ro, color: 'green' });
          const rP = W.readout('纯靠猜，挑对这么多的概率', { parent: ro });

          /* 图二：纯靠猜的人 */
          let cnt = [0, 0, 0, 0, 0], runs = 0;
          const r2 = PR.rng(70);
          const F2 = W.figure(fig, { title: '纯靠猜：挑对几杯', legend: [['blue', '理论 $\\binom4k\\binom4{4-k}/70$'], ['gold', '模拟']] });
          const p2 = new Plot(F2.body, {
            xmin: -0.7, xmax: 4.7, ymin: -0.06, ymax: 0.6, height: 220, grid: true, xlabel: '挑对几杯', ylabel: '', xstep: 1, ystep: 0.1,
            draw(p) {
              PR.bars(p, { xs: [0, 1, 2, 3, 4], theory: [0, 1, 2, 3, 4].map(h), sample: runs ? cnt.map(v => v / runs) : null, highlight: i => i === 4 });
            },
          });
          PR.simPanel(F2.controls, {
            verb: '猜', steps: [1, 10, 100, 10000],
            onStep: k => { for (let t = 0; t < k; t++) { const tr = r2.shuffle(U.range(8)).slice(0, 4), gs = r2.shuffle(U.range(8)).slice(0, 4); cnt[gs.filter(x => tr.includes(x)).length]++; runs++; } upd2(); },
            onReset: () => { cnt = [0, 0, 0, 0, 0]; runs = 0; upd2(); },
          });
          const ro2 = W.readouts(fig);
          const rA = W.readout('全对 · 理论', { parent: ro2, color: 'blue' });
          const rF = W.readout('全对 · 模拟', { parent: ro2, color: 'gold' });
          rA.set('1/70 ≈ ' + PR.pct(1 / 70, 1));
          function upd() {
            const k = chosen.filter(x => truth.includes(x)).length;
            rC.set(shown ? k + ' / 4' : (chosen.length + ' 杯已挑'));
            let tail = 0; for (let j = k; j <= 4; j++) tail += h(j);
            const [fa, fb] = PR.frac(Math.round(tail * 70), 70);
            rP.set(shown ? fa + '/' + fb + ' ≈ ' + PR.pct(tail, 1) : '—');
            p.request();
          }
          function upd2() { rF.set(runs ? PR.pct(cnt[4] / runs, 1) + '（' + PR.big(runs) + ' 次）' : '—'); p2.request(); }
          upd(); upd2();
        },
      },

      /* ================= 13 趣题：横平竖直的街道 ================= */
      {
        id: 'paths', kind: 'puzzle', title: '横平竖直的街道',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一座城市的街道横平竖直。从左下角走到右上角，只许向右或向上，一共有多少条最短路线？',
            '先在右图上试几次"随机走一条"。路线五花八门，可每一条都是一串"右"和"上"：向右 $m$ 步，向上 $n$ 步，一共 $m+n$ 步。',
          ]);
          W.reveal(text, {
            label: '想好了，看答案',
            text: [
              '一条路线，完全由"哪几步向上"决定。所以答案是从 $m+n$ 步里选出向上的 $n$ 步：$$\\binom{m+n}{n}.$$',
              '另一种数法：走到某个路口，最后一步要么从左边来，要么从下边来。所以**到这个路口的路线数 = 左边路口的 + 下边路口的**。右图每个路口上的数就是这样一格一格加出来的——这正是下一幕杨辉三角的规则。',
            ],
          });

          let m = 6, n = 4, path = null;
          const r = PR.rng(6464);
          const F = W.figure(fig, { title: '只许向右、向上', legend: [['blue', '到这个路口的路线数'], ['accent', '随机走的一条'], ['gold', '终点']] });
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 8.6, ymin: -0.6, ymax: 6.6, height: 320, grid: false, axes: false, equal: true,
            draw(p) {
              const c = C();
              for (let i = 0; i <= 8; i++) p.seg(i, 0, i, 6, { color: Theme.a('ink2', i <= m ? 0.45 : 0.15), width: 1, glow: false });
              for (let j = 0; j <= 6; j++) p.seg(0, j, 8, j, { color: Theme.a('ink2', j <= n ? 0.45 : 0.15), width: 1, glow: false });
              p.rect(0, 0, m, n, { fill: Theme.a('blue', 0.07), stroke: false });
              if (path) {
                const pts = [[0, 0]]; let x = 0, y = 0;
                path.forEach(s => { if (s) y++; else x++; pts.push([x, y]); });
                p.path(pts, { color: c.accent, width: 3.4 });
              }
              const fs = Math.max(9, Math.min(12, p.sx(1) * 0.3));
              for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
                p.label(PR.big(PR.C(i + j, j)), i, j, { size: fs, mono: true, align: 'center', color: c.blue, bg: true });
              }
              p.dot(0, 0, { r: 5, color: c.ink2 });
            },
          });
          p.handle({ get: () => [m, n], color: 'gold', set: (x, y) => { const a = U.clamp(Math.round(x), 1, 8), b = U.clamp(Math.round(y), 1, 6); if (a !== m || b !== n) { m = a; n = b; path = null; upd(); } } });
          F.controls.append(W.btn('随机走一条', () => { const ups = new Set(r.shuffle(U.range(m + n)).slice(0, n)); path = U.range(m + n).map(i => ups.has(i)); upd(); }, { small: true, kind: 'primary' }));
          F.setCaption('拖动金色的终点。路口上的数 = 左边 + 下边。');
          const ro = W.readouts(fig);
          const rC = W.readout('$\\binom{m+n}{n}$', { parent: ro, color: 'blue', big: true });
          const rP = W.readout('这一条', { parent: ro, color: 'accent' });
          function upd() {
            rC.set(PR.big(PR.C(m + n, n)) + '（' + m + ' 右 ' + n + ' 上）');
            rP.set(path ? path.map(u => (u ? '↑' : '→')).join('') : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 14 应用 · 历史：杨辉三角 ================= */
      {
        id: 'yanghui', kind: 'world', tag: '历史', title: '杨辉三角',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '把组合数一行一行排起来：第 $n$ 行是 $\\binom n0,\\binom n1,\\dots,\\binom nn$。每个数等于它肩上两个数之和，两边都是 1。',
            '北宋的贾宪（11 世纪）画过一张"开方作法本源图"，用它来求高次方根；南宋杨辉在 1261 年的《详解九章算法》里引录了这张图，注明出自贾宪。所以它在中国叫**杨辉三角**，也叫贾宪三角。1303 年，朱世杰《四元玉鉴》里的"古法七乘方图"画到了第 8 行。',
            '在欧洲，帕斯卡 1654 年写成《论算术三角形》（1665 年出版），系统地证明了它的许多性质，还用它回答"赌局中断，赌注怎么分"——那是第三章的故事。',
            '右图点任意一个数，看它肩上的两个数；切换成"奇偶"，把奇数涂亮，行数调大：会冒出一个分形图案（谢尔宾斯基三角形）。',
          ]);
          W.callout(text, { kind: 'think', title: '每一行之和', text: '第 $n$ 行的数加起来是 $2^n$：$1+4+6+4+1=16$。为什么？证明幕会讲。' });

          let N = 8, sel = [5, 2], mode = 'num';
          const F = W.figure(fig, { title: '杨辉三角', legend: [['blue', '组合数'], ['accent', '选中'], ['gold', '肩上两数']] });
          const pos = (r, k) => [k - r / 2, -r];
          const p = new Plot(F.body, {
            xmin: -5, xmax: 5, ymin: -9, ymax: 0.7, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), cell = Math.min(p.sx(1), p.sy(1));
              const big = mode === 'num' && cell >= 22;
              for (let r = 0; r <= N; r++) for (let k = 0; k <= r; k++) {
                const [x, y] = pos(r, k), v = PR.C(r, k);
                const isSel = r === sel[0] && k === sel[1], isSh = r === sel[0] - 1 && (k === sel[1] || k === sel[1] - 1);
                if (mode === 'odd') {
                  const odd = v % 2n === 1n;
                  p.circle(x, y, 0.42, { fill: odd ? Theme.a(isSel ? 'accent' : 'violet', 0.85) : Theme.a('ink2', 0.08), stroke: false });
                } else {
                  const col = isSel ? c.accent : isSh ? c.gold : c.blue;
                  if (big) p.label(PR.big(v), x, y, { size: Math.min(14, cell * 0.42), mono: true, align: 'center', color: col, weight: isSel || isSh ? '700' : '500' });
                  else p.circle(x, y, 0.32, { fill: Theme.a(isSel ? 'accent' : isSh ? 'gold' : 'blue', 0.7), stroke: false });
                }
                if (isSh && mode === 'num') p.arrow(x, y - 0.22, x + (k === sel[1] ? -0.36 : 0.36), y - 0.72, { color: c.gold, width: 1.4, head: 6, glow: false });
              }
            },
          });
          const fit = () => { p.setView(-N / 2 - 1, N / 2 + 1, -N - 0.7, 0.7); };
          p.pointer({ down: (x, y) => { const r = U.clamp(Math.round(-y), 0, N), k = U.clamp(Math.round(x + r / 2), 0, r); sel = [r, k]; upd(); } });
          const sl = W.slider({ label: '行数', min: 4, max: 32, step: 1, value: N, onInput: v => { N = Math.round(v); if (sel[0] > N) sel = [N, Math.min(sel[1], N)]; fit(); upd(); } });
          F.controls.append(sl, W.seg([{ label: '数字', value: 'num' }, { label: '奇偶', value: 'odd' }], { value: mode, onChange: v => { mode = v; upd(); } }));
          F.setCaption('行数多了，数字写不下，就只画圆点。');
          const ro = W.readouts(fig);
          const rS = W.readout('选中', { parent: ro, color: 'accent' });
          const rH = W.readout('肩上两数', { parent: ro, color: 'gold' });
          const rR = W.readout('这一行之和', { parent: ro, color: 'blue' });
          function upd() {
            const [r, k] = sel;
            rS.set('C(' + r + ',' + k + ') = ' + bigTxt(PR.C(r, k)));
            rH.set(r === 0 ? '—' : bigTxt(PR.C(r - 1, k - 1)) + ' + ' + bigTxt(PR.C(r - 1, k)));
            rR.set('2' + sup(r) + ' = ' + bigTxt(2n ** BigInt(r)));
            p.request();
          }
          fit(); upd();
        },
      },

      /* ================= 15 证明：组合数的三个结论 ================= */
      {
        id: 'pascalproof', kind: 'proof', title: '组合数的三个结论',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么它们成立', text: '前几幕用到了三件事：$\\binom nk=\\frac{n!}{k!(n-k)!}$；杨辉三角的"肩上相加"；$(a+b)^n$ 的系数是组合数。它们都可以只靠**数数**证明：同一堆东西，用两种方法数，结果必然相等。' });
          let n = 5, k = 2, p = null;
          U.paras(text, [
            '**一、公式。**把 $n$ 个元素排成一排，有 $n!$ 种。换个数法：先定下排在前 $k$ 位的是哪一组（$\\binom nk$ 种），再把这 $k$ 个排好（$k!$ 种），剩下的 $n-k$ 个排好（$(n-k)!$ 种）。乘法原理：$n!=\\binom nk\\,k!\\,(n-k)!$，两边除以 $k!(n-k)!$ 即得。',
            '**二、帕斯卡法则。**盯住最后一个元素 $n$（右图朱色那一列）。$k$ 元子集分两类：含 $n$ 的，还要从其余 $n-1$ 个里选 $k-1$ 个；不含 $n$ 的，从其余 $n-1$ 个里选 $k$ 个。两类不重不漏：',
            '$$\\binom nk=\\binom{n-1}{k-1}+\\binom{n-1}{k}.$$',
          ]);
          W.steps(text, [
            '**三、二项式定理。**$(a+b)^n$ 是 $n$ 个 $(a+b)$ 相乘。展开时，每个括号各出一个 $a$ 或一个 $b$，乘起来是一项：按乘法原理一共 $2^n$ 项。',
            '其中等于 $a^{n-k}b^k$ 的项，恰好对应"在 $n$ 个括号里选 $k$ 个出 $b$"：$\\binom nk$ 种。合并同类项：$$(a+b)^n=\\sum_{k=0}^{n}\\binom nk a^{n-k}b^k.$$',
            '令 $a=b=1$：$\\binom n0+\\binom n1+\\cdots+\\binom nn=2^n$。这也是"两种数法"：$n$ 元集合的子集，按大小分类来数是左边；每个元素"要或不要"逐个决定，是 $2^n$ 个。',
          ], { onDone: () => ctx.award('o2-binom') });
          W.qed(text);

          const F = W.figure(fig, { title: '$k$ 元子集，按"含不含 $n$"分两堆', legend: [['accent', '元素 $n$'], ['blue', '选中的元素'], ['green', '含 $n$'], ['gold', '不含 $n$']] });
          p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), all = combos(n, k);
              const withN = all.filter(s => s.includes(n - 1)), without = all.filter(s => !s.includes(n - 1));
              const half = p.W / 2, top = 30, rows = Math.max(withN.length, without.length, 1);
              const rh = Math.min(26, (p.H - top - 6) / rows), dx = Math.min(24, (half - 30) / n);
              const block = (list, x0, col, title) => {
                p.labelPx(title + '：' + list.length, x0 + half / 2, 14, { size: 12.5, align: 'center', color: col, weight: '600' });
                list.forEach((s, j) => {
                  const y = top + rh * (j + 0.5), xs = x0 + (half - dx * n) / 2;
                  p.px(g => { g.fillStyle = Theme.a(col === c.green ? 'green' : 'gold', 0.08); g.fillRect(xs - 6, y - rh / 2 + 1, dx * n + 12, rh - 2); });
                  for (let i = 0; i < n; i++) {
                    const on = s.includes(i), last = i === n - 1;
                    p.px(g => {
                      g.beginPath(); g.arc(xs + dx * (i + 0.5), y, Math.min(dx, rh) * 0.3, 0, Math.PI * 2);
                      if (on) { g.fillStyle = last ? c.accent : c.blue; g.fill(); }
                      else { g.strokeStyle = Theme.a(last ? 'accent' : 'ink2', 0.45); g.lineWidth = 1; g.stroke(); }
                    });
                  }
                });
              };
              block(withN, 0, c.green, '含 n');
              block(without, half, c.gold, '不含 n');
              p.px(g => { g.strokeStyle = Theme.a('ink2', 0.3); g.beginPath(); g.moveTo(half, 6); g.lineTo(half, p.H - 6); g.stroke(); });
            },
          });
          const sN = W.slider({ label: '$n$', min: 2, max: 6, step: 1, value: n, onInput: v => { n = Math.round(v); if (k > n) { k = n; sK.value = k; } upd(); } });
          const sK = W.slider({ label: '$k$', min: 0, max: 6, step: 1, value: k, onInput: v => { k = Math.min(n, Math.round(v)); sK.value = k; upd(); } });
          F.controls.append(sN, sK);
          const ro = W.readouts(fig);
          const rA = W.readout('$\\binom nk$', { parent: ro, color: 'blue', big: true });
          const rB = W.readout('$\\binom{n-1}{k-1}$ 含 $n$', { parent: ro, color: 'green' });
          const rC = W.readout('$\\binom{n-1}{k}$ 不含 $n$', { parent: ro, color: 'gold' });
          function upd() {
            rA.set(String(PR.Cn(n, k))); rB.set(String(PR.Cn(n - 1, k - 1))); rC.set(String(PR.Cn(n - 1, k)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 高观点：n! 有多大 ================= */
      {
        id: 'stirling', kind: 'deep', title: '$n!$ 有多大',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const lnFact = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
          const lnSt = n => 0.5 * Math.log(2 * Math.PI * n) + n * (Math.log(n) - 1);
          const ratio = n => Math.exp(lnFact(n) - lnSt(n));
          const st52 = Math.exp(lnSt(52));
          U.paras(text, [
            '$n!$ 比任何 $a^n$ 长得都快：乘到后面，每次乘的数都比 $a$ 大。它到底有多大？',
            '18 世纪 30 年代，棣莫弗找到了 $n!$ 的近似形状，斯特林算出了其中的常数 $\\sqrt{2\\pi}$：',
          ]);
          W.keybox(text, { title: '斯特林公式', tex: 'n!\\approx\\sqrt{2\\pi n}\\left(\\frac ne\\right)^n', note: '"≈"的意思是两边之比趋于 1：相对误差约为 $\\frac1{12n}$。' });
          U.paras(text, [
            '估一估 $52!$：$\\sqrt{104\\pi}\\,(52/e)^{52}\\approx' + PR.sci(st52) + '$，精确值是 $' + bigTex(PR.fact(52)) + '$，差约 ' + PR.pct(ratio(52) - 1, 2) + '。',
            '它的一个用处：$\\binom{2n}{n}\\approx\\frac{4^n}{\\sqrt{\\pi n}}$。抛 $2n$ 次硬币恰好一半正面的概率 $\\binom{2n}n/4^n\\approx1/\\sqrt{\\pi n}$：抛 100 次恰好 50 次正面，只有约 ' + PR.pct(PR.Cn(100, 50) / Math.pow(2, 100), 1) + '。',
            '公式里同时出现了 $\\pi$ 和 $e$。$\\pi$ 是从钟形曲线下的面积 $\\sqrt\\pi$ 来的——《瞬息》卷二算过那块面积；本书卷三、卷五还会和它重逢。',
          ]);

          let n = 10;
          const F = W.figure(fig, { title: '$n!$ ÷ 斯特林近似', legend: [['blue', '比值'], ['violet', '$1+\\frac1{12n}$'], ['accent', '当前 $n$']] });
          const p = new Plot(F.body, {
            xmin: -2, xmax: 42, ymin: 0.995, ymax: 1.09, height: 280, grid: true, xlabel: 'n', ylabel: '', xstep: 10, ystep: 0.02,
            yfmt: v => U.fmt(v, 2),
            draw(p) {
              const c = C();
              p.hline(1, { color: Theme.a('ink2', 0.6) });
              p.fn(x => 1 + 1 / (12 * x), { from: 0.8, color: c.violet, width: 1.6, dash: [5, 4] });
              for (let k = 1; k <= 40; k++) p.dot(k, ratio(k), { r: k === n ? 5.5 : 3, color: k === n ? c.accent : c.blue, glow: k === n });
            },
          });
          const sl = W.slider({ label: '$n$', min: 1, max: 40, step: 1, value: n, color: 'accent', onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(sl);
          const ro = W.readouts(fig);
          const rF = W.readout('$n!$', { parent: ro, color: 'blue' });
          const rS = W.readout('斯特林近似', { parent: ro });
          const rR = W.readout('比值', { parent: ro, color: 'accent', big: true });
          function upd() {
            rF.set(bigTxt(PR.fact(n), 3));
            const s = Math.exp(lnSt(n));
            rS.set(s < 100 ? U.fmt(s, 3) : s < 1e12 ? PR.big(Math.round(s)) : sciTxt(s, 3));
            rR.set(U.fmt(ratio(n), 5, { fixed: true }));
            p.request();
          }
          upd();
        },
      },

      /* ================= 17 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '数一数', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：乘法原理、排列、组合、二项式定理、生日问题，最后回到一千篇作文。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const bd3 = 1 - 365 * 364 * 363 / Math.pow(365, 3);
          const QS = [
            { kind: 'num', ans: 10000, q: '手机锁屏用 4 位数字密码（每位 0–9，可以重复）。一共有多少种？', hint: '4 步，每步 10 种。', ansTex: '10\\,000', sol: '$10\\times10\\times10\\times10=10^4=10\\,000$。' },
            { kind: 'mc', q: '5 位同学站成一排拍照，有几种站法？', opts: ['25', '120', '3125', '60'], answer: 1, explain: '$5!=5\\times4\\times3\\times2\\times1=120$。3125 是 $5^5$——允许重复时才对。' },
            { kind: 'num', ans: 120, q: '从 10 名志愿者里选 3 人组成一个小组（不分职务），有几种选法？', hint: '先按排列数 $A_{10}^3$，再除以 $3!$。', ansTex: '120', sol: '$\\binom{10}3=\\frac{10\\times9\\times8}{3\\times2\\times1}=120$。' },
            { kind: 'mc', q: '$(a+b)^5$ 展开后，$a^2b^3$ 的系数是多少？', opts: ['5', '10', '15', '20'], answer: 1, explain: '在 5 个括号里选 3 个出 $b$：$\\binom53=10$。杨辉三角第 5 行：1 5 10 10 5 1。' },
            { kind: 'num', ans: bd3, tol: 0.0006, q: '3 个人的生日（365 天等可能），**至少两人同一天**的概率是多少？（写成小数，精确到 0.001）', hint: '先算"三人都不同"：$\\frac{365\\times364\\times363}{365^3}$，再用 1 减。', ansTex: U.fmt(bd3, 4), sol: '$1-\\frac{365\\times364\\times363}{365^3}\\approx' + U.fmt(bd3, 4) + '$，不到 1%。' },
            { kind: 'num', ans: 107, q: '1000 篇作文里一成是 AI 写的。检测器检出 26%、误报 9%。被标记的作文一共几篇？', hint: 'AI 写的 100 篇里被标记 26 篇；人写的 900 篇里被误报多少篇？', ansTex: '107', sol: '$100\\times26\\%+900\\times9\\%=26+81=107$ 篇。其中 AI 写的只有 26 篇。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0, xmax: 10, ymin: 0, ymax: 6, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C();
              if (qi === 0) {
                for (let i = 0; i < 4; i++) {
                  const x = 1.6 + i * 2.3;
                  p.rect(x - 0.8, 2.4, 1.6, 2, { fill: Theme.a('blue', 0.18), color: c.blue, width: 1.4, glow: false });
                  p.label(shown ? '10' : '?', x, 3.4, { size: 20, mono: true, align: 'center', color: c.ink });
                  p.label('0–9', x, 1.8, { size: 12, align: 'center', color: c.muted });
                  if (i < 3) p.label('×', x + 1.15, 3.4, { size: 16, align: 'center', color: c.muted });
                }
              } else if (qi === 1) {
                for (let i = 0; i < 5; i++) {
                  const x = 1.4 + i * 1.8;
                  p.dot(x, 3.8, { r: 14, color: c.blue });
                  p.label(shown ? String(5 - i) : '?', x, 2.4, { size: 16, mono: true, align: 'center', color: c.ink2 });
                }
                if (shown) p.label('5 × 4 × 3 × 2 × 1 = 120', 5, 1.2, { size: 15, mono: true, align: 'center', color: c.accent });
              } else if (qi === 2) {
                for (let i = 0; i < 10; i++) {
                  const x = 1 + (i % 5) * 2, y = i < 5 ? 4 : 2.2, on = shown && [1, 4, 7].includes(i);
                  p.dot(x, y, { r: 12, color: on ? c.accent : Theme.a('blue', 0.7), glow: on });
                }
              } else if (qi === 3) {
                for (let r = 0; r <= 5; r++) for (let k = 0; k <= r; k++) {
                  const on = shown && r === 5 && k === 3;
                  p.label(String(PR.Cn(r, k)), 5 + (k - r / 2) * 1.2, 5.4 - r * 0.95, { size: 16, mono: true, align: 'center', color: on ? c.accent : c.blue, weight: on ? '700' : '500' });
                }
              } else if (qi === 4) {
                ['365', '364', '363'].forEach((s, i) => {
                  const x = 2.5 + i * 2.5;
                  p.dot(x, 4, { r: 14, color: c.blue });
                  p.label(shown ? s + ' 种' : '?', x, 2.5, { size: 14, mono: true, align: 'center', color: c.ink2 });
                });
                if (shown) p.label('都不同：' + U.fmt(1 - bd3, 4), 5, 1.2, { size: 14, mono: true, align: 'center', color: c.accent });
              } else {
                PR.people(p, { n: 1000, cols: 40, x0: 0.3, x1: 9.7, y0: 0.3, y1: 5.7, color: i => (i < 100 ? c.accent : Theme.a('blue', 0.7)), ring: i => (shown && (i < 26 || (i >= 100 && i < 181)) ? c.green : null) });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function sync() { info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; sync(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'cnt-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol != null ? qq.tol : 0.5, placeholder: '输入一个数',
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
            shown = true;
            const qq = QS[i], els = [];
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            sync();
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '分步相乘、去掉次序就除、反过来数补集——三个窍门都用熟了。' : '记住三句话：分步相乘；不计次序就除以 $k!$；"至少一个"难数时，反过来数"一个都没有"。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 18 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：52 与 72',
        render(body, ctx) {
          const fa = Math.round(200 * PR.DET.tpr), fh = Math.round(800 * PR.DET.fpr);
          Book.milestone(body, ctx, {
            text: [
              '这一章学会了数数：分步相乘，不许重复时乘数递减，不计次序时除以 $k!$。',
              '回到终极问题。取 1000 篇作文，两成用了 AI：被标记的 AI 作文 $1000\\times20\\%\\times26\\%=' + fa + '$ 篇，被误报的人写作文 $1000\\times80\\%\\times9\\%=' + fh + '$ 篇。',
              '红灯亮了的 ' + (fa + fh) + ' 篇里，{a|' + fa + '} 篇是 AI 写的，{p|' + fh + '} 篇是人写的。四个格子，都是整数。下一章，把"数个数"变成"算概率"。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v1'); },
            notes: [
              '**乘法原理**：分步完成，每步的选法数相乘；分类时相加。8 位、62 种字符的密码有 $62^8\\approx2.18\\times10^{14}$ 种。',
              '**排列**：$A_n^k=n(n-1)\\cdots(n-k+1)$，$n!$。一副牌 $52!\\approx8.07\\times10^{67}$ 种顺序。',
              '**组合**：$\\binom nk=\\frac{n!}{k!(n-k)!}$，每一组被排列数了 $k!$ 次。双色球一等奖 $\\binom{33}6\\times16=17\\,721\\,088$ 分之一。',
              '**补集**：生日问题先数"人人都不同"，23 人时"有人同一天"已过半；$n$ 位哈希约 $2^{n/2}$ 次就会碰撞。',
              '**杨辉三角与二项式定理**：$\\binom nk=\\binom{n-1}{k-1}+\\binom{n-1}{k}$，$(a+b)^n=\\sum\\binom nk a^{n-k}b^k$，每行之和 $2^n$。贾宪、杨辉（1261）、帕斯卡（1654）。',
              '**两种数法**：同一堆东西换个方法数，结果相等——本章的证明都是这样来的。',
              '**自然频率**：1000 篇作文里，被标记的 AI 作文 ' + fa + ' 篇、人写作文 ' + fh + ' 篇。',
            ],
            next: '下一章：等可能。会数数，就能算"符合的种数 ÷ 全部种数"——可前提是每种结果等可能。1654 年，一场没下完的赌局，让帕斯卡和费马想清楚了这件事。',
          });
        },
      },
    ],
  });
})();
