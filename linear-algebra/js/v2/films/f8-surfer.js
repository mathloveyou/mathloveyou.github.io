/* =========================================================
   长镜头 · 卷二第八章 —— 随机冲浪者（插在 poweriter 之后，约 70 秒）
   示意网络（LA.WEB）上：
   → 一个冲浪者掷骰子：85% 沿链接点、15% 跳到任意网页
   → 一百八十个冲浪者同时出发：各网页上的人数比例 ≈ G^k x₀（幂迭代）
   → 数访问次数：节点随访问比例长大，柱子慢慢贴近 PageRank
   → 不再派人去点，直接乘 G：误差每轮约乘 |λ₂|，十来轮落在蓝线上
   → 排名出来：首页第一，入链最多的百科第二（它把全部的票投给了首页）
   画面是时间的纯函数：所有冲浪者的路线由固定种子的伪随机数事先算好；数字由 LA.WEB 实时算出。
   画网络的小工具来自 c8-surfer.js 的 window.Z2Surfer。
   ========================================================= */
(function () {
  'use strict';
  const Z = window.Z2Surfer;
  if (!Z || !window.LA || !LA.WEB) return;
  const WEB = LA.WEB, N = WEB.n, NAMES = WEB.names, POS = Z.POS6, PI = Z.PI6, ORD = Z.ORDER6, D = Z.D85;
  const G = WEB.google(D);
  const TAU = Math.PI * 2;
  const f3 = Z.f3;
  const sciF = v => { if (v >= 1e-3) return v.toFixed(3); const e = Math.floor(Math.log10(v)); return (v / Math.pow(10, e)).toFixed(1) + ' × 10' + Z.sup(e); };

  /* ---------- 幂迭代 ---------- */
  const XS = [new Array(N).fill(1 / N)];
  for (let k = 0; k < 16; k++) XS.push(LA.mv(G, XS[k]));
  const ERR = XS.map(x => Z.l1(x, PI));

  /* ---------- 冲浪者的路线（固定种子） ---------- */
  function hopFrom(u, rnd) {
    const out = WEB.links[u];
    if (rnd() < D && out.length) return { to: out[Math.floor(rnd() * out.length)], jump: false };
    return { to: Math.floor(rnd() * N), jump: true };
  }
  function walk(seed, start, hops) {
    const rnd = Z.rng(seed), at = [start], jump = [false];
    for (let h = 0; h < hops; h++) { const s = hopFrom(at[h], rnd); at.push(s.to); jump.push(s.jump); }
    return { at, jump };
  }
  // 一个冲浪者：从百科出发；挑一条前两步沿链接、前 11 步里至少跳走两次的路线，好看清两种走法
  let ONE = null;
  for (let seed = 1; seed < 500 && !ONE; seed++) {
    const w = walk(seed, 2, 16);
    const nj = w.jump.slice(1, 12).filter(Boolean).length;
    if (!w.jump[1] && !w.jump[2] && nj >= 2 && nj <= 3) ONE = w;
  }
  if (!ONE) ONE = walk(7, 2, 16);
  const NS = 180, HOPS = 130;
  const MANY = U.range(NS).map(s => walk(9001 + s * 7919, s % N, HOPS));
  const OCC = [], CUM = [];
  for (let h = 0; h <= HOPS; h++) {
    const o = new Array(N).fill(0);
    MANY.forEach(w => { o[w.at[h]]++; });
    OCC.push(o);
    CUM.push(o.map((v, i) => v + (h ? CUM[h - 1][i] : 0)));
  }
  const occFrac = h => OCC[h].map(v => v / NS);
  const cumFrac = h => CUM[h].map(v => v / (NS * (h + 1)));

  /* ---------- 时间表 ---------- */
  const T1 = 1.4, HD1 = 1.0;          // one：每 1 秒一步
  const T2 = 1.5, HD2 = 0.6;          // many：每 0.6 秒一步，走 20 步
  const H2 = 20;
  const HD3 = 0.13;                   // count：飞快地走
  const T4 = 1.6, RD = 1.0, R4 = 11;  // power：每秒一轮

  /* ---------- 版面 ---------- */
  const VIEW = [-3.55, 8.3, -2.1, 3.5];
  const BX = 4.95, BS = 6.4, LX = 4.78;      // 柱子的起点、每单位概率的长度、名字的位置
  const rowY = r => 2.55 - r * 0.8;
  // 画面比正文里的图高一些：把网络竖着拉开一点
  const PF = POS.map(([x, y]) => [x, 0.55 + (y - 0.5) * 1.4]);
  const GF = { pos: PF, names: NAMES, links: WEB.links };
  const ease = U.smoother;

  Book.film('surfer', {
    after: 'poweriter', id: 'film', title: '长镜头：随机冲浪者',
    intro: [
      '这段**长镜头**把前三幕串成一气：先是一个冲浪者掷骰子，再是一百八十个冲浪者一起走；数一数访问次数，它慢慢贴近 PageRank；最后不再派人去点，直接一遍遍乘 $G$。',
    ],
    outro: [
      '冲浪者的路线是用固定种子的随机数事先算好的（示意），所以每次播放都一样，可以随意拖动。接下来的证明说明：为什么误差每轮至多乘 $0.85$。',
    ],
    film: {
      title: '随机冲浪者',
      aspect: 0.6,
      legend: [['gold', '冲浪者 · 分布'], ['violet', '$G^k\\vec x_0$'], ['blue', 'PageRank']],
      plot: { grid: false, axes: false, equal: true },
      steps: [
        { id: 'one', dur: 14, title: '一个冲浪者，掷骰子', tex: 'G=0.85\\,M+\\frac{0.15}{6}\\,\\mathbf 1\\mathbf 1^{\\mathsf T}',
          say: ['一个冲浪者，从百科出发。每一步，他掷一次骰子。', '85% 的时候，在这一页的链接里随便点一个；15% 的时候，烦了，跳到任意一个网页。', '一步一步，他在网上游荡：下一步去哪里，只取决于他现在在哪里。'] },
        { id: 'many', dur: 14, title: '一百八十个冲浪者', tex: '\\cx{\\vec x_k}=G^k\\,\\cx{\\vec x_0}',
          say: ['一百八十个冲浪者，一开始每个网页 30 个：均匀分布。', '每一步大家各掷各的骰子。各网页上的人数比例，几乎就是 $G^k\\vec x_0$（紫色短线）。', '人多的网页，下一步流出去的人也多：几步之后，分布就不怎么变了。'] },
        { id: 'count', dur: 16, title: '数一数访问次数', tex: '\\frac{\\text{访问次数}}{\\text{总次数}}\\;\\longrightarrow\\;\\ck{\\vec\\pi}',
          say: ['现在数一数：每个网页一共被访问了多少次。', '走得越久，访问比例越贴近 PageRank（蓝线）——可是贴近得很慢，还带着随机的抖动。'] },
        { id: 'power', dur: 14, title: '不派人去点：直接乘 G', tex: '\\cb{\\vec x_{k+1}}=G\\,\\cx{\\vec x_k},\\qquad\\lVert\\cx{\\vec x_k}-\\ck{\\vec\\pi}\\rVert\\le 2\\cdot 0.85^{\\,k}',
          say: ['不必真的派人去点：把"人"按概率分下去，就是乘一次 $G$。', '误差一轮比一轮小，后来稳定在每轮约乘 ' + Z.LAM2.toFixed(2) + '（$|\\lambda_2|$）。十来轮，金色的柱子就落在蓝线上。'] },
        { id: 'rank', dur: 12, title: '排名', tex: '\\ck{\\vec\\pi}=G\\,\\ck{\\vec\\pi}:\\ ' + ORD.slice(0, 3).map(i => '\\text{' + NAMES[i] + '}\\ ' + f3(PI[i])).join(',\\ ') + ',\\dots',
          say: ['排名出来了：' + NAMES[ORD[0]] + '第一，' + NAMES[ORD[1]] + '第二。', '百科的入链最多（' + WEB.indeg[2] + ' 条），可它把全部的票都投给了首页。', '链接写成的矩阵，它的特征向量，就是排名。'] },
      ],
      camera(p) { p.camera(VIEW[0], VIEW[1], VIEW[2], VIEW[3]); },
      draw(p, A) {
        const c = Theme.c, ctx = p.ctx;
        /* ---------- 这一刻要画什么 ---------- */
        let vec = null, tick = null, tickCol = c.violet, barCol = c.gold, hud = [], surf = null, sorted = 0;
        if (A.on('one')) {
          const s = A.sec('one');
          const h = U.clamp(Math.floor((s - T1) / HD1), -1, 13), f = h < 0 ? 0 : U.clamp((s - T1 - h * HD1) / HD1, 0, 1);
          surf = { kind: 'one', h, f };
          const cnt = new Array(N).fill(0);
          for (let k = 0; k <= Math.max(0, h + (f > 0.7 ? 1 : 0)); k++) cnt[ONE.at[k]]++;
          const tot = cnt.reduce((a, b) => a + b, 0);
          vec = cnt.map(v => v / tot);
          const cur = h >= 0 ? ONE.jump[h + 1] : null;
          hud = [['第几步', String(Math.max(0, h + (f > 0.7 ? 1 : 0))), 'gold'], ['这一步', h < 0 ? '—' : cur ? '跳走（0.15）' : '沿链接（0.85）', cur ? 'accent' : 'gold']];
        } else if (A.on('many')) {
          const s = A.sec('many');
          const h = U.clamp(Math.floor((s - T2) / HD2), -1, H2 - 1), f = h < 0 ? 0 : U.clamp((s - T2 - h * HD2) / HD2, 0, 1);
          surf = { kind: 'many', h, f };
          const hv = Math.max(0, h + (f > 0.7 ? 1 : 0));
          vec = occFrac(hv);
          tick = XS[Math.min(hv, XS.length - 1)];
          hud = [['第几步', String(hv), 'gold'], ['冲浪者', NS + ' 个', 'gold']];
        } else if (A.on('count')) {
          const s = A.sec('count');
          const h = U.clamp(H2 + Math.floor(s / HD3), H2, HOPS - 1), f = U.clamp((s - (h - H2) * HD3) / HD3, 0, 1);
          surf = { kind: 'many', h, f, fast: true };
          vec = cumFrac(h);
          tick = PI; tickCol = c.blue;
          const dev = Math.max(...vec.map((v, i) => Math.abs(v - PI[i])));
          hud = [['访问次数', String(NS * (h + 1)), 'gold'], ['与 PageRank 最多相差', dev.toFixed(3), 'accent']];
        } else if (A.on('power')) {
          const s = A.sec('power');
          const r = U.clamp(Math.floor((s - T4) / RD), -1, R4 - 1), f = r < 0 ? 0 : ease(U.clamp((s - T4 - r * RD) / (RD * 0.6), 0, 1));
          const r0 = Math.max(0, r);
          vec = r < 0 ? XS[0] : XS[r].map((v, i) => U.lerp(v, XS[r + 1][i], f));
          tick = PI; tickCol = c.blue;
          const kk = r < 0 ? 0 : r + (f > 0.5 ? 1 : 0);
          hud = [['第几轮', String(kk), 'gold'], ['误差 ‖x − π‖', sciF(ERR[kk]), 'accent'], ['这一轮 ×', kk ? (ERR[kk] / ERR[kk - 1]).toFixed(2) : '—', 'ink2']];
          surf = { kind: 'fade', a: 1 - A.e('power', 0, 0.12) };
        } else {
          vec = PI; tick = null; barCol = c.blue;
          sorted = A.e('rank', 0.08, 0.32);
          hud = [['入链最多', '百科 ' + WEB.indeg[2] + ' 条', 'gold'], ['排名第一', NAMES[ORD[0]] + ' ' + f3(PI[ORD[0]]), 'blue']];
        }

        /* ---------- 节点大小与边 ---------- */
        const grow = A.reached('many') ? (A.on('many') ? A.e('many', 0, 0.15) : 1) : 0;
        const sc = Z.pxScale(p), RAD = i => sc * U.lerp(18, 13 + 34 * Math.sqrt(Math.max(0, vec[i])), grow);
        const flow = A.on('power') || A.on('rank');
        const hl = A.on('rank') ? A.e('rank', 0.38, 0.55) : 0;
        Z.drawGraph(p, GF, {
          r: RAD, scale: 1,
          node: i => ({ color: c.blue, fill: 0.12 + (grow ? 1.2 * vec[i] : 0.1), label: '' }),
          edge: (j, i) => {
            if (j === 2 && i === 0 && hl > 0) return { color: c.gold, width: U.lerp(1.2, 3 + 30 * D * PI[2], hl), alpha: 0.95, label: hl > 0.6 ? '百科的全部票' : null };
            if (flow) { const v = D * vec[j] / WEB.links[j].length; return { color: c.ink2, width: 1 + 16 * v, alpha: 0.42, glow: false }; }
            return { color: c.ink2, width: 1.1, alpha: 0.32, glow: false };
          },
        });

        /* ---------- 冲浪者 ---------- */
        const edgeCache = {};
        const geom = (a, b) => {
          const k = a * N + b;
          if (!edgeCache[k]) edgeCache[k] = Z.edgeGeom(p, PF[a], PF[b], RAD(a), RAD(b), Z.bendOf(WEB.links, a, b));
          return edgeCache[k];
        };
        const P = i => [p.X(PF[i][0]), p.Y(PF[i][1])];
        if (surf && surf.kind === 'one') {
          const { h, f } = surf;
          if (h < 0) { const q = P(ONE.at[0]); dotPx(q, 7, c.gold, 1, true); }
          else {
            const a = ONE.at[h], b = ONE.at[h + 1], jump = ONE.jump[h + 1], m = ease(U.clamp(f / 0.7, 0, 1));
            // 走过的路（淡）
            for (let k = Math.max(0, h - 4); k < h; k++) if (!ONE.jump[k + 1]) Z.strokeEdge(p, geom(ONE.at[k], ONE.at[k + 1]), { color: c.gold, width: 1.6, alpha: 0.18 + 0.1 * (k - h + 4), glow: false });
            if (!jump) {
              const e = geom(a, b);
              Z.strokeEdge(p, e, { color: c.gold, width: 2.2, alpha: 0.8 });
              dotPx(e.at(e.t0 + (e.t1 - e.t0) * m), 7, c.gold, 1, m >= 1);
            } else {
              const qa = P(a), qb = P(b);
              p.px(cx => { cx.setLineDash([3, 5]); cx.strokeStyle = c.gold; cx.globalAlpha = 0.6 * p.ga; cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(qa[0], qa[1]); cx.quadraticCurveTo((qa[0] + qb[0]) / 2, Math.min(qa[1], qb[1]) - 50, qb[0], qb[1]); cx.stroke(); cx.setLineDash([]); });
              if (m < 0.5) dotPx(qa, 7, c.gold, 1 - m * 2, false); else dotPx(qb, 7, c.gold, m * 2 - 1, m >= 1);
              p.labelPx('跳！', (qa[0] + qb[0]) / 2, Math.min(qa[1], qb[1]) - 44, { align: 'center', size: 13, color: c.accent, bg: true, weight: '700' });
            }
          }
        } else if (surf && (surf.kind === 'many' || surf.kind === 'fade')) {
          const h = surf.kind === 'fade' ? HOPS - 1 : surf.h, f = surf.kind === 'fade' ? 1 : surf.f;
          const al = surf.kind === 'fade' ? surf.a : surf.fast ? 0.55 : 0.85;
          if (al > 0.01) {
            ctx.save();
            ctx.fillStyle = c.gold;
            const m = ease(U.clamp(f / (surf.fast ? 0.85 : 0.7), 0, 1));
            MANY.forEach((w, s) => {
              const hh = Math.max(0, h);
              const a = w.at[hh], b = w.at[Math.min(hh + 1, HOPS)], jump = w.jump[Math.min(hh + 1, HOPS)];
              const ang = s * 2.39996, rr = Math.sqrt(((s * 37) % 11 + 0.5) / 11);
              let q, aa = al;
              if (h < 0 || surf.kind === 'fade') { const r = RAD(a) * 0.62 * rr, o = P(a); q = [o[0] + Math.cos(ang) * r, o[1] + Math.sin(ang) * r]; }
              else if (!jump && a !== b) {
                const e = geom(a, b), base = e.at(e.t0 + (e.t1 - e.t0) * m);
                const ra = RAD(a) * 0.62 * rr * (1 - m), rb = RAD(b) * 0.62 * rr * m;
                const jx = Math.cos(ang) * (m < 0.5 ? ra : rb), jy = Math.sin(ang) * (m < 0.5 ? ra : rb);
                q = m <= 0 ? [P(a)[0] + Math.cos(ang) * RAD(a) * 0.62 * rr, P(a)[1] + Math.sin(ang) * RAD(a) * 0.62 * rr]
                  : m >= 1 ? [P(b)[0] + Math.cos(ang) * RAD(b) * 0.62 * rr, P(b)[1] + Math.sin(ang) * RAD(b) * 0.62 * rr] : [base[0] + jx, base[1] + jy];
              } else {
                const src = m < 0.5 ? a : b, r = RAD(src) * 0.62 * rr, o = P(src);
                q = [o[0] + Math.cos(ang) * r, o[1] + Math.sin(ang) * r];
                aa = al * (a === b ? 1 : m < 0.5 ? 1 - m * 2 : m * 2 - 1);
              }
              ctx.globalAlpha = aa * p.ga;
              ctx.beginPath(); ctx.arc(q[0], q[1], 2.3, 0, TAU); ctx.fill();
            });
            ctx.restore();
          }
        }
        function dotPx(q, r, col, a, halo) {
          p.px(cx => {
            cx.globalAlpha = a * p.ga;
            if (halo) { cx.fillStyle = Theme.a(col, 0.25); cx.beginPath(); cx.arc(q[0], q[1], r + 7, 0, TAU); cx.fill(); }
            cx.fillStyle = col; cx.beginPath(); cx.arc(q[0], q[1], r, 0, TAU); cx.fill();
          });
        }

        /* ---------- 网页的名字（画在冲浪者上面） ---------- */
        for (let i = 0; i < N; i++) { const q = P(i); p.labelPx(NAMES[i], q[0], q[1], { align: 'center', size: 12, color: c.ink, weight: '600', bg: true }); }
        /* ---------- 柱状图（右边，横放） ---------- */
        const ba = A.reached('many') ? 1 : A.e('one', 0.05, 0.2) * 0.85;
        if (ba > 0.01) p.group(ba, () => {
          p.label(A.on('one') ? '他停留的比例' : A.on('many') ? '这一步的分布' : A.on('count') ? '访问比例' : A.on('power') ? '幂迭代的 x_k' : '排名', BX, rowY(-0.85), { size: 12, color: c.muted });
          for (let i = 0; i < N; i++) {
            const r = U.lerp(i, ORD.indexOf(i), sorted), y = rowY(r), v = vec[i];
            p.label(NAMES[i], LX, y, { align: 'right', size: 12, color: c.ink2, weight: '600' });
            if (v > 1e-6) p.rect(BX, y - 0.19, v * BS, 0.38, { fill: Theme.a(barCol, 0.42), color: barCol, width: 1.2, glow: false });
            if (tick) p.seg(BX + tick[i] * BS, y - 0.29, BX + tick[i] * BS, y + 0.29, { color: tickCol, width: 2.4 });
            p.label(f3(v), BX + Math.max(v, tick ? tick[i] : 0) * BS + 0.12, y, { size: 11, mono: true, color: barCol });
          }
        });
        /* ---------- 读数 ---------- */
        Film.hud(p, hud, { row: true, x: 16, y: 10, gap: Math.min(150, p.W * 0.2), size: 13.5 });
        if (A.on('rank')) {
          const ta = A.e('rank', 0.62, 0.78);
          p.texPx('pi', '\\ck{\\vec\\pi}=(' + PI.map(v => f3(v)).join(',\\,') + ')', p.X((VIEW[0] + VIEW[1]) / 2), p.H - 18, { size: 14, bg: true, alpha: ta });
        }
      },
    },
  });
})();
