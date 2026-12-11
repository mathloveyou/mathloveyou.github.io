/* =========================================================
   《纵横》附卷 · 序章 洛书（终极问题）
   ---------------------------------------------------------
   幕表：
     1 legend  · story          · 神龟背上的图（洛书点阵图 / 《大戴礼记·明堂》的九室 / 杨辉口诀的动画；点一个数看过它的线）
     2 make    · play（gate）   · 自己摆一个幻方（上节：把 1–9 拖进九格，八条线的和实时显示，凑成即完成；
                                                  下节：放开"只能用 1–9"，选一格改成任意的数，或随机来一个——无穷多个）
     3 closure · lesson         · 能相加，能伸缩（s·A + t·B：两个幻方的组合还是幻方；洛书 + 洛书转 180° = 每格 10）
     4 route   · story          · 路线图（"定下几格就够了"：点格子定下数，看剩下的格子还能怎样变；Book.quest；授卡 d0-q）
   公式卡：d0-q（终极问题）
   色彩：幻方 / 数阵里的数 金 · 看线的图里：行 绿、列 朱、对角线 紫（与封面一致）
         两个幻方组合时：第一个 金、第二个 绿、结果 紫
   史料：《周易·系辞上》"河出图，洛出书"；《大戴礼记·明堂》"二九四、七五三、六一八"；
         南宋杨辉《续古摘奇算法》（1275）"九子斜排，上下对易，左右相更"及"四维挺出"。洛书的神龟只是传说。
   规格见 zongheng/SPEC-v4.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const MG = LA.MAGIC, LINES = MG.lines(3), LOSHU = MG.LOSHU.flat();
  const LC = ['green', 'green', 'green', 'accent', 'accent', 'accent', 'violet', 'violet'];
  const LNAME = ['第一行', '第二行', '第三行', '第一列', '第二列', '第三列', '主对角线', '副对角线'];

  Book.card({
    id: 'd0-q', chapter: 'loshu', name: '终极问题',
    formula: '\\begin{bmatrix}4&9&2\\\\3&5&7\\\\8&1&6\\end{bmatrix}\\quad\\text{这样的数阵有多少种？}',
    desc: '每行、每列、两条对角线的和都相同的 $3\\times3$ 数阵叫作幻方。只用 1 到 9 各一次，恰好 8 个；允许填任意的数，有无穷多个——可它们能相加、能伸缩，组成一个"空间"。这一卷要量出这个空间有多大。',
  });

  if (!document.getElementById('css-z4-loshu')) {
    document.head.appendChild(el('style', { id: 'css-z4-loshu', text: [
      '.z4l-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; min-height: 2.3em; }',
      '.z4l-eq .katex { font-size: 1.02em; }',
      '.z4l-q4 .quiz-opts { grid-template-columns: repeat(4, minmax(0, 1fr)); }',
      '.z4l-q4 .quiz-opt { justify-content: center; }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const fmtv = (v, d = 1) => (v == null ? '' : Math.abs(v - Math.round(v)) < 1e-9 ? LA.fmt(Math.round(v), 0) : LA.fmt(v, d));
  const sumsOf = f => LINES.map(l => (l.some(k => f[k] == null) ? null : l.reduce((t, k) => t + f[k], 0)));
  const isMagicF = f => { const s = sumsOf(f); return s.every(v => v != null && Math.abs(v - s[0]) < 1e-9); };
  const isNormal = f => f.every(v => v != null) && f.slice().sort((a, b) => a - b).every((v, i) => Math.abs(v - (i + 1)) < 1e-9);
  /** 位置变换：新数阵第 k 格取旧数阵的第 src[k] 格 */
  const SRC = {
    rot: [6, 3, 0, 7, 4, 1, 8, 5, 2],         // 顺时针转 90°
    flip: [2, 1, 0, 5, 4, 3, 8, 7, 6],        // 左右翻
  };
  const apply = (src, f) => src.map(k => f[k]);
  /** 洛书的 8 种摆法（转、翻），带名字 */
  const SYMS = (() => {
    const out = [], names = ['洛书本身', '洛书顺时针转 90°', '洛书转 180°', '洛书逆时针转 90°', '洛书左右翻', '洛书沿副对角线翻', '洛书上下翻', '洛书沿主对角线翻'];
    let f = LOSHU.slice();
    for (let i = 0; i < 4; i++) { out.push(f); f = apply(SRC.rot, f); }
    f = apply(SRC.flip, LOSHU);
    for (let i = 0; i < 4; i++) { out.push(f); f = apply(SRC.rot, f); }
    return out.map((g, i) => ({ f: g, name: names[i] }));
  })();
  const toggleEl = (label, on, onChange) => {
    const cb = el('input', { type: 'checkbox' });
    cb.checked = !!on;
    cb.addEventListener('change', () => onChange(cb.checked));
    return el('label', { class: 'toggle' }, cb, el('span', { class: 'tg' }), el('span', { class: 'small', text: label }));
  };
  const more = (ctx, parent, paras, extra) => {
    const tmp = el('div');
    U.paras(tmp, paras);
    if (extra) extra(tmp);
    const els = Array.from(tmp.children);
    if (!ctx.more(els)) els.forEach(e => parent.appendChild(e));
  };
  function sumPos(i, X, Y, s) {
    const off = s * 0.46;
    if (i < 3) return [X + 3 * s + off, Y + (i + 0.5) * s];
    if (i < 6) return [X + (i - 3 + 0.5) * s, Y + 3 * s + off];
    if (i === 6) return [X + 3 * s + off, Y + 3 * s + off];       // 主对角线 ↘
    return [X - off, Y + 3 * s + off];                             // 副对角线 ↙
  }
  /** 一条线穿过的三个格子的中心（像素） */
  function lineEnds(i, X, Y, s) {
    const l = LINES[i], c0 = l[0], c2 = l[2];
    const P = k => [X + (k % 3 + 0.5) * s, Y + (Math.floor(k / 3) + 0.5) * s];
    return [P(c0), P(c2)];
  }
  /**
   * 在画布像素坐标 (x, y)（左上角）画一个 3×3 数阵；f 是 9 个数（null 为空格）。
   * o: { s 格边长, dec, size 字号, sums 是否显示八条线的和, num(k)→色, fill(k)→底色, hot 高亮的线（下标数组）, alpha, sumAlpha(i, v), ring(k)→边框色 }
   */
  function square(p, f, o = {}) {
    const c = C(), s = o.s || 56, X = o.x, Y = o.y, a = o.alpha != null ? o.alpha : 1;
    if (a <= 0.003) return;
    const fs = o.size || Math.max(11, Math.round(s * 0.4));
    p.px(g => {
      g.globalAlpha = a * p.ga;
      for (let k = 0; k < 9; k++) {
        const fill = o.fill && o.fill(k);
        if (fill) { g.fillStyle = fill; g.fillRect(X + (k % 3) * s + 1.5, Y + Math.floor(k / 3) * s + 1.5, s - 3, s - 3); }
      }
      g.strokeStyle = Theme.a('ink', 0.36); g.lineWidth = 1;
      g.beginPath();
      for (let i = 0; i <= 3; i++) {
        g.moveTo(X, Math.round(Y + i * s) + 0.5); g.lineTo(X + 3 * s, Math.round(Y + i * s) + 0.5);
        g.moveTo(Math.round(X + i * s) + 0.5, Y); g.lineTo(Math.round(X + i * s) + 0.5, Y + 3 * s);
      }
      g.stroke();
      for (let k = 0; k < 9; k++) {
        const rc = o.ring && o.ring(k);
        if (!rc) continue;
        g.strokeStyle = rc; g.lineWidth = 2.2;
        g.strokeRect(X + (k % 3) * s + 3, Y + Math.floor(k / 3) * s + 3, s - 6, s - 6);
      }
      (o.hot || []).forEach(i => {
        const [A, B] = lineEnds(i, X, Y, s), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), e = s * 0.42;
        g.strokeStyle = Theme.a(LC[i], 0.75); g.lineWidth = 2.4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(A[0] - dx / L * e, A[1] - dy / L * e); g.lineTo(B[0] + dx / L * e, B[1] + dy / L * e); g.stroke();
      });
    });
    for (let k = 0; k < 9; k++) {
      if (f[k] == null) continue;
      p.labelPx(fmtv(f[k], o.dec != null ? o.dec : 1), X + (k % 3 + 0.5) * s, Y + (Math.floor(k / 3) + 0.5) * s,
        { size: fs, num: true, weight: '500', align: 'center', color: o.num ? o.num(k) : c.gold, alpha: a });
    }
    if (o.sums) {
      const S = sumsOf(f), ss = Math.max(10, Math.round(s * 0.25));
      S.forEach((v, i) => {
        const [sx, sy] = sumPos(i, X, Y, s);
        if (i >= 6) {
          const [cx, cy] = i === 6 ? [X + 3 * s, Y + 3 * s] : [X, Y + 3 * s];
          p.px(g => { g.globalAlpha = a * p.ga * 0.5; g.strokeStyle = c.violet; g.lineWidth = 1; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(sx + (i === 6 ? -ss * 0.6 : ss * 0.6), sy - ss * 0.6); g.stroke(); g.setLineDash([]); });
        }
        const al = v == null ? 0.45 : (o.sumAlpha ? o.sumAlpha(i, v) : 1);
        p.labelPx(v == null ? '·' : fmtv(v, o.sdec != null ? o.sdec : (o.dec != null ? o.dec : 1)), sx, sy, { size: ss, mono: true, align: 'center', color: c[LC[i]], alpha: a * al });
      });
    }
  }
  /** 像素点落在哪个格子里（不在则 −1） */
  function cellAt(px, py, X, Y, s, pad = 0) {
    const i = Math.floor((px - X) / s), j = Math.floor((py - Y) / s);
    if (px < X - pad || py < Y - pad || px > X + 3 * s + pad || py > Y + 3 * s + pad) return -1;
    return U.clamp(j, 0, 2) * 3 + U.clamp(i, 0, 2);
  }

  Book.chapter({
    id: "loshu",
    title: "洛书",
    subtitle: "终极问题",
    blurb: "一个 3×3 的数阵，横、竖、斜加起来都是 15。",
    question: "洛书的每一行、每一列、每条对角线，和都是 15。**这样的数阵，到底有多少种？**",
    outro: "不限于 1 到 9 时，幻方有无穷多个——可它们只要三个数就能写出来。接下来八章，我们来看为什么。",
    scenes: [
      /* ================= 1 叙事：神龟背上的图 ================= */
      {
        id: 'legend', kind: 'story', title: '神龟背上的图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '传说大禹治水的时候，洛水里浮出一只神龟，背上驮着一幅由黑白圆点组成的图——**洛书**。这当然只是传说。',
            '《周易·系辞上》里有"河出图，洛出书"一句，却没有说那幅图是什么样子。',
            '可以查到的文字记载来自汉代。《大戴礼记·明堂》讲古代明堂的九个房间，写着"二九四、七五三、六一八"：三行，每行三个数。横着、竖着、斜着加，都是 **15**。',
            '宋代以后，人们普遍把这样一幅九宫数图叫作"洛书"。右图选"洛书图"：奇数画成空心圈，偶数画成实心点，数一数每一簇有几个点。',
            '南宋的杨辉在 1275 年的《续古摘奇算法》里，给出了排出它的口诀："九子斜排，上下对易，左右相更"，最后"四维挺出"。选"杨辉口诀"，一步一步看。',
            '他还排出了 4×4 直到 10×10 的大方阵，叫作"纵横图"——这本书的名字《纵横》，就借自这里。',
          ]);
          W.callout(text, {
            kind: 'key', title: '终极问题',
            text: '每一行、每一列、两条对角线的和都相同的 $3\\times3$ 数阵，叫作**幻方**。**这样的数阵，一共有多少种？**',
          });

          const DADAI = [2, 9, 4, 7, 5, 3, 6, 1, 8];
          // 杨辉口诀：每一步每个数在"菱形"里的位置 (u, v)，v 向上
          const DIA0 = { 1: [0, 2], 4: [-1, 1], 2: [1, 1], 7: [-2, 0], 5: [0, 0], 3: [2, 0], 8: [-1, -1], 6: [1, -1], 9: [0, -2] };
          const STAGES = [DIA0];
          STAGES.push(Object.assign({}, STAGES[0], { 9: [0, 2], 1: [0, -2] }));
          STAGES.push(Object.assign({}, STAGES[1], { 3: [-2, 0], 7: [2, 0] }));
          STAGES.push(Object.assign({}, STAGES[2], { 9: [0, 1], 1: [0, -1], 3: [-1, 0], 7: [1, 0] }));
          const SNAME = ['九子斜排：1 到 9 斜着排成三列', '上下对易：最上的 1 与最下的 9 对调', '左右相更：最左的 7 与最右的 3 对调', '四维挺出：四角的 4、2、8、6 挺出成方，上下左右四个数收进来'];
          let mode = 'dots', showNum = false, stage = 0, prevStage = 0, tk = 1, tw = null, sel = -1, flip = 0, ftw = null, lay = null;

          const F = W.figure(fig, { title: '洛书（示意）', legend: [['gold', '数'], ['green', '行'], ['accent', '列'], ['violet', '对角线']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 360,
            draw(p) {
              const c = C(), Wd = p.W, Hd = p.H;
              const s = Math.min(Wd * 0.24, Hd * 0.235), X = Wd / 2 - 1.5 * s, Y = Hd / 2 - 1.62 * s;
              lay = { s, X, Y };
              if (mode === 'dots') drawDots(p, s, X, Y);
              else if (mode === 'dadai') {
                const e = flip;   // 0 → 1：左右翻
                const f = DADAI;
                const hot = sel >= 0 ? LINES.map((l, i) => (l.includes(sel) ? i : -1)).filter(i => i >= 0) : [];
                square(p, e > 0.999 ? apply(SRC.flip, f) : (e > 0.001 ? new Array(9).fill(null) : f), { x: X, y: Y, s, sums: true, hot, size: Math.round(s * 0.42) });
                if (e > 0.001 && e < 0.999) {
                  // 左右两列交换的动画
                  for (let k = 0; k < 9; k++) {
                    const col = k % 3, row = Math.floor(k / 3), tc = 2 - col, cx = X + (U.lerp(col, tc, U.ease(e)) + 0.5) * s, cy = Y + (row + 0.5) * s - Math.sin(Math.PI * e) * (col === 1 ? 0 : (col === 0 ? 0.25 : -0.25) * s);
                    p.labelPx(String(f[k]), cx, cy, { size: Math.round(s * 0.42), num: true, align: 'center', color: c.gold });
                  }
                }
                p.labelPx(flip > 0.5 ? '左右翻过来：就是洛书' : '《大戴礼记·明堂》：二九四、七五三、六一八', Wd / 2, 16, { size: 12.5, color: c.ink2, align: 'center', bg: true });
              } else {
                const A = STAGES[prevStage], B = STAGES[stage], e = U.ease(tk);
                const d = s, cx = Wd / 2, cy = Y + 1.5 * s;
                const gridA = stage === 3 ? e : 0;
                if (gridA > 0) square(p, new Array(9).fill(null), { x: X, y: Y, s, alpha: gridA });
                // 菱形的淡线
                p.px(g => {
                  g.globalAlpha = 0.18 * (1 - gridA) * p.ga; g.strokeStyle = c.ink; g.lineWidth = 1;
                  g.beginPath(); g.moveTo(cx, cy - 2 * d); g.lineTo(cx + 2 * d, cy); g.lineTo(cx, cy + 2 * d); g.lineTo(cx - 2 * d, cy); g.closePath(); g.stroke();
                });
                for (let n = 1; n <= 9; n++) {
                  const u = U.lerp(A[n][0], B[n][0], e), v = U.lerp(A[n][1], B[n][1], e);
                  const moving = A[n][0] !== B[n][0] || A[n][1] !== B[n][1];
                  const px = cx + u * d, py = cy - v * d;
                  p.px(g => { g.globalAlpha = p.ga; g.fillStyle = Theme.a(moving ? 'accent' : 'ink', moving ? 0.22 : 0.08); g.beginPath(); g.arc(px, py, s * 0.3, 0, Math.PI * 2); g.fill(); });
                  p.labelPx(String(n), px, py, { size: Math.round(s * 0.4), num: true, align: 'center', color: moving ? c.accent : c.gold });
                }
                p.labelPx((stage + 1) + ' / 4　' + SNAME[stage], Wd / 2, 16, { size: 12.5, color: c.ink2, align: 'center', bg: true });
                if (stage === 3 && tk >= 1) {
                  const S = sumsOf(LOSHU);
                  S.forEach((v, i) => { const [sx, sy] = sumPos(i, X, Y, s); p.labelPx(String(v), sx, sy, { size: Math.max(10, Math.round(s * 0.25)), mono: true, align: 'center', color: c[LC[i]] }); });
                }
              }
            },
          });
          function drawDots(p, s, X, Y) {
            const c = C(), r = Math.max(2.6, s * 0.036);
            // 每个数的点怎样排（相对格子中心，单位：格边长）
            const shapes = {
              1: [[0, 0]], 9: U.range(9).map(i => [(i - 4) * 0.1, 0]), 3: U.range(3).map(i => [0, (i - 1) * 0.2]),
              7: U.range(7).map(i => [0, (i - 3) * 0.12]), 5: [[0, 0], [0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]],
              4: U.range(4).map(i => [(i - 1.5) * 0.16, (i - 1.5) * 0.16]), 2: U.range(2).map(i => [(i - 0.5) * 0.26, -(i - 0.5) * 0.26]),
              8: U.range(8).map(i => [(i - 3.5) * 0.1, -(i - 3.5) * 0.1]), 6: U.range(6).map(i => [(i - 2.5) * 0.12, (i - 2.5) * 0.12]),
            };
            p.px(g => {
              g.globalAlpha = p.ga;
              // 龟背的轮廓（示意）
              g.strokeStyle = Theme.a('ink', 0.14); g.lineWidth = 1;
              g.beginPath(); g.ellipse(X + 1.5 * s, Y + 1.5 * s, 1.78 * s, 1.62 * s, 0, 0, Math.PI * 2); g.stroke();
              for (let k = 0; k < 9; k++) {
                const n = LOSHU[k], cx = X + (k % 3 + 0.5) * s, cy = Y + (Math.floor(k / 3) + 0.5) * s, odd = n % 2 === 1;
                const pts = shapes[n].map(q => [cx + q[0] * s, cy + q[1] * s]);
                const on = sel === k;
                g.strokeStyle = Theme.a(on ? 'gold' : 'ink', on ? 0.9 : 0.5); g.lineWidth = 1.1;
                if (n === 5) { g.beginPath(); g.moveTo(pts[2][0], pts[2][1]); g.lineTo(pts[1][0], pts[1][1]); g.moveTo(pts[4][0], pts[4][1]); g.lineTo(pts[3][0], pts[3][1]); g.stroke(); }
                else if (pts.length > 1) { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); }
                pts.forEach(q => {
                  g.beginPath(); g.arc(q[0], q[1], r, 0, Math.PI * 2);
                  if (odd) { g.fillStyle = c.panel; g.fill(); g.lineWidth = 1.4; g.strokeStyle = on ? c.gold : c.ink; g.stroke(); }
                  else { g.fillStyle = on ? c.gold : c.ink2; g.fill(); }
                });
              }
            });
            if (showNum || sel >= 0) {
              for (let k = 0; k < 9; k++) {
                if (!showNum && k !== sel) continue;
                const cx = X + (k % 3 + 0.5) * s, cy = Y + (Math.floor(k / 3) + 0.5) * s;
                p.labelPx(String(LOSHU[k]), cx + s * 0.34, cy - s * 0.32, { size: Math.round(s * 0.24), num: true, align: 'center', color: c.gold, bg: true });
              }
            }
            p.labelPx(showNum ? '9 在上，1 在下，左 3 右 7，四角是偶数' : '点一簇，数一数', X + 1.5 * s, 16, { size: 12.5, color: c.ink2, align: 'center', bg: true });
          }
          p.pointer({
            down(x, y) {
              if (!lay || mode === 'yang') return;
              const k = cellAt(p.X(x), p.Y(y), lay.X, lay.Y, lay.s);
              sel = k === sel ? -1 : k;
              upd();
            },
          });
          const seg = W.seg([{ label: '洛书图', value: 'dots' }, { label: '明堂九室', value: 'dadai' }, { label: '杨辉口诀', value: 'yang' }], {
            value: mode, onChange: v => { mode = v; sel = -1; layout(); upd(); },
          });
          const act = W.btn('', () => {
            if (mode === 'dots') { showNum = !showNum; }
            else if (mode === 'dadai') {
              if (ftw) ftw.stop();
              const from = flip, to = flip > 0.5 ? 0 : 1;
              ftw = U.tween(900, e => { flip = U.lerp(from, to, e); p.request(); }, () => { ftw = null; flip = to; layout(); p.request(); }, t => t);
            } else {
              if (stage === 3 && tk >= 1) { prevStage = 0; stage = 0; tk = 1; }
              else { if (tw) tw.stop(); prevStage = stage; stage = Math.min(3, stage + 1); tk = 0; tw = U.tween(1100, e => { tk = e; p.request(); }, () => { tw = null; tk = 1; layout(); upd(); }, t => t); }
            }
            layout(); upd();
          }, { small: true });
          F.controls.append(seg, act);
          const ro = W.readouts(fig);
          const r1 = W.readout('', { parent: ro, color: 'gold' });
          const r2 = W.readout('', { parent: ro });
          function layout() {
            if (mode === 'dots') { act.setLabel(showNum ? '藏起数字' : '标上数字', 'eye'); F.setCaption('点一簇点，看它是几。奇数（空心圈）在正中和上下左右，偶数（实心点）在四个角上。传统画法有好几种，这里是示意。'); }
            else if (mode === 'dadai') { act.setLabel(flip > 0.5 ? '翻回去' : '左右翻过来', 'refresh'); F.setCaption('点一个数，看经过它的线。格子外面是八条线的和：行绿、列朱、对角线紫。'); }
            else { act.setLabel(stage === 3 && tk >= 1 ? '从头再看' : '下一步', stage === 3 && tk >= 1 ? 'refresh' : 'step'); F.setCaption('杨辉的口诀：先把 1 到 9 斜着排成一个菱形，再对调、收拢——四步就排出了洛书。'); }
          }
          function upd() {
            if (mode === 'dots') {
              r1.setLabel('这一簇'); r1.set(sel >= 0 ? LOSHU[sel] + ' 个点' : '—');
              r2.setLabel('它是'); r2.set(sel >= 0 ? (LOSHU[sel] % 2 ? '奇数（空心）' : '偶数（实心）') : '—');
            } else if (mode === 'dadai') {
              const f = flip > 0.5 ? apply(SRC.flip, DADAI) : DADAI;
              r1.setLabel('选中的数'); r1.set(sel >= 0 ? String(f[sel]) : '—');
              r2.setLabel('经过它的线'); r2.set(sel >= 0 ? LINES.filter(l => l.includes(sel)).length + ' 条，和都是 15' : '八条，和都是 15');
            } else {
              r1.setLabel('第几步'); r1.set((stage + 1) + ' / 4');
              r2.setLabel('八条线的和'); r2.set(stage === 3 && tk >= 1 ? '都是 15' : '—');
            }
            p.request();
          }
          layout(); upd();
        },
      },

      /* ================= 2 探索（关卡）：自己摆一个幻方 ================= */
      {
        id: 'make', kind: 'play', title: '自己摆一个幻方', gate: true,
        render(body, ctx) {
          /* ---- 上节：1 到 9 ---- */
          const A = L.split(body);
          U.paras(A.text, [
            '自己来摆一个：把 1 到 9 九个数填进九个格子，每个数用一次，让三行、三列和两条对角线的和**都相等**。',
          ]);
          const qbox = el('div', { class: 'z4l-q4' });
          W.quiz(qbox, {
            q: '先算一算：八条线的和都相等，这个和应该是多少？',
            options: ['$9$', '$15$', '$18$', '$45$'], answer: 1, retry: true,
            hint: '三行合起来，正好把 1 到 9 每个数用了一次。',
            explain: '$1+2+\\dots+9=45$，三行平分：每行 $45\\div3=15$。列和对角线也都得是 15。',
          });
          A.text.appendChild(qbox);
          U.paras(A.text, [
            '拖动右边的数字块放进格子；也可以先点一块，再点一个格子。格子外面实时显示八条线的和：一条线的三个格子都填满了，它的和才会出现。',
            '卡住了，可以点"提示"。',
          ]);

          const cellOf = new Array(10).fill(-1);          // cellOf[n]：数 n 所在的格子，−1 表示还在托盘里
          let drag = null, selT = 0, solved = false, told = false, lay = null, anim = null, hints = 0;
          const gridF = () => { const f = new Array(9).fill(null); for (let n = 1; n <= 9; n++) if (cellOf[n] >= 0) f[cellOf[n]] = n; return f; };
          const FA = W.figure(A.fig, { title: '把 1 到 9 放进九格', legend: [['green', '行'], ['accent', '列'], ['violet', '对角线']] });
          const pa = new Plot(FA.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 350,
            draw(p) {
              const c = C(), f = gridF();
              lay = layoutA(p);
              const { s, X, Y, ts } = lay;
              const magic = f.every(v => v != null) && isMagicF(f);
              square(p, new Array(9).fill(null), {
                x: X, y: Y, s,
                fill: k => (magic ? Theme.a('gold', 0.1) : null),
                ring: k => (selT && f[k] == null ? Theme.a('gold', 0.35) : null),
              });
              // 八条线的和
              sumsOf(f).forEach((v, i) => {
                const [sx, sy] = sumPos(i, X, Y, s), ok = v === 15;
                p.labelPx(v == null ? '·' : String(v), sx, sy, { size: Math.max(11, Math.round(s * 0.27)), mono: true, weight: ok ? '700' : '500', align: 'center', color: c[LC[i]], alpha: v == null ? 0.4 : ok ? 1 : 0.62 });
              });
              // 托盘
              p.px(g => {
                g.globalAlpha = p.ga; g.strokeStyle = Theme.a('ink', 0.16); g.lineWidth = 1; g.setLineDash([3, 4]);
                for (let n = 1; n <= 9; n++) { const q = trayPos(n); g.strokeRect(q[0] - ts / 2 + 2, q[1] - ts / 2 + 2, ts - 4, ts - 4); }
                g.setLineDash([]);
              });
              p.labelPx('托盘', lay.trayLabel[0], lay.trayLabel[1], { size: 11, color: c.muted, align: 'center' });
              // 数字块（拖着的那块最后画）
              const order = U.range(9).map(i => i + 1).sort((a, b) => (drag && a === drag.n ? 1 : 0) - (drag && b === drag.n ? 1 : 0));
              order.forEach(n => {
                const q = tilePos(n), inCell = cellOf[n] >= 0 && !(drag && drag.n === n), sz = inCell ? s * 0.84 : ts * 0.9;
                p.px(g => {
                  g.globalAlpha = p.ga;
                  g.fillStyle = Theme.a('gold', drag && drag.n === n ? 0.36 : selT === n ? 0.32 : inCell ? 0.14 : 0.2);
                  p._rr(q[0] - sz / 2, q[1] - sz / 2, sz, sz, 6); g.fill();
                  g.lineWidth = selT === n ? 2 : 1; g.strokeStyle = Theme.a('gold', selT === n ? 0.95 : 0.55); g.stroke();
                });
                p.labelPx(String(n), q[0], q[1] + 1, { size: Math.round(sz * 0.5), num: true, weight: '500', align: 'center', color: c.gold });
              });
              if (magic) p.labelPx('幻方！八条线都是 15', X + 1.5 * s, Math.max(12, Y - s * 0.32), { size: 13, color: c.gold, align: 'center', bg: true, weight: '600' });
            },
          });
          function layoutA(p) {
            const Wd = p.W, Hd = p.H, narrow = Wd < 470;
            if (narrow) {
              const s = Math.min(Wd * 0.2, Hd * 0.18), ts = Math.min(s * 0.8, (Wd - 16) / 9.4);
              const X = Wd / 2 - 1.5 * s, Y = Math.max(s * 0.55, Hd * 0.06);
              const ty = Y + 3 * s + s * 0.95 + ts * 0.7;
              return { s, X, Y, ts, narrow, tx: Wd / 2 - 4.5 * ts * 1.04, ty, trayLabel: [Wd / 2, ty - ts * 0.78] };
            }
            const s = Math.min(Hd * 0.2, Wd * 0.14), X = Math.max(s * 0.88, Wd * 0.07), Y = Hd / 2 - 1.62 * s;
            const right = X + 3 * s + s * 0.95, ts = Math.min(s * 0.82, (Wd - right - 10) / 3.5);
            const tx = right + ((Wd - right) - 3.36 * ts) / 2, ty = Hd / 2 - 1.68 * ts;
            return { s, X, Y, ts, narrow, tx, ty, trayLabel: [tx + 1.68 * ts, ty - 12] };
          }
          function trayPos(n) {
            const { ts, tx, ty, narrow } = lay, j = n - 1;
            if (narrow) return [tx + (j + 0.5) * ts * 1.04, ty];
            return [tx + (j % 3 + 0.5) * ts * 1.12, ty + (Math.floor(j / 3) + 0.5) * ts * 1.12];
          }
          const cellCenter = k => [lay.X + (k % 3 + 0.5) * lay.s, lay.Y + (Math.floor(k / 3) + 0.5) * lay.s];
          function homePos(n) { return cellOf[n] >= 0 ? cellCenter(cellOf[n]) : trayPos(n); }
          function tilePos(n) {
            if (drag && drag.n === n) return [drag.px, drag.py];
            const h = homePos(n);
            if (anim && anim.from[n]) { const e = U.ease(anim.k); return [U.lerp(anim.from[n][0], h[0], e), U.lerp(anim.from[n][1], h[1], e)]; }
            return h;
          }
          function tileAt(px, py) {
            if (!lay) return 0;
            for (let n = 9; n >= 1; n--) {
              const q = tilePos(n), half = (cellOf[n] >= 0 ? lay.s * 0.84 : lay.ts * 0.9) / 2 + 3;
              if (Math.abs(px - q[0]) <= half && Math.abs(py - q[1]) <= half) return n;
            }
            return 0;
          }
          function animate(fn) {
            const from = {};
            for (let n = 1; n <= 9; n++) from[n] = tilePos(n);
            fn();
            if (anim && anim.tw) anim.tw.stop();
            anim = { from, k: 0 };
            anim.tw = U.tween(380, e => { if (anim) anim.k = e; pa.request(); }, () => { anim = null; pa.request(); }, t => t);
          }
          function place(n, k) {
            const m = cellOf.findIndex((c, i) => i >= 1 && c === k);
            if (m > 0 && m !== n) cellOf[m] = cellOf[n];     // 格子里原来的数：换到 n 原来的位置（托盘或另一格）
            cellOf[n] = k;
          }
          pa.pointer({
            down(x, y) {
              const px = pa.X(x), py = pa.Y(y), n = tileAt(px, py);
              if (n) { const q = tilePos(n); drag = { n, px: q[0], py: q[1], ox: px - q[0], oy: py - q[1], sx: px, sy: py, moved: false }; }
              else {
                const k = lay ? cellAt(px, py, lay.X, lay.Y, lay.s) : -1;
                if (k >= 0 && selT) { const t = selT; selT = 0; animate(() => place(t, k)); check(); }
                else selT = 0;
              }
              pa.request();
            },
            move(x, y, pressed) {
              const px = pa.X(x), py = pa.Y(y);
              if (!pressed || !drag) { pa.canvas.style.cursor = tileAt(px, py) ? 'grab' : 'default'; return; }
              drag.px = px - drag.ox; drag.py = py - drag.oy;
              if (Math.hypot(px - drag.sx, py - drag.sy) > 5) drag.moved = true;
              pa.canvas.style.cursor = 'grabbing';
            },
            up() {
              if (!drag) return;
              const d = drag;
              if (!d.moved) {
                drag = null;
                if (selT && selT !== d.n) { const a = selT, b = d.n; selT = 0; animate(() => { const t = cellOf[a]; cellOf[a] = cellOf[b]; cellOf[b] = t; }); }
                else selT = selT === d.n ? 0 : d.n;
              } else {
                const k = cellAt(d.px, d.py, lay.X, lay.Y, lay.s, lay.s * 0.15);
                animate(() => { drag = null; if (k >= 0) place(d.n, k); else cellOf[d.n] = -1; });
                selT = 0;
              }
              check(); pa.request();
            },
          });
          const hintBtn = W.btn('提示', () => {
            hints++;
            if (hints === 1) { animate(() => place(5, 4)); ctx.toast('过中心的有四条线。把这四条线加起来，中心被数了 4 次，其余的数各 1 次……中心只能是 5。'); }
            else if (hints === 2) { animate(() => { [[4, 0], [2, 2], [8, 6], [6, 8]].forEach(([n, k]) => place(n, k)); }); ctx.toast('四个角放偶数 4、2、8、6（这是其中一种）。剩下的奇数你来放：每条线都要凑够 15。'); }
            else { animate(() => { LOSHU.forEach((n, k) => place(n, k)); }); ctx.toast('9 放在 4 和 2 中间（4 + 9 + 2 = 15），其余的数也就跟着定下来了。'); hintBtn.disabled = true; }
            if (hints === 1) hintBtn.setLabel('下一步提示', 'hint');
            check();
          }, { small: true, kind: 'quiet', icon: 'hint' });
          const clearBtn = W.btn('清空', () => { animate(() => { for (let n = 1; n <= 9; n++) cellOf[n] = -1; }); selT = 0; check(); }, { small: true, kind: 'quiet', icon: 'undo' });
          const rotBtn = W.btn('转 90°', () => { animate(() => { const inv = new Array(9); SRC.rot.forEach((s, k) => { inv[s] = k; }); for (let n = 1; n <= 9; n++) if (cellOf[n] >= 0) cellOf[n] = inv[cellOf[n]]; }); check(); }, { small: true, icon: 'refresh' });
          const flipBtn = W.btn('左右翻', () => { animate(() => { for (let n = 1; n <= 9; n++) if (cellOf[n] >= 0) cellOf[n] = SRC.flip[cellOf[n]]; }); check(); }, { small: true });
          rotBtn.style.display = flipBtn.style.display = 'none';
          FA.controls.append(el('div', { class: 'btn-row' }, hintBtn, clearBtn, rotBtn, flipBtn));
          FA.setCaption('数字块可以拖回托盘，也可以拖到另一个有数的格子上交换。');
          const roA = W.readouts(A.fig);
          const rP = W.readout('放好的数', { parent: roA, color: 'gold' });
          const rL = W.readout('和为 15 的线', { parent: roA });
          function check() {
            const f = gridF(), full = f.every(v => v != null), S = sumsOf(f);
            const magic = full && isMagicF(f);
            rP.set(f.filter(v => v != null).length + ' / 9');
            rL.set(S.filter(v => v === 15).length + ' / 8' + (magic ? ' ✓' : ''));
            if (magic && !solved) {
              solved = true;
              ctx.complete();
              rotBtn.style.display = flipBtn.style.display = '';
              const who = SYMS.find(sy => sy.f.every((v, k) => v === f[k]));
              if (!told) {
                told = true;
                more(ctx, A.text, [
                  '做到了！这是一个**三阶幻方**：八条线的和都是 15。' + (who ? '你摆出的是' + (who.name === '洛书本身' ? '**洛书本身**' : '**' + who.name + '**') + '。' : ''),
                  '按右边的"转 90°""左右翻"试试：转一转、翻一翻，还是幻方。正方形有 4 种转法、4 种翻法，一共 8 种摆法。',
                  '事实上，只用 1 到 9 的三阶幻方**恰好 8 个**，全是洛书转一转、翻一翻得到的，中心一定是 5。为什么恰好这 8 个？到第八章再证明。',
                ]);
              }
            }
            pa.request();
          }
          check();

          /* ---- 下节：不只用 1 到 9 ---- */
          const B = L.split(body);
          L.h(B.text, '不只用 1 到 9');
          U.paras(B.text, [
            '要是不限于 1 到 9 呢？格子里可以填 0.5，可以填 −3，可以重复——只要八条线的和相等。',
            '右图从洛书开始。点一个格子，用滑块改它的数：改了一格，有几条线就不等了；再改别的格子，能把它修好吗？',
            '修不好也没关系，点"随机来一个"，看看别的幻方长什么样。',
          ]);
          let G = LOSHU.slice(), selC = 4, toldB = false, layB = null;
          const FB = W.figure(B.fig, { title: '任意的数也行', legend: [['gold', '数'], ['green', '行'], ['accent', '列'], ['violet', '对角线']] });
          const pb = new Plot(FB.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), s = Math.min(p.W * 0.2, p.H * 0.21), X = p.W / 2 - 1.62 * s, Y = p.H / 2 - 1.75 * s;
              layB = { s, X, Y };
              const S = sumsOf(G), magic = isMagicF(G);
              const mode = S.slice().sort((a, b) => S.filter(v => Math.abs(v - b) < 1e-9).length - S.filter(v => Math.abs(v - a) < 1e-9).length)[0];
              square(p, G, {
                x: X, y: Y, s, sums: true, dec: 1, size: Math.round(s * (G.some(v => Math.abs(v - Math.round(v)) > 1e-9 || v < 0) ? 0.32 : 0.4)),
                ring: k => (k === selC ? c.gold : null),
                fill: k => (magic ? Theme.a('gold', 0.08) : null),
                sumAlpha: (i, v) => (magic || Math.abs(v - mode) < 1e-9 ? 1 : 0.5),
                hot: magic ? [] : S.map((v, i) => (Math.abs(v - mode) > 1e-9 ? i : -1)).filter(i => i >= 0),
              });
              p.labelPx(magic ? '八条线都是 ' + fmtv(S[0], 2) + '：幻方' : '有的线和别的不一样（画了线的那几条）', p.W / 2, Math.max(12, Y - s * 0.36), { size: 12.5, color: magic ? c.gold : c.accent, align: 'center', bg: true });
            },
          });
          pb.pointer({
            down(x, y) {
              if (!layB) return;
              const k = cellAt(pb.X(x), pb.Y(y), layB.X, layB.Y, layB.s);
              if (k >= 0) { selC = k; sl.value = G[k]; sl.setLabel('第 ' + (Math.floor(k / 3) + 1) + ' 行第 ' + (k % 3 + 1) + ' 格'); updB(); }
            },
          });
          const sl = W.slider({ label: '第 2 行第 2 格', min: -10, max: 20, step: 0.5, value: G[selC], color: 'gold', fmt: v => fmtv(v, 1), onInput: v => { G[selC] = v; updB(); } });
          const rnd = W.btn('随机来一个', () => {
            const h = () => Math.round(U.rand(-6, 6)) / 2;
            let c0, a, b;
            do { c0 = Math.round(U.rand(-4, 12)) / 2; a = h(); b = h(); } while (Math.abs(a) + Math.abs(b) < 1 || (c0 === 5 && Math.abs(Math.abs(a) - 3) + Math.abs(Math.abs(b) - 1) < 1e-9));
            G = MG.LUCAS(c0, a, b).flat(); sl.value = G[selC]; updB();
          }, { small: true, icon: 'refresh' });
          const back = W.btn('回到洛书', () => { G = LOSHU.slice(); sl.value = G[selC]; updB(); }, { small: true, kind: 'quiet', icon: 'undo' });
          FB.controls.append(sl, el('div', { class: 'btn-row' }, rnd, back));
          FB.setCaption('点一个格子选中它（金框），滑块改它的数。和与众不同的线会画出来。');
          const roB = W.readouts(B.fig);
          const rS = W.readout('八条线的和', { parent: roB, color: 'gold' });
          const rM = W.readout('是幻方吗', { parent: roB });
          function updB() {
            const S = sumsOf(G), magic = isMagicF(G), lo = Math.min(...S), hi = Math.max(...S);
            rS.set(magic ? '都是 ' + fmtv(S[0], 2) : '从 ' + fmtv(lo, 2) + ' 到 ' + fmtv(hi, 2));
            rM.set(magic ? (isNormal(G) ? '是（1 到 9 的）' : '是 ✓') : '不是');
            if (magic && !isNormal(G) && !toldB) {
              toldB = true;
              more(ctx, B.text, [
                '这也是幻方——八条线的和都是 ' + fmtv(S[0], 2) + '，可它用的不是 1 到 9。',
                '这样的数阵有**无穷多个**：随便点几次"随机来一个"，几乎每次都是新的。',
                '无穷多个，还能"数"吗？能——不过要换一种数法：不数**有几个**，而是数**要几个数才能写出全部**。这就是这一卷要做的事。',
              ]);
            }
            pb.request();
          }
          updB();
        },
      },

      /* ================= 3 讲解：能相加，能伸缩 ================= */
      {
        id: 'closure', kind: 'lesson', title: '能相加，能伸缩',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '1 到 9 的幻方只有 8 个，一个个列出来就行；放开以后有无穷多个，列不完了。要摸清它们，先看看它们之间能做什么**运算**：两个幻方合在一起，会得到什么？',
          });
          U.paras(text, [
            '把两个幻方**对应的格子相加**，得到一个新的数阵；把一个幻方的**每一格都乘同一个数**，也得到一个新的数阵。它们还是幻方吗？',
            '右图里，{x|金色}的 $A$ 是洛书，{i|绿色}的 $B$ 可以换。拖动两个滑块，看 $s\\cdot A+t\\cdot B$（{b|紫色}）：不管 $s$、$t$ 取多少，八条线的和总是一样。',
          ]);
          W.steps(text, [
            '任取一条线 $\\ell$（某一行、某一列或某条对角线）。$A+B$ 在 $\\ell$ 上的三个数之和，等于 $A$ 在 $\\ell$ 上的和加 $B$ 在 $\\ell$ 上的和。',
            '$A$ 的每条线都是 $S_A$，$B$ 的每条线都是 $S_B$，所以 $A+B$ 的每条线都是 $S_A+S_B$——八条线仍然相等。',
            '同理，$k\\cdot A$ 的每条线都是 $k\\,S_A$。所以：**幻方 + 幻方 = 幻方，数 × 幻方 = 幻方。**',
          ]);
          W.keybox(text, {
            title: '幻方能相加、能伸缩',
            tex: '\\cx{A},\\ \\ci{B}\\ \\text{是幻方}\\ \\Longrightarrow\\ \\cb{sA+tB}\\ \\text{也是幻方}',
            note: '幻和是 $s\\,S_A+t\\,S_B$。箭头也是这样：两支箭头相加还是箭头，乘一个数还是箭头。下一章就从这里出发。',
          });
          let s = 1, t = 1, which = 'r180';
          const BS = {
            r180: { f: apply(SRC.rot, apply(SRC.rot, LOSHU)), name: '洛书转 180°' },
            ones: { f: new Array(9).fill(1), name: '每格都是 1' },
            zero: { f: MG.LUCAS(0, 1, 0).flat(), name: '一个"和为 0"的幻方' },
          };
          W.quiz(text, {
            q: '洛书加上它自己转 180° 的样子，得到什么？（先想，再在右图里验证。）',
            options: ['每一格都是 $10$', '还是洛书', '每一格都是 $5$', '不再是幻方'], answer: 0, cols: 2,
            explain: '转 180° 后，每一格对面的数补上来：$4$ 对 $6$、$9$ 对 $1$、$2$ 对 $8$、$3$ 对 $7$、$5$ 对 $5$，每对加起来都是 $10$。每格都是 10，当然是幻方，幻和 30 = 15 + 15。',
            wrongExplain: '答案是：每一格都是 $10$。转 180° 后，对面的两个数相加都是 10（$4+6$、$9+1$、$5+5$……）。幻和 $30=15+15$。',
            onResult: () => { which = 'r180'; seg.value = which; s = 1; t = 1; sS.value = 1; sT.value = 1; upd(); },
          });
          U.paras(text, [
            '所以幻方像箭头一样，**能相加、能伸缩**，而且算出来的还是幻方。它们不是一盘散沙，而是一个整体——一个"幻方空间"。',
            '问题于是变成：**这个空间有多大？** 九个格子，要几个数才能确定一个幻方？',
          ]);

          const F = W.figure(fig, { title: '$s\\cdot A+t\\cdot B$', legend: [['gold', '$A$（洛书）'], ['green', '$B$'], ['violet', '$sA+tB$']] });
          const eq = el('div', { class: 'z4l-eq' });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 265,
            draw(p) {
              const c = C(), Wd = p.W, Hd = p.H;
              const cs = Math.min(Wd / 15, Hd / 4.9), pitch = 5.1 * cs, x0 = (Wd - 14.75 * cs) / 2 + 0.6 * cs;
              const Y = Hd * 0.5 - 1.75 * cs;
              const fa = LOSHU.map(v => s * v), fb = BS[which].f.map(v => t * v), fr = fa.map((v, k) => v + fb[k]);
              const xs = [x0, x0 + pitch, x0 + 2 * pitch];
              const dec = 1, sz = Math.round(cs * 0.36);
              [[fa, c.gold, 's·A'], [fb, c.green, 't·B'], [fr, c.violet, 'sA + tB']].forEach(([f, col, lab], i) => {
                square(p, f, { x: xs[i], y: Y, s: cs, sums: true, dec, size: sz, num: () => col, sdec: 1 });
                p.labelPx(lab, xs[i] + 1.5 * cs, Y - cs * 0.45, { size: 13, color: col, align: 'center', mono: true });
              });
              p.labelPx('+', xs[0] + 4.05 * cs, Y + 1.5 * cs, { size: 20, color: c.ink2, align: 'center' });
              p.labelPx('=', xs[1] + 4.05 * cs, Y + 1.5 * cs, { size: 20, color: c.ink2, align: 'center' });
              const ok = isMagicF(fr);
              p.labelPx(ok ? '八条线都是 ' + fmtv(sumsOf(fr)[0], 2) + ' ✓' : '不是幻方', xs[2] + 1.5 * cs, Y + 3 * cs + cs * 1.05, { size: 12.5, color: c.violet, align: 'center', bg: true });
            },
          });
          F.el.insertBefore(eq, F.controls);
          const sS = W.slider({ label: '$s$（$A$ 的倍数）', min: -2, max: 2, step: 0.1, value: s, color: 'gold', onInput: v => { s = v; upd(); } });
          const sT = W.slider({ label: '$t$（$B$ 的倍数）', min: -2, max: 2, step: 0.1, value: t, color: 'green', onInput: v => { t = v; upd(); } });
          const seg = W.seg([{ label: '洛书转 180°', value: 'r180' }, { label: '全 1', value: 'ones' }, { label: '和为 0', value: 'zero' }], { value: which, onChange: v => { which = v; upd(); } });
          F.controls.append(sS, sT, seg);
          F.setCaption('格子外面是八条线的和。$B$ 可以换成"每格都是 1"或者一个每条线和为 0 的幻方。');
          const ro = W.readouts(fig);
          const rA = W.readout('$s\\cdot A$ 的幻和', { parent: ro, color: 'gold' });
          const rB = W.readout('$t\\cdot B$ 的幻和', { parent: ro, color: 'green' });
          const rR = W.readout('$sA+tB$ 的幻和', { parent: ro, color: 'violet' });
          function upd() {
            const SA = 15 * s, SB = sumsOf(BS[which].f)[0] * t;
            rA.set(fmtv(SA, 2)); rB.set(fmtv(SB, 2)); rR.set(fmtv(SA + SB, 2) + ' ✓');
            const tn = v => LA.fmt(v, 1).replace('−', '-'), tB = t < 0 ? '-' + LA.fmt(-t, 1) : '+' + LA.fmt(t, 1);
            eq.innerHTML = U.tex('\\cb{\\text{幻和}}=' + tn(s) + '\\times\\cx{15}' + tB + '\\times\\ci{' + sumsOf(BS[which].f)[0] + '}=\\cb{' + fmtv(SA + SB, 2).replace('−', '-') + '}');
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
            '把这一章连起来：用 1 到 9 各一次，三阶幻方只有 8 个；放开限制，有无穷多个。可它们能相加、能伸缩，加出来、乘出来的还是幻方。',
            '无穷多个东西，怎样"数"？一个办法是问：**要定下几个数，其余的格子就全被逼出来了？**',
          ]);
          const qbox = el('div', { class: 'z4l-q4' });
          W.quiz(qbox, {
            q: '先猜一猜：一个三阶幻方，至少要定下几个格子，其余的格子才全都确定？',
            options: ['$1$', '$3$', '$6$', '$9$'], answer: 1,
            explain: '答案是 **3**。右图里点格子试试——不过要挑对：比如中心加一对相对的角，就还不够。',
            wrongExplain: '答案是 **3**（右图里点格子试试）。不过要挑对：比如中心加一对相对的角，就还不够。',
          });
          text.appendChild(qbox);
          U.paras(text, [
            '右图里，点一个格子就"定下"它（金框）。没定下的格子里的数在不停地变——它们还有自由，而八条线的和始终相等。定下的格子够多、挑得对，所有的数就都停住了。',
          ]);
          W.callout(text, {
            kind: 'key', title: '这一卷要回答的',
            text: '为什么恰好是 3？为什么有的 3 格不行？——9 个格子是 9 个未知数，"八条线和相等"是一组**线性方程**。方程有几条是真正独立的、解出来的"空间"有几维，就是这一卷的内容。',
          });
          U.paras(text, [
            '为此要先回答一个更基本的问题：数阵、多项式、声音……这些不是箭头的东西，为什么也能叫"向量"？右边是八块拼图。走完它，你会用一次行化简算出：**幻方空间是 3 维的**，洛书在其中的坐标是 $(5,3,1)$。',
          ]);
          const take = el('div', { class: 'btn-row' }, W.btn('收下「终极问题」卡', () => { ctx.award('d0-q'); }, { kind: 'primary', small: true, icon: 'cards' }));
          text.appendChild(take);

          // 每一格在 (c, a, b) 里的系数（卢卡斯通式的 9 行）
          const ROWS = U.range(9).map(k => MG.basis3.map(Bm => Bm.flat()[k]));
          let fixed = [], t = 0, told = false, lay = null;
          const rankOf = rows => (rows.length ? LA.rank(rows) : 0);
          const F = W.figure(fig, { title: '定下几格就够了？', legend: [['gold', '定下的格子'], ['green', '行'], ['accent', '列'], ['violet', '对角线']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), s = Math.min(p.W * 0.2, p.H * 0.215), X = p.W / 2 - 1.62 * s, Y = p.H / 2 - 1.7 * s;
              lay = { s, X, Y };
              const st = state(), f = st.f;
              square(p, f, {
                x: X, y: Y, s, sums: true, dec: 1, size: Math.round(s * 0.36),
                ring: k => (fixed.includes(k) ? c.gold : null),
                fill: k => (fixed.includes(k) ? Theme.a('gold', 0.14) : st.det[k] ? Theme.a('ink', 0.06) : null),
                num: k => (fixed.includes(k) ? c.gold : st.det[k] ? c.ink : c.muted),
              });
              const msg = st.dof === 0 ? '九格全被逼出来了：只能是洛书' : fixed.length ? '还有 ' + st.dof + ' 个方向可以自由变' : '什么都没定：有 3 个方向可以自由变';
              p.labelPx(msg, p.W / 2, Math.max(12, Y - s * 0.36), { size: 12.5, color: st.dof === 0 ? c.gold : c.ink2, align: 'center', bg: true });
            },
          });
          function state() {
            const R = fixed.map(k => ROWS[k]), r = rankOf(R), dof = 3 - r;
            const det = ROWS.map((row, k) => fixed.includes(k) || rankOf([...R, row]) === r);
            const N = R.length ? LA.nullspace(R) : [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
            // 没定下的方向上缓缓漂移（幅度 2，三个方向频率不同）
            const w = [0, 0, 0];
            N.forEach((v, j) => { const amp = 2.2 * Math.sin(t * (0.9 + 0.37 * j) + j * 1.7) / (LA.norm(v) || 1); v.forEach((x, i) => { w[i] += amp * x; }); });
            const f = LOSHU.map((v, k) => v + LA.dot(ROWS[k], w));
            return { f, det, dof, r };
          }
          p.pointer({
            down(x, y) {
              if (!lay) return;
              const k = cellAt(p.X(x), p.Y(y), lay.X, lay.Y, lay.s);
              if (k < 0) return;
              fixed = fixed.includes(k) ? fixed.filter(j => j !== k) : [...fixed, k];
              upd();
            },
          });
          const clr = W.btn('全部放开', () => { fixed = []; upd(); }, { small: true, kind: 'quiet', icon: 'undo' });
          const ex1 = W.btn('中心 + 一对对角', () => { fixed = [4, 0, 8]; upd(); }, { small: true });
          const ex2 = W.btn('第一行', () => { fixed = [0, 1, 2]; upd(); }, { small: true });
          F.controls.append(el('div', { class: 'btn-row' }, ex1, ex2, clr));
          F.setCaption('点格子定下它的数（取洛书的数），再点一次放开。灰底的格子虽然没点，却已经被逼出来了；淡色的数还在变。');
          const ro = W.readouts(fig);
          const rN = W.readout('定下的格子', { parent: ro, color: 'gold' });
          const rD = W.readout('被逼出来的', { parent: ro });
          const rF = W.readout('还能自由变的方向', { parent: ro });
          function upd() {
            const st = state();
            rN.set(fixed.length + ' 格');
            rD.set(st.det.filter((d, k) => d && !fixed.includes(k)).length + ' 格');
            rF.set(st.dof + ' 个');
            if (st.dof === 0 && !told) {
              told = true;
              more(ctx, text, ['九个数全停住了。不多不少，挑对了 **3** 格就够——不管你挑的是哪 3 格，只要它们"互相独立"。什么叫独立、为什么最多只能挑出 3 个，正是第三、四章的事。']);
            }
            p.request();
          }
          upd();
          U.loop(dt => { if (!dt) return; t += dt; if (state().dof > 0) p.request(); });
          Book.quest(fig, { upTo: 'loshu', title: '八块拼图' });
        },
      },
    ],
  });
})();
