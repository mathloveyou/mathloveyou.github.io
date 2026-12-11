/* =========================================================
   《纵横》卷二 · 序章 互相投票（终极问题）
   ---------------------------------------------------------
   幕表：
     1 stanford · story          · 链接就是投票（BackRub；关键词灌水 vs 数链接；点选网页看它投出、收到的票）
     2 votes    · play（gate）   · 人人都来投票（亲手给 6 个网页打分；"按规则重算一遍"；残差 < 1 分即完成）
     3 circular · lesson         · 一个循环，一个方程（投票矩阵 M；M·x 的乘法图解；x = Mx）
     4 route    · story          · 路线图（Book.quest 进度面板；授卡 b0-q；预告：一轮轮相乘，误差几何式缩小）
   公式卡：b0-q（终极问题）
   色彩：现在的分数 x 金 · 应得的票 Mx 紫 · 排名（不变的向量）蓝 · 差 / 灌水 朱
   示意网络与数据：LA.WEB（js/v2/shared.js）。关键词次数为示意。
   规格见 zongheng/SPEC-v2.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TAU = Math.PI * 2;
  const WEB = LA.WEB, N = WEB.n, NAMES = WEB.names, LINKS = WEB.links, M = WEB.M;

  Book.card({
    id: 'b0-q', chapter: 'web', name: '终极问题',
    formula: 'M\\ck{\\vec x}=\\ck{\\vec x}',
    desc: '网页的重要性取决于链接它的网页有多重要——一个循环定义。写成矩阵，排名就是一个被投票矩阵 $M$ 乘了以后不变的向量。整整一卷，就是为了证明它存在、唯一，再把它算出来。',
  });

  if (!document.getElementById('css-z2-web')) {
    document.head.appendChild(el('style', { id: 'css-z2-web', text: [
      '.z2w-eq { padding: 9px 14px 10px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14.5px; color: var(--ink); overflow-x: auto; overflow-y: hidden; min-height: 2.4em; }',
      '.z2w-eq .katex { font-size: 1.02em; }',
      '.z2w-rank { font-family: var(--mono); font-size: .95em; }',
    ].join('\n') }));
  }

  /* ---------- 网络的布局（示意坐标，平面图：边互不相交） ---------- */
  const POS = [[0, 1.15], [-1.55, 0.35], [-0.75, -0.95], [1.0, -1.05], [0.35, -0.25], [1.55, 0.4]];
  const SPAM_POS = [1.45, 1.32];
  const EDGES = [];                                   // [j, i]：网页 j 链接网页 i（j 投 i 一票）
  LINKS.forEach((out, j) => out.forEach(i => EDGES.push([j, i])));
  const linked = (a, b) => LINKS[a].includes(b);
  const BOX = { x0: -1.95, x1: 1.95, y0: -1.45, y1: 1.6 };
  const OUT = LINKS.map(l => l.length);
  const fmt1 = v => U.fmt(v, 1, { fixed: true });
  const STAT = LA.stationary(M).map(v => v * 100);     // 不加跳转的排名（总分 100）
  const PR = WEB.pagerank(0.85, 80).x.map(v => v * 100);
  const order = v => v.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).map(q => q[1]);
  const rankText = v => order(v).map(i => NAMES[i] + ' ' + fmt1(v[i])).join('、');

  /** 把示意坐标放进像素矩形 [x0, y0, w, h] */
  function webMap(rect) {
    const [x0, y0, w, h] = rect;
    const bw = BOX.x1 - BOX.x0, bh = BOX.y1 - BOX.y0, s = Math.min(w / bw, h / bh);
    const ox = x0 + (w - bw * s) / 2 - BOX.x0 * s, oy = y0 + (h - bh * s) / 2 + BOX.y1 * s;
    return { s, at: (x, y) => [ox + x * s, oy - y * s], P: i => [ox + POS[i][0] * s, oy - POS[i][1] * s] };
  }
  /** 从 A 到 B 的一条"车道"（双向链接时左右分开），两端让出节点半径 */
  function lane(A, B, ra, rb, both) {
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const off = both ? 5 : 0, nx = uy * off, ny = -ux * off;
    return { a: [A[0] + ux * (ra + 3) + nx, A[1] + uy * (ra + 3) + ny], b: [B[0] - ux * (rb + 4) + nx, B[1] - uy * (rb + 4) + ny], ang: Math.atan2(dy, dx) };
  }
  function arrowPx(p, e, color, w, alpha, head) {
    p.px(g => {
      g.globalAlpha = alpha * p.ga;
      g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w; g.lineCap = 'round';
      const hs = head || 7, bx = e.b[0] - Math.cos(e.ang) * hs * 0.7, by = e.b[1] - Math.sin(e.ang) * hs * 0.7;
      g.beginPath(); g.moveTo(e.a[0], e.a[1]); g.lineTo(bx, by); g.stroke();
      g.beginPath(); g.moveTo(e.b[0], e.b[1]);
      g.lineTo(e.b[0] - hs * Math.cos(e.ang - 0.42), e.b[1] - hs * Math.sin(e.ang - 0.42));
      g.lineTo(e.b[0] - hs * Math.cos(e.ang + 0.42), e.b[1] - hs * Math.sin(e.ang + 0.42));
      g.closePath(); g.fill();
    });
  }
  /** 一个网页：圆 + 名字；o: { r, stroke, width, fill, sub, subColor, dash, alpha } */
  function nodePx(p, P, name, o = {}) {
    const c = C(), r = o.r || 17;
    p.px(g => {
      g.globalAlpha = (o.alpha != null ? o.alpha : 1) * p.ga;
      if (o.halo) {
        const gr = g.createRadialGradient(P[0], P[1], r * 0.6, P[0], P[1], r + 14);
        gr.addColorStop(0, Theme.a(o.halo, 0.35)); gr.addColorStop(1, Theme.a(o.halo, 0));
        g.fillStyle = gr; g.beginPath(); g.arc(P[0], P[1], r + 14, 0, TAU); g.fill();
      }
      g.beginPath(); g.arc(P[0], P[1], r, 0, TAU);
      g.fillStyle = o.fill || Theme.a('panel2', 0.96); g.fill();
      if (o.dash) g.setLineDash(o.dash);
      g.strokeStyle = o.stroke || c.ink2; g.lineWidth = o.width || 1.6; g.stroke();
      g.setLineDash([]);
    });
    const fs = r < 12 ? 9.5 : r < 15 ? 11 : r < 19 ? 12 : 13;
    p.labelPx(name, P[0], P[1] + 0.5, { size: fs, weight: '600', color: o.nameColor || c.ink, align: 'center', alpha: o.alpha });
    if (o.sub) p.labelPx(o.sub, P[0], P[1] + r + (r < 13 ? 8 : 11), { size: r < 13 ? 9.5 : 11.5, mono: true, color: o.subColor || c.muted, align: 'center', bg: true, alpha: o.alpha });
  }
  /** 整个网络。o: { r(i), node(i) → 样式, edge(j, i) → { color, width, alpha, hide }, after(j, i, lane) } */
  function drawWeb(p, m, o = {}) {
    const c = C(), R = i => (o.r ? o.r(i) : 17);
    EDGES.forEach(([j, i]) => {
      const st = o.edge ? o.edge(j, i) : {};
      if (st.hide) return;
      const e = lane(m.P(j), m.P(i), R(j), R(i), linked(i, j));
      arrowPx(p, e, st.color || c.ink2, st.width || 1.3, st.alpha != null ? st.alpha : 0.5, st.head || 7);
      if (o.after) o.after(j, i, e);
    });
    for (let i = 0; i < N; i++) nodePx(p, m.P(i), NAMES[i], Object.assign({ r: R(i) }, o.node ? o.node(i) : {}));
  }
  const more = (ctx, parent, paras) => {
    const tmp = el('div');
    U.paras(tmp, paras);
    const els = Array.from(tmp.children);
    if (!ctx.more(els)) els.forEach(e => parent.appendChild(e));
  };
  /** 画布下方的一行公式 */
  function eqStrip(F) {
    const d = el('div', { class: 'z2w-eq' });
    F.el.insertBefore(d, F.controls);
    let last = null;
    d.set = html => { if (html !== last) { last = html; d.innerHTML = html; } };
    return d;
  }
  /** 像素坐标里点中了哪个网页（没点中返回 −1） */
  function pickNode(m, px, py, R, extra) {
    let best = -1, bd = Infinity;
    for (let i = 0; i < N; i++) { const P = m.P(i), d = Math.hypot(P[0] - px, P[1] - py); if (d < R(i) + 10 && d < bd) { bd = d; best = i; } }
    if (extra) { const P = m.at(...SPAM_POS), d = Math.hypot(P[0] - px, P[1] - py); if (d < 30 && d < bd) best = 6; }
    return best;
  }

  Book.chapter({
    id: "web",
    title: "互相投票",
    subtitle: "终极问题",
    blurb: "一个网页重不重要，要看谁链接了它——而它们重不重要，又要看谁链接了它们。",
    question: "1998 年，两个斯坦福研究生要给整个网络排名次。**一个循环定义，怎样算出一个确定的答案？**",
    outro: "排名是一个\"被矩阵乘了以后不变\"的向量。接下来八章，我们一块一块地拿到找出它的工具。",
    scenes: [
      /* ================= 1 叙事：链接就是投票 ================= */
      {
        id: 'stanford', kind: 'story', title: '链接就是投票',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1990 年代中期，网页的数量飞快地增长。当时的搜索引擎主要看网页上的**文字**：搜一个词，找出含这个词的网页，再按这个词出现得多不多、在不在标题里来排先后。',
            '这很容易被钻空子：在网页里把热门的词重复几百遍（甚至写成和背景一样的颜色藏起来），就能挤到最前面。右图选"数关键词"，再加一个{t|灌水网页}试试。',
            '1996 年，斯坦福大学的两个研究生拉里·佩奇与谢尔盖·布林在做一个叫 **BackRub** 的项目。它不看网页上写了什么，而看**谁链接了谁**——"back link"就是指向一个网页的反向链接。',
            '他们借的是学术界的老办法：一篇论文被引用得越多，往往越重要；而且被**重要的**论文引用，比被无名的论文引用更有分量。1976 年，平斯基与纳林给物理学期刊评影响力时，就按引用者自己的影响力来加权。',
            '在网上，链接就是**投票**：网页 A 链接网页 B，就是 A 投了 B 一票。灌水网页可以把关键词重复一万遍，却很难让别人都来链接它。点右图的一个网页，看它投出、收到了哪些票。',
            '可只数票数还不够——重要网页投的票应该更重。一张票有多重，要看投票的网页有多重要；而它有多重要，又要看谁投了它……这是一个**循环定义**。',
          ]);
          W.callout(text, {
            kind: 'key', title: '终极问题',
            text: '网页的重要性取决于链接它的网页有多重要。**Google 怎样给几十亿个网页排出名次？**',
          });
          U.paras(text, ['下一幕，你亲手来解一次这个循环。']);

          const KW = [2, 6, 18, 11, 9, 1], KW_SPAM = 120;     // 搜"线性代数"时各页出现的次数（示意）
          const INDEG = WEB.indeg;
          let mode = 'kw', spam = false, sel = 0, m = null, rr = 18;
          const R = () => rr;
          const F = W.figure(fig, { title: '搜"线性代数"：两种排法（示意）', legend: [['gold', '它投出的票'], ['violet', '它收到的票'], ['accent', '灌水网页']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 380, grid: false, axes: false,
            draw(p) {
              const c = C(), wide = p.W >= 540 || p.H < 300;
              const net = wide ? [8, 8, p.W * 0.58 - 8, p.H - 16] : [6, 6, p.W - 12, p.H * 0.56];
              const lst = wide ? [p.W * 0.6, 14, p.W * 0.4 - 14, p.H - 28] : [10, p.H * 0.58 + 4, p.W - 20, p.H * 0.42 - 10];
              m = webMap(net);
              rr = Math.min(18, Math.max(9, m.s * 0.2));
              drawWeb(p, m, {
                r: R,
                edge: (j, i) => (sel === j ? { color: c.gold, width: 2.6, alpha: 0.95, head: 9 } : sel === i ? { color: c.violet, width: 2.6, alpha: 0.95, head: 9 } : { alpha: sel >= 0 ? 0.22 : 0.5 }),
                node: i => ({ stroke: i === sel ? c.ink : c.ink2, width: i === sel ? 2.4 : 1.4, halo: i === sel ? 'ink' : null,
                  sub: mode === 'kw' ? KW[i] + ' 次' : INDEG[i] + ' 票', subColor: mode === 'kw' ? c.muted : c.violet }),
              });
              if (spam) {
                const P = m.at(...SPAM_POS);
                nodePx(p, P, '灌水', { r: rr, stroke: c.accent, dash: [4, 3], width: 1.8, halo: sel === 6 ? 'accent' : null, nameColor: c.accent,
                  sub: mode === 'kw' ? KW_SPAM + ' 次' : '0 票', subColor: c.accent });
              }
              // 排行榜
              const rows = NAMES.map((nm, i) => ({ nm, i, v: mode === 'kw' ? KW[i] : INDEG[i] }));
              if (spam) rows.push({ nm: '灌水网页', i: 6, v: mode === 'kw' ? KW_SPAM : 0 });
              rows.sort((a, b) => b.v - a.v || a.i - b.i);
              const [lx, ly, lw, lh] = lst, rowH = Math.min(30, (lh - 22) / rows.length), vmax = Math.max(...rows.map(r => r.v)) || 1, small = rowH < 21;
              p.labelPx(mode === 'kw' ? '按关键词出现的次数' : '按收到的票数（入链）', lx, ly + 4, { size: small ? 10.5 : 12, color: c.muted });
              rows.forEach((r, k) => {
                const y = ly + (small ? 16 : 22) + k * rowH + rowH / 2, nameW = small ? 52 : 62, bw = Math.max(0, (lw - nameW - (small ? 36 : 54)) * r.v / vmax);
                const col = r.i === 6 ? c.accent : mode === 'kw' ? c.ink2 : c.violet;
                p.labelPx((k + 1) + '', lx, y, { size: 11, color: c.muted, mono: true });
                p.labelPx(r.nm, lx + 16, y, { size: small ? 10.5 : 12.5, weight: r.i === sel ? '700' : '500', color: r.i === 6 ? c.accent : c.ink });
                p.px(g => { g.globalAlpha = 0.75 * p.ga; g.fillStyle = col; g.fillRect(lx + nameW + 6, y - rowH * 0.24, bw, rowH * 0.48); });
                p.labelPx(String(r.v), lx + nameW + 12 + bw, y, { size: 11.5, mono: true, color: col });
              });
            },
          });
          p.o.cursor = 'pointer';
          p.pointer({ down(x, y) { if (!m) return; const k = pickNode(m, p.X(x), p.Y(y), R, spam); if (k >= 0) { sel = k; upd(); } } });
          const seg = W.seg([{ label: '数关键词', value: 'kw' }, { label: '数链接（票）', value: 'link' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const sb = W.btn('加一个灌水网页', () => { spam = !spam; if (!spam && sel === 6) sel = 0; sb.setLabel(spam ? '去掉灌水网页' : '加一个灌水网页'); if (spam) sel = 6; upd(); }, { small: true, icon: 'refresh' });
          F.controls.append(seg, sb);
          F.setCaption('点一个网页：{x|金色}箭头是它投出的票，{b|紫色}箭头是它收到的票。关键词次数为示意；这个 6 个网页的小网络贯穿整卷。');
          const ro = W.readouts(fig);
          const rS = W.readout('选中的网页', { parent: ro });
          const rO = W.readout('投出的票', { parent: ro, color: 'gold' });
          const rI = W.readout('收到的票', { parent: ro, color: 'violet' });
          function upd() {
            if (sel === 6) { rS.set('灌水网页'); rO.set('0'); rI.set('0'); }
            else {
              rS.set(NAMES[sel]);
              rO.set(LINKS[sel].length + '：' + LINKS[sel].map(i => NAMES[i]).join('、'));
              const ins = EDGES.filter(e => e[1] === sel).map(e => NAMES[e[0]]);
              rI.set(ins.length + '：' + ins.join('、'));
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 探索（关卡）：人人都来投票 ================= */
      {
        id: 'votes', kind: 'play', title: '人人都来投票', gate: true,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '把"重要"换成一个分数。一共 **100 分**，分给右图这 6 个网页——一个示意的小网络，这一卷各章都用它。',
            '**规则**：每个网页把自己的分数**平分**给它链接的网页。首页链接了 3 个网页，它的分数三等分；百科只链接首页，它的分数全给首页。',
            '于是每个网页都"应得"一个分数：别人分给它的票加起来。我们要找的是这样一组分数：每个网页**应得的正好等于现在的**——谁也不必再改。',
            '右图{x|金色柱子}是现在的分数，可以上下拖（总分保持 100）；{b|紫色横线}是按规则应得的分数；{t|朱色}是两者之差。先自己凑一凑。',
            '很难凑：改一个网页的分数，它投出去的票跟着变，别人应得的又变了。凑不出来，就按"**按规则重算一遍**"：每个网页都换成它应得的分数。一遍不够，就再按。',
          ]);
          W.callout(text, { kind: 'think', title: '目标', text: '所有的差加起来（**残差**）不到 1 分。' });

          const Mx = v => LA.mv(M, v);
          const resid = v => { const y = Mx(v); return y.reduce((s, yi, i) => s + Math.abs(yi - v[i]), 0); };
          let x = new Array(N).fill(100 / N), from = x.slice(), ta = 1, tw = null, presses = 0, done = !!ctx.done, told = false, lay = null;
          const disp = () => x.map((v, i) => from[i] + (v - from[i]) * ta);
          const F = W.figure(fig, { title: '6 个网页，100 分', legend: [['gold', '现在的分数 $\\vec x$'], ['violet', '应得的票'], ['accent', '差'], ['blue', '排名']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 400, grid: false, axes: false,
            draw(p) {
              const c = C(), wide = p.W >= 540 || p.H < 300, d = disp(), md = Mx(d), conv = resid(x) < 1;
              const net = wide ? [6, 6, p.W * 0.54 - 6, p.H - 12] : [4, 4, p.W - 8, p.H * 0.52];
              const br = wide ? [p.W * 0.55, 10, p.W * 0.45 - 12, p.H - 16] : [6, p.H * 0.54, p.W - 12, p.H * 0.46 - 6];
              const m = webMap(net);
              const R = i => Math.min(1, m.s / 80) * (14 + 22 * Math.sqrt(Math.max(0, d[i]) / 100));
              drawWeb(p, m, {
                r: R,
                edge: j => ({ color: c.gold, width: 0.6 + 0.32 * d[j] / OUT[j], alpha: 0.32 + 0.4 * Math.min(1, d[j] / OUT[j] / 12) }),
                node: i => ({ stroke: conv ? c.blue : c.gold, width: conv ? 2.4 : 1.6, halo: conv && i === order(x)[0] ? 'blue' : null, sub: fmt1(d[i]), subColor: conv ? c.blue : c.gold }),
                after: (j, i, e) => {
                  if (ta >= 1) return;
                  const t = U.smooth(U.clamp(ta / 0.75, 0, 1)), q = [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
                  const amt = from[j] / OUT[j], rr = 2 + 1.1 * Math.sqrt(amt);
                  p.px(g => { g.globalAlpha = (1 - U.smooth((ta - 0.7) / 0.3)) * p.ga; g.fillStyle = c.gold; g.beginPath(); g.arc(q[0], q[1], rr, 0, TAU); g.fill(); });
                },
              });
              // 柱状图
              const [bx, by, bw, bh] = br;
              const vmax = Math.max(60, Math.ceil(Math.max(...md, ...d) / 10) * 10);
              const ax0 = bx + 26, base = by + bh - (bh < 200 ? 16 : 22), top = by + (bh < 200 ? 8 : 14), sc = (base - top) / vmax;
              const slot = (bw - 30) / N, barW = Math.min(30, slot * 0.56);
              p.px(g => {
                g.strokeStyle = c.grid; g.lineWidth = 1; g.globalAlpha = p.ga;
                for (let v = 0; v <= vmax; v += 10) { const yy = Math.round(base - v * sc) + 0.5; g.beginPath(); g.moveTo(ax0, yy); g.lineTo(bx + bw, yy); g.stroke(); }
              });
              for (let v = 0; v <= vmax; v += 20) p.labelPx(String(v), ax0 - 5, base - v * sc, { size: 10.5, mono: true, color: c.muted, align: 'right' });
              const tops = [];
              for (let i = 0; i < N; i++) {
                const cx = ax0 + slot * (i + 0.5), h = d[i] * sc, ym = base - md[i] * sc, yx = base - h;
                p.px(g => {
                  g.globalAlpha = 0.85 * p.ga; g.fillStyle = conv ? Theme.a('blue', 0.75) : Theme.a('gold', 0.78);
                  g.fillRect(cx - barW / 2, yx, barW, h);
                  if (Math.abs(ym - yx) > 1) { g.globalAlpha = 0.9 * p.ga; g.fillStyle = Theme.a('accent', 0.55); g.fillRect(cx + barW / 2 + 1, Math.min(ym, yx), 4, Math.abs(ym - yx)); }
                  g.globalAlpha = p.ga; g.strokeStyle = c.violet; g.lineWidth = 2.4;
                  g.beginPath(); g.moveTo(cx - barW / 2 - 4, ym); g.lineTo(cx + barW / 2 + 4, ym); g.stroke();
                });
                p.labelPx(slot < 34 ? NAMES[i][0] : NAMES[i], cx, base + (bh < 200 ? 8 : 11), { size: bh < 200 ? 9.5 : 11.5, color: c.ink2, align: 'center' });
                tops.push([cx, yx]);
              }
              lay = { tops, base, sc };
            },
          });
          for (let i = 0; i < N; i++) {
            p.handle({
              get: () => (lay ? [p.ix(lay.tops[i][0]), p.iy(lay.tops[i][1])] : [-5, -5]),
              set: (wx, wy) => { if (lay) setBar(i, (lay.base - p.Y(wy)) / lay.sc); },
              color: 'gold', r: 6,
            });
          }
          const go = W.btn('按规则重算一遍', () => recompute(), { kind: 'primary', small: true, icon: 'step' });
          const rs = W.btn('均分重来', () => { stop(); x = new Array(N).fill(100 / N); from = x.slice(); presses = 0; upd(); }, { small: true, kind: 'quiet', icon: 'undo' });
          const rnd = W.btn('随便分一分', () => {
            stop(); const r = x.map(() => U.rand(0.2, 1)), s = r.reduce((a, b) => a + b, 0);
            x = r.map(v => v / s * 100); from = x.slice(); presses = 0; upd();
          }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(el('div', { class: 'btn-row' }, go, rs, rnd));
          F.setCaption('箭头越粗，投出去的票越多；节点越大，分数越高。重算时，{x|金色小点}就是沿着链接送出去的票。');
          const ro = W.readouts(fig);
          const rR = W.readout('残差（差加起来）', { parent: ro, color: 'accent' });
          const rN = W.readout('重算了几遍', { parent: ro });
          const rT = W.readout('现在的第一名', { parent: ro, color: 'gold' });
          function stop() { if (tw) { tw.stop(); tw = null; } ta = 1; }
          function setBar(i, v) {
            stop();
            v = U.clamp(v, 0, 60);
            const rest = 100 - x[i], nr = 100 - v;
            x = x.map((xj, j) => (j === i ? v : rest > 1e-9 ? xj * nr / rest : nr / (N - 1)));
            from = x.slice();
            upd();
          }
          function recompute() {
            stop();
            from = x.slice(); x = Mx(x); presses++; ta = 0;
            tw = U.tween(950, e => { ta = e; p.request(); }, () => { tw = null; ta = 1; p.request(); }, t => t);
            upd();
          }
          function upd() {
            const r = resid(x), top = order(x)[0];
            rR.set(fmt1(r) + ' 分' + (r < 1 ? ' ✓' : ''));
            rN.set(presses + ' 遍');
            rT.set(NAMES[top] + ' ' + fmt1(x[top]));
            if (r < 1 && !done) { done = true; ctx.complete(); }
            if (r < 1 && !told) {
              told = true;
              more(ctx, text, [
                '残差不到 1 分了：每个网页现在的分数，几乎正好等于别人投给它的票。这组分数就是{k|排名}：' + '<span class="z2w-rank">' + rankText(STAT) + '</span>。',
                '看看**百科**：它的入链最多（4 条），首页只有 3 条，可第一名是**首页**。原因是百科把自己的全部分数都投给了首页——而百科自己的分数很高。**票的分量，比票数要紧。**',
                '"按规则重算一遍"，其实就是把分数这一列数乘了一次矩阵（下一幕）。1998 年的论文里，佩奇与布林说 PageRank 可以用一个简单的迭代算法算出来，说的就是这样一遍遍地重算。',
                '真正的 PageRank 还加了一点"随机跳转"（第七、八章），数字会变成 <span class="z2w-rank">' + rankText(PR) + '</span>——名次不变。',
              ]);
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：一个循环，一个方程 ================= */
      {
        id: 'circular', kind: 'lesson', title: '一个循环，一个方程',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            title: '为什么要写成矩阵',
            text: '上一幕只有 6 个网页，规则可以一条条写。可网上有几十亿个网页，就是几十亿条"应得的票 = 别人投来的票之和"。能不能把它们**一次写完**？卷一已经备好了工具：矩阵乘向量。',
          });
          U.paras(text, [
            '把 6 个分数排成一列 $\\cx{\\vec x}$。首页应得的票是 $\\tfrac12x_{\\text{新闻}}+x_{\\text{百科}}+\\tfrac12x_{\\text{商店}}$：新闻、商店各分给它一半，百科全给了它。',
            '每个网页一行，系数排成一张 $6\\times6$ 的表，就是**投票矩阵** $M$。它的第 $j$ 列写着网页 $j$ 的票怎么分：链接了谁，谁那一格就是 $1/(\\text{出链数})$，其余是 0。',
          ]);
          W.keybox(text, {
            title: '一个循环定义，一个方程',
            tex: '\\cb{M\\vec x}=\\cx{\\vec x}',
            note: '$M$ 的第 $j$ 列：网页 $j$ 投出去的票，每列加起来是 1。$\\cb{M\\vec x}$ 的第 $i$ 个数：网页 $i$ 应得的票。',
          });
          U.paras(text, [
            '卷一说过：$M\\vec x$ 是 $x_1$ 份第一列、$x_2$ 份第二列……加起来。放在这里就是：每个网页拿出自己的分数，按自己那一列的比例分出去。',
            '每列和为 1，意思是每个网页投出去的正好是自己的全部分数，不多不少。所以**总分不变**：$M\\vec x$ 各项之和总等于 $\\vec x$ 各项之和。',
            '右图拖动"乘了几次"：从均分出发一次次乘 $M$，{x|金色}的 $\\vec x$ 与{b|紫色}的 $M\\vec x$ 越来越像，最后成了同一列数（{k|蓝色}）。点矩阵的一格，看那一行、那一列。',
            '于是排名是一个很特别的向量：**被 $M$ 乘了以后不变**。卷一里，矩阵总在把向量转来转去、拉来拉去；乘了以后方向不变的向量，叫作**特征向量**——第二章的主角。',
          ]);
          W.quiz(text, {
            q: '论坛链接了百科、博客、商店。$M$ 里"论坛"那一列是？（从上到下：首页、新闻、百科、论坛、博客、商店）',
            options: ['$(0,0,\\tfrac13,0,\\tfrac13,\\tfrac13)$', '$(0,0,1,0,1,1)$', '$(0,0,\\tfrac12,0,\\tfrac12,0)$', '$(\\tfrac16,\\tfrac16,\\tfrac16,\\tfrac16,\\tfrac16,\\tfrac16)$'],
            answer: 0, cols: 2,
            explain: '论坛有 3 条出链，每条分到 $\\tfrac13$；没链接的网页那一格是 0。三格加起来是 1。第二个选项每格是 1，列和变成 3——论坛凭空多投了两份票。',
          });
          U.paras(text, ['还剩三个问题：这样的 $\\vec x$ 一定有吗（第三章）？只有一个吗（第七章）？几十亿个网页怎么算（第四、八章）？']);

          let k = 0, rowSel = 0, colSel = 2, mode = 'row', geo = null;
          const x0 = new Array(N).fill(100 / N);
          const xk = () => { let v = x0.slice(); for (let i = 0; i < k; i++) v = LA.mv(M, v); return v; };
          const cellTxt = v => (v < 1e-9 ? '' : Math.abs(v - 1) < 1e-9 ? '1' : Math.abs(v - 0.5) < 1e-9 ? '½' : Math.abs(v - 1 / 3) < 1e-9 ? '⅓' : LA.frac(v));
          const F = W.figure(fig, { title: '$M\\vec x$：每个网页按自己那一列分票', legend: [['gold', '$\\vec x$'], ['violet', '$M\\vec x$'], ['blue', '不变的排名']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), v = xk(), mv = LA.mv(M, v), r = mv.reduce((s, y, i) => s + Math.abs(y - v[i]), 0), same = r < 0.05;
              const lab = Math.min(44, p.W * 0.09), vw = Math.min(62, p.W * 0.13), sym = Math.min(26, p.W * 0.05);
              const cs = Math.max(20, Math.min(52, (p.W - lab - 2 * vw - 2 * sym - 26) / N));
              const totalW = lab + cs * N + sym + vw + sym + vw;
              const ox = Math.max(4, (p.W - totalW) / 2), head = 26, foot = 26, rh = Math.min(cs, (p.H - head - foot) / N);
              const oy = head + Math.max(0, (p.H - head - foot - rh * N) / 2);
              const mx0 = ox + lab, vx = mx0 + cs * N + sym, wx = vx + vw + sym;
              const fs = cs < 30 ? 10.5 : 13;
              geo = { mx0, oy, cs, rh };
              p.px(g => {
                g.globalAlpha = p.ga;
                // 选中的行 / 列
                if (mode === 'row') { g.fillStyle = Theme.a('violet', 0.16); g.fillRect(mx0, oy + rowSel * rh, cs * N, rh); }
                else { g.fillStyle = Theme.a('gold', 0.16); g.fillRect(mx0 + colSel * cs, oy, cs, rh * N); }
                // 格子
                for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
                  const val = M[i][j];
                  if (val > 0) { g.fillStyle = Theme.a('ink', 0.05 + 0.18 * val); g.fillRect(mx0 + j * cs + 2, oy + i * rh + 2, cs - 4, rh - 4); }
                }
                g.strokeStyle = c.grid; g.lineWidth = 1;
                for (let i = 0; i <= N; i++) { g.beginPath(); g.moveTo(mx0, oy + i * rh + 0.5); g.lineTo(mx0 + cs * N, oy + i * rh + 0.5); g.stroke(); }
                for (let j = 0; j <= N; j++) { g.beginPath(); g.moveTo(mx0 + j * cs + 0.5, oy); g.lineTo(mx0 + j * cs + 0.5, oy + rh * N); g.stroke(); }
                // 括号
                const br = (x, w) => { g.strokeStyle = c.ink2; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 6, oy - 3); g.lineTo(x, oy - 3); g.lineTo(x, oy + rh * N + 3); g.lineTo(x + 6, oy + rh * N + 3); g.stroke();
                  g.beginPath(); g.moveTo(x + w - 6, oy - 3); g.lineTo(x + w, oy - 3); g.lineTo(x + w, oy + rh * N + 3); g.lineTo(x + w - 6, oy + rh * N + 3); g.stroke(); };
                br(mx0 - 4, cs * N + 8); br(vx, vw); br(wx, vw);
              });
              for (let j = 0; j < N; j++) p.labelPx(NAMES[j], mx0 + (j + 0.5) * cs, oy - 13, { size: fs - 1, color: mode === 'col' && j === colSel ? c.gold : c.muted, align: 'center', weight: mode === 'col' && j === colSel ? '700' : '500' });
              for (let i = 0; i < N; i++) {
                const yy = oy + (i + 0.5) * rh;
                p.labelPx(NAMES[i], mx0 - 9, yy, { size: fs - 1, color: mode === 'row' && i === rowSel ? c.violet : c.muted, align: 'right', weight: mode === 'row' && i === rowSel ? '700' : '500' });
                for (let j = 0; j < N; j++) { const t = cellTxt(M[i][j]); if (t) p.labelPx(t, mx0 + (j + 0.5) * cs, yy, { size: fs + 1, color: c.ink, align: 'center', num: true }); }
                const hiX = mode === 'col' && i === colSel, hiY = mode === 'row' && i === rowSel;
                p.labelPx(fmt1(v[i]), vx + vw / 2, yy, { size: fs, mono: true, color: same ? c.blue : c.gold, align: 'center', weight: hiX ? '700' : '500' });
                p.labelPx(fmt1(mv[i]), wx + vw / 2, yy, { size: fs, mono: true, color: same ? c.blue : c.violet, align: 'center', weight: hiY ? '700' : '500' });
              }
              const midY = oy + rh * N / 2;
              p.labelPx('×', vx - sym / 2, midY, { size: 16, color: c.ink2, align: 'center' });
              p.labelPx('=', wx - sym / 2, midY, { size: 16, color: c.ink2, align: 'center' });
              p.labelPx('x', vx + vw / 2, oy - 13, { size: 13, math: true, color: same ? c.blue : c.gold, align: 'center' });
              p.labelPx('Mx', wx + vw / 2, oy - 13, { size: 13, math: true, color: same ? c.blue : c.violet, align: 'center' });
              // 列和
              const sy = oy + rh * N + 13;
              p.labelPx('列和', mx0 - 9, sy, { size: 10.5, color: c.muted, align: 'right' });
              for (let j = 0; j < N; j++) p.labelPx('1', mx0 + (j + 0.5) * cs, sy, { size: 11, color: c.muted, align: 'center', num: true });
            },
          });
          p.o.cursor = 'pointer';
          p.pointer({
            down(wx, wy) {
              if (!geo) return;
              const px = p.X(wx), py = p.Y(wy), j = Math.floor((px - geo.mx0) / geo.cs), i = Math.floor((py - geo.oy) / geo.rh);
              if (i < 0 || i >= N || j < 0 || j >= N) return;
              rowSel = i; colSel = j; upd();
            },
          });
          const eq = eqStrip(F);
          const sl = W.slider({ label: '乘了几次 $k$', min: 0, max: 25, step: 1, value: k, color: 'gold', fmt: v => v + ' 次', onInput: v => { k = v; upd(); } });
          const seg = W.seg([{ label: '看一行：收到的票', value: 'row' }, { label: '看一列：投出的票', value: 'col' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(sl, seg);
          F.setCaption('$\\vec x=M^k\\vec x_0$，$\\vec x_0$ 是均分（每页 16.7 分）。点矩阵的一格，选中它所在的行和列。');
          const ro = W.readouts(fig);
          const rSum = W.readout('总分：$\\vec x$ 与 $M\\vec x$', { parent: ro });
          const rRes = W.readout('残差 $\\sum|M\\vec x-\\vec x|$', { parent: ro, color: 'accent' });
          function upd() {
            const v = xk(), mv = LA.mv(M, v), r = mv.reduce((s, y, i) => s + Math.abs(y - v[i]), 0);
            rSum.set(fmt1(v.reduce((a, b) => a + b, 0)) + ' / ' + fmt1(mv.reduce((a, b) => a + b, 0)));
            rRes.set(U.fmt(r, r < 0.1 ? 3 : 1, { fixed: true }) + ' 分');
            const nm = i => '\\text{' + NAMES[i] + '}';
            if (mode === 'row') {
              const i = rowSel, terms = [];
              for (let j = 0; j < N; j++) if (M[i][j] > 0) terms.push((Math.abs(M[i][j] - 1) < 1e-9 ? '' : LA.texNum(M[i][j])) + '\\cx{' + fmt1(v[j]) + '}');
              eq.set(U.tex('(\\cb{M\\vec x})_{' + nm(i) + '}=' + terms.join('+') + '=\\cb{' + fmt1(mv[i]) + '}'));
            } else {
              const j = colSel, to = LINKS[j];
              eq.set(U.tex('\\cx{x}_{' + nm(j) + '}=\\cx{' + fmt1(v[j]) + '}') + '&nbsp; 平分给 ' + to.map(i => NAMES[i]).join('、') + '，每家 ' + U.tex(LA.texNum(1 / to.length) + '\\times\\cx{' + fmt1(v[j]) + '}=' + fmt1(v[j] / to.length)));
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 叙事：路线图 ================= */
      {
        id: 'route', kind: 'story', title: '路线图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '把序章连起来：网页的重要性是一个循环定义；写成矩阵，它变成一个方程 $M\\vec x=\\vec x$；排名就是一个**乘了 $M$ 以后不变的向量**。',
            '"不变"是这一卷的主题。一个矩阵会把几乎所有向量都转开，只有少数几个方向**不转**、只伸缩——这些方向与伸缩的倍数，叫作**特征向量**与**特征值**。',
            '要把排名真正算出来，还要一件件解决：',
          ]);
          L.ul(text, [
            '**换个角度看矩阵**：换一组基，同一个变换换一副面孔（第一章）；',
            '**哪些方向不变，伸缩几倍**：特征向量与特征值（第二、三章）；',
            '**乘很多次会怎样**：为什么一遍遍重算会收敛（第四、五章）；',
            '**随机游走**：把投票看成一个在网上乱点的人（第六章）；',
            '**排名唯一吗**：有死胡同、有出不去的小圈子时怎么办（第七章）；',
            '最后，用谷歌矩阵与幂迭代，把排名算出来（第八章）。',
          ]);
          U.paras(text, [
            '右边是路线：八章，八块拼图。第二张图预告了终点：从均分出发一轮轮相乘，误差每一轮都缩小差不多同一个倍数——每一轮只用加法和乘法。',
          ]);
          const take = el('div', { class: 'btn-row' }, W.btn('收下「终极问题」卡', () => { ctx.award('b0-q'); }, { kind: 'primary', small: true, icon: 'cards' }));
          text.appendChild(take);
          Book.quest(fig, { upTo: 'web', title: '八块拼图' });

          /* 预告：误差（对数刻度）随轮数下降 */
          const K = 30;
          const series = d => {
            const P = d >= 1 ? M : WEB.google(d), star = LA.stationary(P);
            let v = new Array(N).fill(1 / N); const err = [], xs = [v];
            for (let i = 0; i <= K; i++) { err.push(Math.max(...v.map((q, j) => Math.abs(q - star[j])))); v = LA.mv(P, v); xs.push(v); }
            return { err, xs };
          };
          const S = { link: series(1), jump: series(0.85) };
          let which = 'jump', kk = 11;
          const F = W.figure(fig, { title: '预告：一轮轮相乘，排名稳定下来', legend: [['accent', '误差'], ['blue', '第 k 轮的排名']] });
          const lg = e => Math.log10(Math.max(1e-12, e));
          const p = new Plot(F.body, {
            xmin: -2.2, xmax: K + 0.8, ymin: -7.6, ymax: 0.6, height: 260, grid: false, axes: false,
            draw(p) {
              const c = C(), s = S[which], o = S[which === 'link' ? 'jump' : 'link'];
              for (let e = 0; e >= -7; e--) {
                p.seg(0, e, K, e, { color: c.grid, width: 1, glow: false });
                p.label(e === 0 ? '1' : '10' + (e === -1 ? '⁻¹' : e === -2 ? '⁻²' : e === -3 ? '⁻³' : e === -4 ? '⁻⁴' : e === -5 ? '⁻⁵' : e === -6 ? '⁻⁶' : '⁻⁷'), -0.6, e, { size: 10.5, color: c.muted, align: 'right', num: true });
              }
              for (let t = 0; t <= K; t += 5) p.label(String(t), t, -7.6, { dy: -2, size: 10.5, color: c.muted, align: 'center', num: true, base: 'bottom' });
              p.seg(0, -4, K, -4, { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.7 });
              p.path(o.err.map((e, i) => [i, lg(e)]), { color: c.muted, width: 1.4, alpha: 0.6, dash: [5, 4] });
              p.path(s.err.map((e, i) => [i, lg(e)]), { color: c.accent, width: 2.4 });
              s.err.forEach((e, i) => p.dot(i, lg(e), { color: c.accent, r: i === kk ? 5 : 2.2, glow: i === kk }));
              p.vline(kk, { color: c.ink2, alpha: 0.5 });
              p.label('轮数 k', K, -7.1, { size: 11, color: c.muted, align: 'right' });
            },
          });
          const sl = W.slider({ label: '第 $k$ 轮', min: 0, max: K, step: 1, value: kk, fmt: v => v + ' 轮', onInput: v => { kk = v; upd(); } });
          const seg = W.seg([{ label: '只跟着链接', value: 'link' }, { label: '加 15% 随机跳转', value: 'jump' }], { value: which, onChange: v => { which = v; upd(); } });
          F.controls.append(seg, sl);
          F.setCaption('误差 = 各网页分数（总分为 1）与最终排名之差的最大值，纵轴每格差 10 倍。折线几乎是直的：误差每轮乘上差不多同一个数——第四章会说明它由第二大的特征值决定。虚线是另一种算法。');
          const ro = W.readouts(fig);
          const rE = W.readout('误差', { parent: ro, color: 'accent' });
          const rQ = W.readout('比上一轮缩到', { parent: ro });
          const rT = W.readout('这一轮的前三名', { parent: ro, color: 'blue' });
          function upd() {
            const s = S[which], e = s.err[kk];
            rE.set(e < 1e-3 ? e.toExponential(1).replace('e-', '×10⁻').replace(/⁻(\d)/, (_, d) => '⁻' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) : U.fmt(e, 4, { fixed: true }));
            rQ.set(kk > 0 ? '× ' + U.fmt(s.err[kk] / s.err[kk - 1], 3, { fixed: true }) : '—');
            rT.set(order(s.xs[kk]).slice(0, 3).map(i => NAMES[i]).join(' · '));
            p.request();
          }
          upd();
        },
      },
    ],
  });
})();
