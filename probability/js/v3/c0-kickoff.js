/* =========================================================
   《偶然》卷三 · 序章 开球（终极问题）
   ---------------------------------------------------------
   幕表：
     1 final       · story · 2022 年 12 月 18 日（120 分钟的时间轴：6 个进球按维基百科决赛页面的时刻点亮；
                             拖动金色游标或"播放"；下方是两队的累计进球阶梯；最后是点球 4:2）
     2 guess       · play  · 你会怎么猜（两次 PR.guess：v3.kickoff.33（defer，终章揭晓：λ = 1.3125 的独立泊松下
                             90 分钟 3:3 的概率，实时算）、v3.kickoff.zero（64 场里 90 分钟 0:0 有几场，真值由 PR3.WC2022
                             实时数出 = 8，本幕揭晓）；右图：64 场的比分格，锁定后翻开）
     3 sixtyfour   · play  · 模拟 64 场（每队每场按 λ = 1.3125 的泊松抽进球；真实的一届（金）与模拟的一届（蓝）并排，
                             "再踢一届"换种子；第二张图：PR3.batch 批量模拟一千届，看总进球、平局、0:0 落在哪里）
     4 bortkiewicz · story · 一百多年前的马蹄（博尔特基耶维奇 1898：10 个军团 × 20 年 = 200 个"军团·年"，
                             109、65、22、3、1；λ 滑块与泊松预测；切换到 2022 年的进球：同一个形状）
     5 route       · story · 路线图（Book.quest；授卡 d0-q）
   公式卡：d0-q（终极问题）
   直觉记录：
     v3.kickoff.33   ：两队每队每场平均进 1.3125 球、互不影响，90 分钟恰好 3:3 的概率；truth = pois(λ,3)²（实时算，约 1.03%），
                       defer，终章 final 用 PR.reveal 揭晓
     v3.kickoff.zero ：2022 年 64 场里 90 分钟 0:0 的场数；truth = 8（由 PR3.WC2022 实时数），本幕揭晓
   色彩：真实数据、读者的猜测 金；理论 / 泊松预测 / 模拟的一届（sixtyfour 一幕按规格用蓝）蓝；
         阿根廷 / 焦点（0:0）朱；法国 绿；平局 紫。
   数据来源：维基百科"2022 FIFA World Cup final"（进球时刻、观众人数）与 2022 年世界杯各小组、淘汰赛页面（PR3.WC2022）。
   规格见 ouran/VOLUME3.md 第六节。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({
    id: 'd0-q', chapter: 'kickoff', name: '终极问题',
    formula: 'P(\\cA{3}{:}\\cB{3})=\\,?',
    desc: '2022 年世界杯决赛，阿根廷与法国 90 分钟 2:2、加时后 3:3，点球 4:2。足球比分能用概率算出来吗？这样的决赛有多罕见？到终章，你会用两队的强度、比分矩阵、加时与点球大战把它算出来。',
  });

  /* ---------- 小工具 ---------- */
  const P = md => el('p', { html: U.md(md) });
  /** 互动之后追加的段落交给导演；items 可以是 md 字符串或元素 */
  const more = (ctx, parent, items) => {
    const els = items.map(x => (typeof x === 'string' ? P(x) : x));
    if (!ctx.more(els)) els.forEach(e => parent.appendChild(e));
  };
  /** 猜测 + 揭晓段落：首次锁定交给导演（ctx.more）；从存档恢复时直接接在猜测框后面（只出现一次） */
  function guessThen(parent, ctx, o, reveal) {
    let restored = false;
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, r) => { if (r) restored = true; else more(ctx, parent, reveal(v)); if (o.after) o.after(v, r); },
    }));
    if (restored) reveal(g.value).forEach(x => parent.appendChild(typeof x === 'string' ? P(x) : x));
    return g;
  }
  /** 画布上用像素坐标（y 向上）作图：每次 draw 开头调用 */
  const pix = p => p.camera(0, p.W, 0, p.H);

  const LAM = () => PR3.lambda();
  const DATA = PR3.WC2022;
  const isZZ = m => m.x === 0 && m.y === 0;
  const ZH = {
    'Qatar': '卡塔尔', 'Ecuador': '厄瓜多尔', 'Senegal': '塞内加尔', 'Netherlands': '荷兰', 'England': '英格兰', 'Iran': '伊朗',
    'United States': '美国', 'Wales': '威尔士', 'Argentina': '阿根廷', 'Saudi Arabia': '沙特阿拉伯', 'Mexico': '墨西哥', 'Poland': '波兰',
    'Denmark': '丹麦', 'Tunisia': '突尼斯', 'France': '法国', 'Australia': '澳大利亚', 'Germany': '德国', 'Japan': '日本', 'Spain': '西班牙',
    'Costa Rica': '哥斯达黎加', 'Morocco': '摩洛哥', 'Croatia': '克罗地亚', 'Belgium': '比利时', 'Canada': '加拿大', 'Switzerland': '瑞士',
    'Cameroon': '喀麦隆', 'Brazil': '巴西', 'Serbia': '塞尔维亚', 'Uruguay': '乌拉圭', 'South Korea': '韩国', 'Portugal': '葡萄牙', 'Ghana': '加纳',
  };
  const STAGE_ZH = { R16: '1/8 决赛', QF: '1/4 决赛', SF: '半决赛', '3rd': '三四名决赛', Final: '决赛' };
  const stageZh = s => STAGE_ZH[s] || (s + ' 组');
  const matchTxt = m => stageZh(m.stage) + ' · ' + (ZH[m.a] || m.a) + ' ' + m.x + ':' + m.y + ' ' + (ZH[m.b] || m.b);

  /** 决赛的 6 个进球（维基百科 2022 FIFA World Cup final；分钟数照页面所记） */
  const GOALS = [
    { t: 23, team: 'a', who: '梅西', pen: true, lift: 1 },
    { t: 36, team: 'a', who: '迪马利亚', lift: 2 },
    { t: 80, team: 'b', who: '姆巴佩', pen: true, lift: 1, right: true },
    { t: 81, team: 'b', who: '姆巴佩', lift: 2 },
    { t: 108, team: 'a', who: '梅西', lift: 1, right: true },
    { t: 118, team: 'b', who: '姆巴佩', pen: true, lift: 1, right: true },
  ];
  /** 点球大战：每队各自的顺序（阿根廷 4 罚 4 中；法国第 2、3 脚未进） */
  const PENS = { a: [1, 1, 1, 1], b: [1, 0, 0, 1] };
  const TEND = 128;                                    // 时间轴：0–120 分钟 + 点球大战一段

  /** 抽一届"假世界杯"：64 场，每队每场 Pois(λ) */
  function fakeCup(r, lam) {
    const out = [];
    for (let i = 0; i < 64; i++) out.push({ x: PR3.samplePois(r, lam), y: PR3.samplePois(r, lam) });
    return out;
  }
  const stats = ms => {
    let tot = 0, zz = 0, dr = 0, mx = 0;
    ms.forEach(m => { const s = m.x + m.y; tot += s; if (m.x === m.y) dr++; if (s === 0) zz++; if (s > mx) mx = s; });
    return { tot, zz, dr, mx };
  };

  Book.chapter({
    id: "kickoff",
    title: "开球",
    subtitle: "终极问题",
    blurb: "一场比赛九十分钟、几百次触球，只有两三个进球：比分能用概率算出来吗？",
    question: "2022 年世界杯决赛，阿根廷与法国 3:3。**足球比分能用概率算出来吗？这样的决赛有多罕见？**",
    outro: "每一种分布都有一个生成它的故事。接下来八章，我们一个故事一个故事地拿到算比分的工具。",
    scenes: [
      /* ================= 1 叙事：2022 年 12 月 18 日 ================= */
      {
        id: 'final', kind: 'story', title: '2022 年 12 月 18 日',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const st = stats(DATA);
          U.paras(text, [
            '2022 年 12 月 18 日，卡塔尔卢赛尔体育场，88 966 名观众。世界杯决赛：{a|阿根廷}对{b|法国}。',
            '第 23 分钟梅西罚进点球，第 36 分钟迪马利亚再进一球。比赛到第 80 分钟，阿根廷还领先两球。',
            '接着姆巴佩在第 80、81 分钟连进两球（第一个是点球），90 分钟战成 2:2。加时赛第 108 分钟梅西再次让阿根廷领先，第 118 分钟姆巴佩又罚进点球：3:3。',
            '点球大战，阿根廷 4:2 胜出。拖动右边的{s|金色游标}，或者按"播放"，把这 120 分钟重放一遍。',
            '一场比赛几百次触球，绝大多数时间里一个球也没有。整届 64 场，90 分钟之内一共进了 {s|' + st.tot + '} 球，平均每场 {s|' + U.fmt(st.tot / DATA.length, 2) + '} 个。',
            '决赛 120 分钟进了 6 个，两队各 3 个。这样的比分有多罕见？足球比分到底能不能用概率算出来？',
          ]);
          W.callout(text, {
            kind: 'key', title: '终极问题',
            text: '2022 年世界杯决赛，阿根廷与法国 3:3。**足球比分能用概率算出来吗？这样的决赛有多罕见？**',
          });

          let t = TEND, playing = false;
          let lay = { X: m => m, T: x => x, yA: 0 };
          const scoreAt = tt => {
            const s = { a: 0, b: 0 };
            GOALS.forEach(g => { if (g.t <= tt) s[g.team]++; });
            return s;
          };
          const F = W.figure(fig, { title: '决赛 · 120 分钟', legend: [['accent', '阿根廷'], ['green', '法国'], ['gold', '此刻']] });
          const plot = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 380, grid: false, axes: false,
            draw(p) {
              pix(p);
              const c = C(), Wd = p.W, Hd = p.H, narrow = Wd < 460, short = Hd < 290;
              const L0 = 22, R0 = Wd - 22;
              const X = m => L0 + m / TEND * (R0 - L0), Tm = x => (x - L0) / (R0 - L0) * TEND;
              const yA = short ? Hd * 0.42 : Hd * 0.56;
              lay = { X, T: Tm, yA };
              const s = scoreAt(t);
              // 记分牌
              const yS = Hd - 30;
              p.label(String(s.a), Wd / 2 - 26, yS, { size: 30, num: true, align: 'center', color: c.accent, weight: 700 });
              p.label(':', Wd / 2, yS, { size: 26, num: true, align: 'center', color: c.ink2 });
              p.label(String(s.b), Wd / 2 + 26, yS, { size: 30, num: true, align: 'center', color: c.green, weight: 700 });
              p.label('阿根廷', Wd / 2 - 50, yS, { size: 15, align: 'right', color: c.accent, weight: 600 });
              p.label('法国', Wd / 2 + 50, yS, { size: 15, align: 'left', color: c.green, weight: 600 });
              const phase = t >= 120 ? '点球大战' : t > 90 ? '加时赛' : t > 45 ? '下半场' : '上半场';
              if (!short) p.label(phase, Wd / 2, yS - 26, { size: 11.5, align: 'center', color: c.muted });
              // 点球：两行小圆，每队各自的顺序
              if (t > 120) {
                const k = Math.min(4, Math.floor((t - 120) / 2) + 1);
                ['a', 'b'].forEach((tm, row) => {
                  const col = tm === 'a' ? c.accent : c.green;
                  const x0 = tm === 'a' ? Wd / 2 - 150 : Wd / 2 + 104, yy = yS;
                  if (narrow) return;
                  for (let i = 0; i < 4; i++) {
                    const x = x0 + i * 12;
                    if (i >= k) p.circle(x, yy, 4, { color: Theme.a('ink2', 0.3), width: 1, glow: false });
                    else if (PENS[tm][i]) p.dot(x, yy, { r: 4.2, color: col, ring: 0, glow: false });
                    else p.circle(x, yy, 4.2, { color: col, width: 1.6, glow: false });
                  }
                });
                const pa = PENS.a.slice(0, k).reduce((u, v) => u + v, 0), pb = PENS.b.slice(0, k).reduce((u, v) => u + v, 0);
                if (!short) p.label('点球 ' + pa + ' : ' + pb, Wd / 2, yS - 44, { size: 12, align: 'center', color: c.gold, weight: 600 });
              }
              // 时间轴
              p.rect(X(90), yA - 4, X(120) - X(90), 8, { fill: Theme.a('violet', 0.22), stroke: false });
              p.rect(X(120), yA - 4, X(TEND) - X(120), 8, { fill: Theme.a('gold', 0.16), stroke: false });
              p.seg(X(0), yA, X(TEND), yA, { color: Theme.a('ink2', 0.55), width: 1.4, glow: false });
              for (let m = 0; m <= 120; m += 15) {
                p.seg(X(m), yA - 4, X(m), yA + 4, { color: Theme.a('ink2', 0.6), width: 1, glow: false });
                if (!narrow || m % 30 === 0) p.label(String(m), X(m), yA - (short ? 12 : 14), { size: 10.5, num: true, align: 'center', color: c.muted });
              }
              p.seg(X(90), yA - 18, X(90), yA + 18, { color: Theme.a('violet', 0.8), width: 1.2, dash: [3, 3], glow: false });
              // 进球：阿根廷在上，法国在下；80、81 分钟两个标签错开
              GOALS.forEach((g, i) => {
                const on = g.t <= t, col = g.team === 'a' ? c.accent : c.green;
                const up = g.team === 'a' ? 1 : -1;
                const lift = g.lift;
                const yD = yA + up * (short ? 16 : 22) * lift;
                p.seg(X(g.t), yA, X(g.t), yD, { color: on ? col : Theme.a('ink2', 0.25), width: 1.2, glow: false });
                p.dot(X(g.t), yD, { r: on ? 5 : 3.5, color: on ? col : Theme.a('ink2', 0.35), ring: 0, glow: on });
                const txt = g.t + '′' + (narrow ? '' : ' ' + g.who + (g.pen ? '（点）' : ''));
                const right = g.right;
                p.label(txt, X(g.t) + (right ? -8 : 8), yD, { size: 11, align: right ? 'right' : 'left', color: on ? col : Theme.a('ink2', 0.4), weight: on ? 600 : 400 });
              });
              // 下方：累计进球的阶梯
              if (!short) {
                const yb0 = 26, yb1 = yA - 76, Yg = v => yb0 + v / 3 * (yb1 - yb0);
                for (let v = 0; v <= 3; v++) {
                  p.seg(X(0), Yg(v), X(120), Yg(v), { color: Theme.a('ink2', v ? 0.1 : 0.4), width: 1, glow: false });
                  p.label(String(v), X(0) - 8, Yg(v), { size: 10, num: true, align: 'right', color: c.muted });
                }
                p.label('累计进球', X(0) + 4, yb1 + 10, { size: 10.5, color: c.muted });
                p.label('加时', (X(90) + X(120)) / 2, yb1 + 10, { size: 10.5, align: 'center', color: c.violet });
                p.label(narrow ? '点' : '点球', (X(120) + X(TEND)) / 2, yb1 + 10, { size: 10.5, align: 'center', color: c.gold });
                ['b', 'a'].forEach(tm => {
                  const col = tm === 'a' ? c.accent : c.green, end = Math.min(t, 120), off = tm === 'a' ? 1.5 : -1.5;
                  const pts = [[X(0), Yg(0) + off]];
                  let k = 0;
                  GOALS.filter(g => g.team === tm && g.t <= end).forEach(g => { pts.push([X(g.t), Yg(k) + off]); k++; pts.push([X(g.t), Yg(k) + off]); });
                  pts.push([X(end), Yg(k) + off]);
                  p.path(pts, { color: col, width: 2 });
                });
              }
              // 游标
              const xt = X(Math.min(t, TEND));
              p.seg(xt, 18, xt, yA + 6, { color: Theme.a('gold', 0.7), width: 1.4, glow: false });
            },
          });
          plot.handle({
            get: () => [lay.X(t), lay.yA], color: 'gold',
            set: x => { t = U.clamp(lay.T(x), 0, TEND); playing = false; play.playing = false; upd(); },
          });
          const play = W.playBtn(on => { playing = on; if (on && t >= TEND - 0.01) { t = 0; upd(); } }, { small: true, label: '播放' });
          const back = W.btn('回到开场', () => { t = 0; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(el('div', { class: 'btn-row' }, play, back));
          F.setCaption('进球时刻照维基百科"2022 FIFA World Cup final"页面所记的分钟数，"（点）"是点球。紫色一段是加时，金色一段是点球大战。');
          const ro = W.readouts(fig);
          const rT = W.readout('此刻', { parent: ro, color: 'gold' });
          const rS = W.readout('比分', { parent: ro });
          function upd() {
            const s = scoreAt(t);
            rT.set(t > 120 ? '点球大战' : '第 ' + Math.max(0, Math.floor(t)) + ' 分钟');
            rS.set('<span style="color:var(--accent)">' + s.a + '</span> : <span style="color:var(--green)">' + s.b + '</span>' + (t > 120 ? '（点球 4:2）' : ''));
            plot.request();
          }
          upd();
          U.loop(dt => {
            if (!playing) return;
            t += dt * 9;
            if (t >= TEND) { t = TEND; playing = false; play.playing = false; }
            upd();
          });
        },
      },

      /* ================= 2 探索：你会怎么猜 ================= */
      {
        id: 'guess', kind: 'play', title: '你会怎么猜',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const lam = LAM();
          const p33 = () => Math.pow(PR3.pois(LAM(), 3), 2);
          const zzN = DATA.filter(isZZ).length;
          const zzPred = DATA.length * Math.pow(PR3.pois(lam, 0), 2);
          U.paras(text, [
            '先凭直觉回答两个问题。这本书会把你的每一次猜测记下来，揭晓时再和真相放在一起看。',
            '2022 年世界杯 64 场、90 分钟之内（含补时）共进 ' + PR3.teamGoals().reduce((a, b) => a + b, 0) + ' 球，平均每队每场 $\\lambda=' + U.fmt(lam, 4) + '$ 个（数据：维基百科各场比赛页面）。',
          ]);
          let g1 = null, g2 = null, told = false;
          const after = () => {
            if (told || !g1 || !g2 || !g1.locked || !g2.locked) return;
            told = true;
            ctx.complete();
          };
          g1 = guessThen(text, ctx, {
            id: 'v3.kickoff.33', title: '第一题 · 3:3',
            label: '两队实力相当，每队每场平均进 $' + U.fmt(lam, 4) + '$ 球，两队进球互不影响。一场比赛 **90 分钟**恰好踢成 **3:3** 的概率有多大？',
            min: 0, max: 0.1, step: 0.001, value: 0.03, fmt: v => PR.pct(v, 1), truth: p33, defer: true,
            after: (v, r) => { if (!r) after(); },
          }, () => [
            '记下了。这一题在**终章**揭晓。',
            '题意说得更精确些：终章会让两队 90 分钟的进球数各自服从均值 $\\lambda=' + U.fmt(lam, 4) + '$ 的泊松分布（第三章），并且相互独立（第七章），再算出比分恰好是 3:3 的概率。',
          ]);
          U.paras(text, ['第二题有现成的答案：数一数 2022 年的真实比分就知道。']);
          g2 = guessThen(text, ctx, {
            id: 'v3.kickoff.zero', title: '第二题 · 0:0',
            label: '2022 年世界杯 64 场比赛，**90 分钟**结束时是 **0:0** 的有几场？',
            min: 0, max: 20, step: 1, value: 5, fmt: v => Math.round(v) + ' 场', truth: zzN,
            onInput: () => plot.request(),
            after: (v, r) => { if (!r) { after(); upd(); } },
          }, v => [
            '真相：{s|' + zzN + ' 场}（右图朱框）。你猜的是 ' + Math.round(v) + ' 场。',
            '如果每队进球都是均值 $' + U.fmt(lam, 4) + '$ 的泊松分布、两队互不影响，64 场里平均只该有 {p|' + U.fmt(zzPred, 1, { fixed: true }) + ' 场} 0:0。真实的多出将近一倍。',
            '这是一条线索：真实的比分并不完全像"两个独立的随机数"。第七章会回到这里。',
          ]);

          /* 右图：64 场的比分格（小组赛 A–H 每组 6 场一行；右边两列是淘汰赛） */
          const cells = [];
          PR3.STAGES.slice(0, 8).forEach((s, row) => DATA.filter(m => m.stage === s).forEach((m, k) => cells.push({ m, row, col: k })));
          DATA.filter(m => m.stage === 'R16').forEach((m, k) => cells.push({ m, row: k, col: 6 }));
          DATA.filter(m => ['QF', 'SF', '3rd', 'Final'].includes(m.stage)).forEach((m, k) => cells.push({ m, row: k, col: 7 }));
          let hover = null, geo = null;
          const shown = () => g2 && g2.locked;
          const F = W.figure(fig, { title: '2022 年的 64 场（90 分钟比分）', legend: [['accent', '0:0'], ['gold', '你的猜测 · 实际'], ['blue', '独立泊松的预测']] });
          const plot = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 380, grid: false, axes: false,
            draw(p) {
              pix(p);
              const c = C(), Wd = p.W, Hd = p.H, narrow = Wd < 460;
              const barH = Hd < 300 ? 66 : 92;
              const top = Hd - 26, L0 = 30, gap = 12;
              const cw = Math.min((Wd - L0 - 12 - gap) / 8, 70), ch = (top - barH - 18) / 8;
              const cx = col => L0 + col * cw + (col >= 6 ? gap : 0);
              geo = { cx, cw, ch, top };
              p.label('小组赛（每行一组）', L0, top + 14, { size: 11, color: c.muted });
              p.label(narrow ? '淘汰赛' : '淘汰赛', cx(6), top + 14, { size: 11, color: c.muted });
              if (ch >= 9) PR3.STAGES.slice(0, 8).forEach((s, row) => p.label(s, L0 - 10, top - (row + 0.5) * ch, { size: Math.min(11, ch * 0.8), num: true, align: 'center', color: c.muted }));
              const reveal = shown();
              cells.forEach(cl => {
                const x = cx(cl.col), y = top - (cl.row + 1) * ch, m = cl.m, zz = isZZ(m);
                const hl = reveal && zz, isH = hover === cl;
                p.rect(x + 1.5, y + 1.5, cw - 3, ch - 3, {
                  fill: hl ? Theme.a('accent', 0.32) : reveal ? Theme.a('gold', 0.06 + 0.07 * Math.min(6, m.x + m.y)) : Theme.a('ink2', 0.08),
                  color: hl ? c.accent : isH ? c.gold : Theme.a('ink2', 0.18), width: hl || isH ? 1.6 : 1, glow: false,
                });
                if (ch >= 15 && cw >= 22) p.label(reveal ? m.x + ':' + m.y : '?', x + cw / 2, y + ch / 2, { size: Math.min(12, ch * 0.5), mono: true, align: 'center', color: hl ? c.ink : reveal ? Theme.a('ink', 0.75) : Theme.a('ink2', 0.35) });
              });
              // 下方：三根横条（0–20 场）
              const bx0 = narrow ? 84 : 110, bx1 = Wd - 40, BX = v => bx0 + v / 20 * (bx1 - bx0), bh = (barH - 14) / 3;
              const rows = [
                { lab: '你的猜测', v: g2 ? g2.value : null, kind: 'guess' },
                { lab: '实际', v: reveal ? zzN : null, kind: 'real' },
                { lab: '独立泊松', v: reveal ? zzPred : null, kind: 'pois' },
              ];
              rows.forEach((r, i) => {
                const y = barH - 6 - (i + 1) * bh;
                p.label(r.lab, bx0 - 8, y + bh / 2, { size: 11, align: 'right', color: r.kind === 'pois' ? c.blue : c.gold });
                p.seg(bx0, y + 2, bx0, y + bh - 2, { color: Theme.a('ink2', 0.4), width: 1, glow: false });
                if (r.v == null) { p.label('锁定后揭晓', bx0 + 6, y + bh / 2, { size: 10.5, color: c.muted }); return; }
                const w = BX(r.v) - bx0;
                if (r.kind === 'guess') p.rect(bx0, y + 3, w, bh - 6, { fill: Theme.a('gold', 0.18), color: c.gold, width: 1.4, dash: [4, 3], glow: false });
                else if (r.kind === 'real') p.rect(bx0, y + 3, w, bh - 6, { fill: Theme.a('gold', 0.8), stroke: false });
                else p.rect(bx0, y + 3, w, bh - 6, { fill: Theme.a('blue', 0.14), color: c.blue, width: 1.6, glow: false });
                p.label(r.kind === 'pois' ? U.fmt(r.v, 1, { fixed: true }) : String(Math.round(r.v)), BX(r.v) + 6, y + bh / 2, { size: 11, mono: true, color: r.kind === 'pois' ? c.blue : c.gold });
              });
            },
          });
          const pick = (x, y) => {
            if (!geo) return null;
            return cells.find(cl => { const x0 = geo.cx(cl.col), y0 = geo.top - (cl.row + 1) * geo.ch; return x >= x0 && x < x0 + geo.cw && y >= y0 && y < y0 + geo.ch; }) || null;
          };
          plot.pointer({
            move: (x, y) => { const h = pick(x, y); if (h !== hover) { hover = h; upd(); } },
            down: (x, y) => { hover = pick(x, y); upd(); },
            leave: () => { hover = null; upd(); },
          });
          F.setCaption('小组赛每组 6 场排一行（A–H），右边两列是 1/8 决赛与之后的 8 场。锁定第二题后，格子翻开；指向一格看是哪一场。比分来源：维基百科。');
          const ro = W.readouts(fig);
          const rG = W.readout('你的猜测', { parent: ro, color: 'gold' });
          const rR = W.readout('实际 0:0', { parent: ro, color: 'accent' });
          const rP = W.readout('独立泊松预测', { parent: ro, color: 'blue' });
          const rM = W.readout('这一格', { parent: ro });
          function upd() {
            const rev = shown();
            rG.set(g2 ? Math.round(g2.value) + ' 场' + (g2.locked ? '' : '（未锁定）') : '—');
            rR.set(rev ? zzN + ' 场' : '?');
            rP.set(rev ? U.fmt(zzPred, 1, { fixed: true }) + ' 场' : '?');
            rM.set(hover ? (rev ? matchTxt(hover.m) : stageZh(hover.m.stage) + ' · ' + (ZH[hover.m.a] || hover.m.a) + ' — ' + (ZH[hover.m.b] || hover.m.b)) : '—');
            plot.request();
          }
          upd();
          after();                                     // 以前两题都锁定过：直接记为完成
        },
      },

      /* ================= 3 探索：模拟 64 场 ================= */
      {
        id: 'sixtyfour', kind: 'play', title: '模拟 64 场',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const lam = LAM(), real = stats(DATA);
          const p0 = Math.pow(PR3.pois(lam, 0), 2);
          let tail8 = 0;
          for (let k = real.zz; k <= 64; k++) tail8 += PR.binom(64, p0, k);
          U.paras(text, [
            '换个问法：假如比分**只是两个随机数**，一届世界杯会长什么样？',
            '最简单的模型：每支球队每场的进球数，按均值 $\\lambda=' + U.fmt(lam, 4) + '$ 的{p|泊松分布}随机抽取（第三章讲它从哪里来），两队互不影响。$\\lambda$ 来自真实数据：90 分钟 ' + real.tot + ' 球 ÷ 128 个"队·场"。',
            '右边{s|金色是真实的 64 场}，{p|蓝色是模拟的一届}。格子越亮，那一场进球越多。按"再踢一届"多看几届：哪里像，哪里不像？',
            '总进球和平局场数，真实的一届落在模拟的中间。0:0 却不同：模拟的一届通常只有四五场，真实有 ' + real.zz + ' 场。',
            '第二张图把假世界杯踢上一千届。不少于 ' + real.zz + ' 场 0:0 的届数只占一小部分；精确算出来约 ' + PR.pct(tail8, 1) + '（第一章的二项分布就能算）。',
            '模型很粗糙，却已经抓住了大部分：进球稀少，而且随机。它哪里不够、怎样修正，是后面几章的事。',
          ]);

          /* 图一：真实的一届 vs 模拟的一届 */
          let seed = 2022, sim = fakeCup(PR.rng(seed), lam), sorted = false, mark = 'zz';
          const MARKS = { zz: m => m.x + m.y === 0, draw: m => m.x === m.y, big: m => m.x + m.y >= 5 };
          const F = W.figure(fig, { title: '真实的一届与模拟的一届', legend: [['gold', '2022 年（真实）'], ['blue', '模拟'], ['accent', '高亮']] });
          const plot = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              pix(p);
              const c = C(), Wd = p.W, Hd = p.H;
              const gap = 18, top = Hd - 24;
              const cell = Math.min((Wd - 24 - gap) / 16, (top - 8) / 8);
              const gw = cell * 8, x0 = (Wd - 2 * gw - gap) / 2;
              [[DATA, 'gold', '2022 年 · 真实'], [sim, 'blue', '模拟 · 种子 ' + seed]].forEach(([ms, col, lab], gi) => {
                const ox = x0 + gi * (gw + gap);
                p.label(lab, ox, top + 12, { size: 11, color: c[col] });
                let list = ms.map(m => ({ x: m.x, y: m.y }));
                if (sorted) list.sort((a, b) => (b.x + b.y) - (a.x + a.y) || Math.abs(b.x - b.y) - Math.abs(a.x - a.y));
                list.forEach((m, i) => {
                  const x = ox + (i % 8) * cell, y = top - (Math.floor(i / 8) + 1) * cell, s = m.x + m.y, hl = MARKS[mark](m);
                  p.rect(x + 1, y + 1, cell - 2, cell - 2, { fill: Theme.a(col, 0.08 + 0.12 * Math.min(6, s)), color: hl ? c.accent : Theme.a('ink2', 0.12), width: hl ? 1.8 : 1, glow: false });
                  if (cell >= 26) p.label(m.x + ':' + m.y, x + cell / 2, y + cell / 2, { size: Math.min(11.5, cell * 0.34), mono: true, align: 'center', color: hl ? c.ink : Theme.a('ink', 0.7) });
                });
              });
            },
          });
          const segM = W.seg([{ label: '0:0', value: 'zz' }, { label: '平局', value: 'draw' }, { label: '5 球以上', value: 'big' }], { value: mark, onChange: v => { mark = v; upd(); } });
          const bAgain = W.btn('再踢一届', () => { seed = PR.seed() % 100000; sim = fakeCup(PR.rng(seed), lam); upd(); }, { small: true, kind: 'primary', icon: 'refresh' });
          const bSort = W.btn('按进球排序', () => { sorted = !sorted; bSort.setLabel(sorted ? '按赛程排列' : '按进球排序'); upd(); }, { small: true });
          F.controls.append(segM, el('div', { class: 'btn-row' }, bAgain, bSort));
          F.setCaption('每格一场，左边按 2022 年的赛程排列（数据：维基百科），右边按抽出的顺序。朱框是"高亮"选中的那类比赛。');
          const ro = W.readouts(fig);
          const rT = W.readout('总进球', { parent: ro });
          const rZ = W.readout('0:0', { parent: ro, color: 'accent' });
          const rD = W.readout('平局', { parent: ro, color: 'violet' });
          const rM = W.readout('一场最多', { parent: ro });
          const two = (a, b) => '<span style="color:var(--gold)">' + a + '</span> · <span style="color:var(--blue)">' + b + '</span>';

          /* 图二：一千届假世界杯 */
          const KEYS = [
            { id: 'zz', label: '0:0 场数', get: s => s.zz, lo: 0, hi: 16, w: 1 },
            { id: 'dr', label: '平局场数', get: s => s.dr, lo: 4, hi: 32, w: 1 },
            { id: 'tot', label: '总进球', get: s => s.tot, lo: 110, hi: 230, w: 5 },
          ];
          let key = KEYS[0], job = null;
          const runs = [];                               // 每届的 { tot, zz, dr }
          const r2 = PR.rng(64);
          function more1000() {
            if (job) return;
            const target = Math.min(20000, runs.length + 1000);
            if (runs.length >= 20000) { ctx.toast('已经踢了两万届'); return; }
            job = PR3.batch(target - runs.length, 50, (k, n) => { for (let i = 0; i < n; i++) runs.push(stats(fakeCup(r2, lam))); upd2(); }, () => { job = null; upd2(); });
          }
          U.onDispose(() => { if (job) job.cancel(); });
          const F2 = W.figure(fig, { title: '一千届假世界杯', legend: [['blue', '模拟的届数'], ['gold', '2022 年']] });
          const plot2 = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 230, grid: false, axes: false,
            draw(p) {
              pix(p);
              const c = C(), Wd = p.W, Hd = p.H;
              const L0 = 36, R0 = Wd - 14, B0 = 30, T0 = Hd - 14;
              const nb = Math.round((key.hi - key.lo) / key.w), bw = (R0 - L0) / nb;
              const cnt = new Array(nb).fill(0);
              runs.forEach(s => { const b = Math.floor((key.get(s) - key.lo) / key.w); cnt[U.clamp(b, 0, nb - 1)]++; });
              const mx = Math.max(1, ...cnt);
              p.seg(L0, B0, R0, B0, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              cnt.forEach((n, b) => { if (n) p.rect(L0 + b * bw + bw * 0.1, B0, bw * 0.8, n / mx * (T0 - B0 - 16), { fill: Theme.a('blue', 0.55), color: c.blue, width: 1, glow: false }); });
              const tickEvery = key.w === 1 ? (nb > 20 ? 4 : 2) : 4;
              for (let b = 0; b <= nb; b += tickEvery) {
                const v = key.lo + b * key.w, x = key.w === 1 ? L0 + (b + 0.5) * bw : L0 + b * bw;
                if (x <= R0) p.label(String(v), x, B0 - 12, { size: 10.5, num: true, align: 'center', color: c.muted });
              }
              const rv = key.get(real);
              const xr = key.w === 1 ? L0 + (rv - key.lo + 0.5) * bw : L0 + (rv - key.lo) / key.w * bw;
              p.seg(xr, B0, xr, T0 - 4, { color: c.gold, width: 2.4 });
              p.label('2022：' + rv, xr + (xr > Wd * 0.7 ? -6 : 6), T0 - 8, { size: 11.5, color: c.gold, align: xr > Wd * 0.7 ? 'right' : 'left', weight: 600, bg: true });
              if (!runs.length) p.label('正在踢……', (L0 + R0) / 2, (B0 + T0) / 2, { size: 12, color: c.muted, align: 'center' });
            },
          });
          const segK = W.seg(KEYS.map(k => ({ label: k.label, value: k.id })), { value: key.id, onChange: v => { key = KEYS.find(k => k.id === v); upd2(); } });
          const bMore = W.btn('再踢 1 000 届', more1000, { small: true });
          F2.controls.append(segK, el('div', { class: 'btn-row' }, bMore));
          F2.setCaption('每一届都按同一个模型从头抽 64 场。金线是 2022 年的真实值。');
          const ro2 = W.readouts(fig);
          const rN = W.readout('已模拟', { parent: ro2, color: 'blue' });
          const rGe = W.readout('不少于 2022 年的届数', { parent: ro2, color: 'gold' });

          function upd() {
            const s = stats(sim);
            rT.set(two(real.tot, s.tot));
            rZ.set(two(real.zz, s.zz));
            rD.set(two(real.dr, s.dr));
            rM.set(two(real.mx + ' 球', s.mx + ' 球'));
            plot.request();
          }
          function upd2() {
            const rv = key.get(real), ge = runs.filter(s => key.get(s) >= rv).length;
            rN.set(PR.big(runs.length) + ' 届' + (job ? '…' : ''));
            rGe.set(runs.length ? PR.pct(ge / runs.length, 1) : '—');
            plot2.request();
          }
          upd(); upd2();
          more1000();
        },
      },

      /* ================= 4 叙事：一百多年前的马蹄 ================= */
      {
        id: 'bortkiewicz', kind: 'story', title: '一百多年前的马蹄',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const HORSE = [109, 65, 22, 3, 1];             // 0–4 人；10 个军团 × 20 年（1875–1894）
          const goalsCnt = (() => { const g = PR3.teamGoals(), out = new Array(8).fill(0); g.forEach(v => out[Math.min(7, v)]++); return out; })();
          const SETS = {
            horse: { obs: HORSE, unit: '个"军团·年"', what: '被马踢死的人数', merge: 3 },
            goals: { obs: goalsCnt, unit: '个"队·场"', what: '每队每场进球', merge: 4 },
          };
          const meanOf = o => o.reduce((s, v, k) => s + v * k, 0) / o.reduce((s, v) => s + v, 0);
          U.paras(text, [
            '一百多年前，同样的形状出现在一份完全不同的数据里。',
            '1898 年，统计学家博尔特基耶维奇（Ladislaus von Bortkiewicz）出版了一本小书《小数定律》（Das Gesetz der kleinen Zahlen）。书里最有名的一份数据：普鲁士军队 1875–1894 年间，各军团每年被马踢死的士兵人数。',
            '他取其中 10 个军团、20 年，共 200 个"军团·年"。大多数年份一个也没有，偶尔一两个，最多的一年 4 个。',
            '这样的事很少发生，每次之间又互不相干。博尔特基耶维奇发现，只要一个数——平均每个"军团·年" $\\lambda=' + U.fmt(meanOf(HORSE), 2) + '$ 人——泊松分布就能预测出整张表。',
            '拖动 $\\lambda$，看蓝色轮廓什么时候和金色的柱子对得最齐；再切到 2022 年的进球。马蹄与进球，相隔一百多年，是同一个故事：**机会很多，每一次都很小**。第三章把这个故事讲完。',
          ]);

          let cur = 'horse', lam = meanOf(HORSE);
          const F = W.figure(fig, { title: '实际（金）与泊松预测（蓝）', legend: [['gold', '实际次数'], ['blue', '泊松预测']] });
          const plot = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, grid: false, axes: false,
            draw(p) {
              pix(p);
              const c = C(), Wd = p.W, Hd = p.H, S = SETS[cur], obs = S.obs, N = obs.reduce((a, b) => a + b, 0);
              const K = obs.length, L0 = 40, R0 = Wd - 14, B0 = 34, T0 = Hd - 22;
              const pred = obs.map((_, k) => N * PR3.pois(lam, k));
              const ymax = Math.max(...obs, ...pred) * 1.12, bw = (R0 - L0) / K;
              const Y = v => B0 + v / ymax * (T0 - B0);
              const step = ymax > 80 ? 20 : 10;
              for (let v = 0; v <= ymax; v += step) {
                p.seg(L0, Y(v), R0, Y(v), { color: Theme.a('ink2', v ? 0.1 : 0.45), width: 1, glow: false });
                p.label(String(v), L0 - 6, Y(v), { size: 10.5, num: true, align: 'right', color: c.muted });
              }
              obs.forEach((o, k) => {
                const x = L0 + k * bw, w = bw * 0.62, xl = x + (bw - w) / 2;
                if (o > 0) p.rect(xl, B0, w, Y(o) - B0, { fill: Theme.a('gold', 0.78), stroke: false });
                p.rect(xl, B0, w, Y(pred[k]) - B0, { fill: Theme.a('blue', 0.06), color: c.blue, width: 1.6, glow: false });
                p.label(String(o), x + bw / 2, Math.max(Y(o), Y(pred[k])) + 10, { size: 10.5, mono: true, align: 'center', color: c.gold });
                p.label(k === K - 1 && cur === 'goals' ? K - 1 + '+' : String(k), x + bw / 2, B0 - 13, { size: 11, num: true, align: 'center', color: c.muted });
              });
              p.label(S.what + '（每 ' + N + ' ' + S.unit.replace(/^个/, '') + '）', R0, T0 + 6, { size: 11, align: 'right', color: c.muted });
            },
          });
          const segS = W.seg([{ label: '马踢（1875–1894）', value: 'horse' }, { label: '进球（2022）', value: 'goals' }], {
            value: cur, onChange: v => { cur = v; lam = meanOf(SETS[cur].obs); sl.value = lam; upd(); },
          });
          const sl = W.slider({ label: '$\\lambda$', min: 0.2, max: 2.5, step: 0.01, value: lam, fmt: v => U.fmt(v, 2, { fixed: true }), color: 'blue', onInput: v => { lam = v; upd(); } });
          const bFit = W.btn('λ = 实际平均', () => { lam = meanOf(SETS[cur].obs); sl.value = lam; upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(el('div', { class: 'btn-row' }, segS, bFit), sl);
          F.setCaption('马踢的数据：博尔特基耶维奇 1898，10 个军团 × 20 年。进球：2022 年 128 个"队·场"的 90 分钟进球（维基百科），7 球及以上并成一柱。差距 $\\chi^2$ 合并了很少出现的尾部，越小越吻合（第三章细讲）。');
          const ro = W.readouts(fig);
          const rL = W.readout('$\\lambda$', { parent: ro, color: 'blue' });
          const rM = W.readout('实际平均', { parent: ro, color: 'gold' });
          const rZ = W.readout('"0"的次数', { parent: ro });
          const rC = W.readout('差距 $\\chi^2$', { parent: ro });
          function chi2() {
            const S = SETS[cur], obs = S.obs, N = obs.reduce((a, b) => a + b, 0), m = S.merge;
            let x = 0;
            for (let k = 0; k <= m; k++) {
              const o = k < m ? obs[k] : obs.slice(m).reduce((a, b) => a + b, 0);
              const e = k < m ? N * PR3.pois(lam, k) : N * (1 - PR3.poisCdf(lam, m - 1));
              x += (o - e) * (o - e) / e;
            }
            return x;
          }
          function upd() {
            const S = SETS[cur], N = S.obs.reduce((a, b) => a + b, 0);
            rL.set(U.fmt(lam, 2, { fixed: true }));
            rM.set(U.fmt(meanOf(S.obs), cur === 'goals' ? 4 : 2));
            rZ.set('<span style="color:var(--gold)">' + S.obs[0] + '</span> · <span style="color:var(--blue)">' + U.fmt(N * PR3.pois(lam, 0), 1, { fixed: true }) + '</span>');
            rC.set(U.fmt(chi2(), 2, { fixed: true }));
            plot.request();
          }
          upd();
        },
      },

      /* ================= 5 叙事：路线图 ================= */
      {
        id: 'route', kind: 'story', title: '路线图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '回到决赛。要回答"3:3 有多罕见"，先得说清楚一个比分是怎样随机产生的。',
            '点球大战每队五脚，罚进几个是{p|二项分布}；突然死亡等的是"第一次分出胜负"，是{p|几何分布}；进球是稀有事件，是{p|泊松分布}；进球的时刻和两球之间的间隔，要用{p|连续分布}描述。',
            '很多场加在一起，总进球长成一座钟；净胜球是两个随机数之差；比分本身是一对随机数，要放进一张{e|比分矩阵}。右边是八块拼图，每一章拿到一块。',
            '你在第二幕锁定的 3:3 的猜测，会在终章揭晓。到那时，你会从两队的进失球出发，一路算到加时与点球。',
          ]);
          W.keybox(text, {
            title: '终极问题',
            tex: 'P(\\cA{3}{:}\\cB{3})=\\,?',
            note: '2022 年世界杯决赛，{a|阿根廷}与{b|法国} 90 分钟 2:2、加时后 3:3。这样的比分有多罕见？足球比分能用概率算出来吗？',
          });
          const take = el('div', { class: 'btn-row' }, W.btn('收下「终极问题」卡', () => { ctx.award('d0-q'); }, { kind: 'primary', small: true, icon: 'cards' }));
          text.appendChild(take);
          Book.quest(fig, { upTo: 'kickoff', title: '八块拼图' });
        },
      },
    ],
  });
})();
