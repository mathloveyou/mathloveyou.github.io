/* =========================================================
   第二章 · 此刻有多快 —— 速度：导数的物理直观
   幕：
   1 博尔特的最高速度（叙事）
   2 位置与时间（探索）
   3 平均速度（讲解）                → 卡：平均速度
   4 区间测速（应用 · 交通工程）
   5 把间隔缩小（探索）              → 卡：瞬时速度
   6 用代数算出来（讲解）
   7 拉格朗日中值定理（高观点）      → 卡：中值定理
   8 边际成本（应用 · 经济学）
   9 速度曲线配对（挑战，3 星）
   10 两道速度谜题（趣题）
   11 速度的速度（讲解）             → 卡：加速度
   12 里程碑：此刻的速度（收获）
   ＋ 长镜头「频闪照片」插在第 5 幕之后（js/films/f2-velocity.js）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'v-avg', chapter: 'velocity', name: '平均速度', formula: '\\bar v=\\dfrac{\\Delta s}{\\Delta t}', desc: '一段时间里走过的路程除以所用时间；也是 $s$–$t$ 图上割线的斜率。' });
  Book.card({ id: 'v-inst', chapter: 'velocity', name: '瞬时速度', formula: 'v(t_0)=\\lim_{\\Delta t\\to 0}\\dfrac{s(t_0+\\Delta t)-s(t_0)}{\\Delta t}', desc: '此刻的速度，是平均速度在间隔趋于零时的极限——博尔特的"最高速度"就是这样一个数。' });
  Book.card({ id: 'v-mvt', chapter: 'velocity', name: '中值定理', formula: 'f\'(\\xi)=\\dfrac{f(b)-f(a)}{b-a}', desc: '途中总有一刻，瞬时速度恰好等于全程的平均速度：曲线上总有一条切线与割线平行。' });
  Book.card({ id: 'v-accel', chapter: 'velocity', name: '加速度', formula: 'a=\\lim_{\\Delta t\\to0}\\dfrac{\\Delta v}{\\Delta t}', desc: '速度的变化率——"速度的速度"。' });

  function css(id, text) {
    if (document.getElementById(id)) return;
    document.head.appendChild(el('style', { id, html: text }));
  }
  css('css-velocity', `
    .pair-label { font: 600 12px/1.4 var(--sans); letter-spacing: .14em; color: var(--muted); margin: 22px 0 10px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .pair-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
    @media (max-width: 760px) { .pair-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .pcard { position: relative; display: block; width: 100%; padding: 0; border: 1.5px solid var(--rule); border-radius: 12px; background: var(--panel); overflow: hidden; cursor: pointer; text-align: left; font: inherit; color: inherit; transition: border-color .15s, box-shadow .15s, transform .1s; }
    .pcard:hover { border-color: var(--ink-2); }
    .pcard:active { transform: translateY(1px); }
    .pcard .pc-head { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px 2px; font: 600 13px/1.4 var(--sans); color: var(--ink-2); }
    .pcard .pc-badge { min-width: 22px; height: 22px; padding: 0 7px; border-radius: 999px; display: inline-grid; place-items: center; font: 600 12px/1 var(--sans); color: var(--panel); }
    .pcard .pc-cap { padding: 0 12px 8px; font: 400 12px/1.5 var(--sans); color: var(--muted); min-height: 1.5em; }
    .pcard.sel { border-color: var(--ink); box-shadow: 0 0 0 3px var(--blue-soft); }
    .pcard.ok { box-shadow: 0 0 0 3px var(--green-soft); }
    .pcard.bad { animation: shake .4s ease; }
    .pcard canvas { pointer-events: none; }
  `);

  /** 速度计表盘（以 (0,0) 为圆心、半径 1） */
  function drawGauge(p, v, max, o = {}) {
    const c = C();
    const cx = p.X(0), cy = p.Y(0), R = p.sx(1);
    const frac = U.clamp(v / max, 0, 1.04);
    p.px(g => {
      g.lineCap = 'round';
      g.strokeStyle = c.rule; g.lineWidth = 7;
      g.beginPath(); g.arc(cx, cy, R, Math.PI, 2 * Math.PI); g.stroke();
      if (!o.broken) {
        g.strokeStyle = Theme.a('accent', .32);
        g.beginPath(); g.arc(cx, cy, R, Math.PI, Math.PI + Math.min(frac, 1) * Math.PI); g.stroke();
      }
      g.font = '11px ' + Plot.FONTS.NUM; g.textAlign = 'center'; g.textBaseline = 'middle';
      const step = o.step || 1;
      for (let k = 0; k <= max + 1e-9; k += step) {
        const a = Math.PI + k / max * Math.PI;
        const major = Math.round(k / step) % 2 === 0;
        const r1 = R - 9, r2 = R - (major ? 19 : 14);
        g.strokeStyle = c.axis; g.lineWidth = major ? 1.6 : 1;
        g.beginPath(); g.moveTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)); g.lineTo(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)); g.stroke();
        if (major) { g.fillStyle = c.muted; g.fillText(U.fmt(k, 1), cx + (R - 31) * Math.cos(a), cy + (R - 31) * Math.sin(a)); }
      }
      const a = Math.PI + frac * Math.PI;
      g.strokeStyle = c.accent; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(cx - 10 * Math.cos(a), cy - 10 * Math.sin(a)); g.lineTo(cx + (R - 14) * Math.cos(a), cy + (R - 14) * Math.sin(a)); g.stroke();
      g.fillStyle = c.ink; g.beginPath(); g.arc(cx, cy, 5.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = c.panel; g.beginPath(); g.arc(cx, cy, 2, 0, Math.PI * 2); g.fill();
      g.fillStyle = o.broken ? c.muted : c.ink;
      g.font = '500 15px ' + Plot.FONTS.NUM;
      g.fillText(o.text != null ? o.text : U.fmt(v, 3, { fixed: true }) + ' m/s', cx, cy + 24);
    });
  }
  Book.drawGauge = drawGauge;
  /** 靠近整数时吸附，便于拖到整点 */
  const snap = x => { const r = Math.round(x); return Math.abs(x - r) < 0.06 ? r : Math.round(x * 100) / 100; };

  css('css-velocity-x', `
    .v-x-duo { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1px; background: var(--grid); border-top: 1px solid var(--grid); }
    .v-x-duo > div { background: var(--panel); min-width: 0; }
    .v-x-cap { padding: 8px 12px 0; font: 500 11.5px/1.4 var(--sans); letter-spacing: .06em; color: var(--muted); }
  `);
  /**
   * 保形三次插值（PCHIP，Fritsch–Carlson）：数据单调的地方曲线也单调、不会冲过头。
   * pts 按 x 递增；返回 { f, df }（df 为导数）。
   */
  function pchip(pts) {
    const n = pts.length, xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    const h = [], d = [];
    for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
    const m = new Array(n);
    if (n === 2) { m[0] = m[1] = d[0]; } else {
      for (let i = 1; i < n - 1; i++) {
        if (d[i - 1] * d[i] <= 0) m[i] = 0;
        else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
      }
      const end = (h0, h1, d0, d1) => {
        let e = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1);
        if (Math.sign(e) !== Math.sign(d0)) e = 0;
        else if (Math.sign(d0) !== Math.sign(d1) && Math.abs(e) > Math.abs(3 * d0)) e = 3 * d0;
        return e;
      };
      m[0] = end(h[0], h[1], d[0], d[1]);
      m[n - 1] = end(h[n - 2], h[n - 3], d[n - 2], d[n - 3]);
    }
    const at = x => { x = U.clamp(x, xs[0], xs[n - 1]); let i = 0; while (i < n - 2 && x > xs[i + 1]) i++; return [i, (x - xs[i]) / h[i]]; };
    return {
      f(x) {
        const [i, t] = at(x), t2 = t * t, t3 = t2 * t;
        return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1];
      },
      df(x) {
        const [i, t] = at(x), t2 = t * t;
        return ((6 * t2 - 6 * t) * ys[i] + (3 * t2 - 4 * t + 1) * h[i] * m[i] + (6 * t - 6 * t2) * ys[i + 1] + (3 * t2 - 2 * t) * h[i] * m[i + 1]) / h[i];
      },
    };
  }
  /** g 在 (a,b) 内的变号点（二分细化），最多 max 个 */
  function roots(g, a, b, N = 400, max = 8) {
    const out = [];
    let x0 = a, g0 = g(a);
    for (let i = 1; i <= N && out.length < max; i++) {
      const x1 = a + (b - a) * i / N, g1 = g(x1);
      if (g1 === 0 && i < N) out.push(x1);        // 恰好采样到零点
      else if (g0 * g1 < 0) {
        let lo = x0, hi = x1, glo = g0;
        for (let k = 0; k < 50; k++) { const mid = (lo + hi) / 2, gm = g(mid); if (glo * gm <= 0) hi = mid; else { lo = mid; glo = gm; } }
        out.push((lo + hi) / 2);
      }
      x0 = x1; g0 = g1;
    }
    return out;
  }
  const hhmm = t => { let hh = Math.floor(t), mm = Math.round((t - hh) * 60); if (mm === 60) { hh++; mm = 0; } return hh + ':' + String(mm).padStart(2, '0'); };
  const mmss = t => { let mm = Math.floor(t), ss = Math.round((t - mm) * 60); if (ss === 60) { mm++; ss = 0; } return mm + ' 分 ' + ss + ' 秒'; };
  const fmtInt = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  Book.chapter({
    id: 'velocity',
    title: '此刻有多快',
    subtitle: '速度：导数的物理直观',
    question: '博尔特跑出 9.58 秒时，计时器只记下了每 10 米的通过时间。可报道说他的最高速度约 **12.4 米/秒**——**"此刻"的速度，到底是什么意思？**',
    blurb: '计时器只记录每 10 米的通过时间。"某一瞬间的速度"该怎么算？那一瞬间可是一点路也没跑。',
    outro: '平均速度是割线的斜率；让时间间隔趋于零，就得到**瞬时速度**——一瞬间的变化率。终极问题的第二块拼图到手了。',
    scenes: [
      /* ================= 1 叙事 ================= */
      {
        id: 'post', kind: 'story', title: '博尔特的最高速度',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2009 年柏林世锦赛，博尔特跑出 $9.58$ 秒，这个 100 米世界纪录保持至今。',
            '计时系统记下了他每跑过 10 米的时刻。用这 10 段数据，可以算出每一段的**平均速度**：路程 ÷ 时间（右图）。最快的一段在 60–70 米，平均约 $12.35$ 米/秒。',
            '可报道里常说，他的**最高速度**约为 $12.4$ 米/秒，折合 $44.7$ 千米/时——这说的是某一个**瞬间**。',
            '问题来了："此刻的速度"怎么算？在"此刻"这一瞬间，他没有跑过任何距离，也没有用掉任何时间。路程 ÷ 时间 $=\\frac00$。',
            '17 世纪，牛顿和莱布尼茨发明了计算"瞬时变化率"的方法，却说不清那个 $\\frac00$ 是怎么回事。1734 年，贝克莱主教讥讽那些算到一半就被扔掉的无穷小量，是"已经消失的量的鬼魂"。',
            '这一章就用上一章的极限，把这件事说清楚。终极问题也需要它：我们得知道 $\\sin$ 在每一点**变化得有多快**。',
          ]);

          // 博尔特 2009 年柏林 9.58：每 10 米的累计通过时间（第一段含起跑反应 0.146 秒）
          const SPLITS = [0, 1.89, 2.88, 3.78, 4.64, 5.47, 6.29, 7.10, 7.92, 8.75, 9.58];
          const V = SPLITS.slice(1).map((t, i) => 10 / (t - SPLITS[i]));
          let sel = 6;
          const F = W.figure(fig, { title: '博尔特 9.58 秒：每 10 米的平均速度', legend: [['blue', '每段的平均速度'], ['accent', '报道的最高速度', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -9, xmax: 106, ymin: -1.6, ymax: 14.6, height: 300, grid: false, axes: false,
            draw(p) {
              const c = Theme.c;
              for (let v = 4; v <= 12; v += 4) {
                p.seg(0, v, 100, v, { color: c.grid, width: 1, glow: false });
                p.label(String(v), -2, v, { align: 'right', size: 11, num: true, color: c.muted });
              }
              p.label('米/秒', -2, 14, { align: 'right', size: 11, color: c.muted });
              V.forEach((v, i) => {
                const on = i === sel;
                p.rect(i * 10 + 1.2, 0, 7.6, v, { fill: Theme.a('blue', on ? .6 : .26), color: c.blue, width: on ? 1.6 : 1, glow: false });
              });
              p.seg(0, 0, 100, 0, { color: c.axis, width: 1, glow: false });
              for (let k = 0; k <= 10; k++) {
                p.seg(k * 10, 0, k * 10, -0.35, { color: c.axis, width: 1, glow: false });
                if (k % 2 === 0) p.label(String(k * 10), k * 10, -0.95, { align: 'center', size: 11, num: true, color: c.muted });
              }
              p.label('米', 104, -0.95, { align: 'center', size: 11, color: c.muted });
              p.seg(0, 12.4, 100, 12.4, { color: c.accent, width: 1.4, dash: [6, 5] });
              p.label('据报道的最高速度 ≈ 12.4', 99, 12.4, { dy: -11, align: 'right', size: 11.5, color: c.accent });
              p.label(U.fmt(V[sel], 2, { fixed: true }), sel * 10 + 5, V[sel], { dy: -12, align: 'center', mono: true, size: 12, color: c.blue, bg: true });
            },
          });
          const pick = x => { const i = U.clamp(Math.floor(x / 10), 0, 9); if (i !== sel) { sel = i; refresh(); } };
          p.pointer({ down: x => pick(x), move: (x, y, down) => { if (down) pick(x); } });
          F.setCaption('点击柱子看每一段。数据为 2009 年柏林世锦赛 100 米决赛的分段计时；第一段包含起跑反应时间 0.146 秒。');
          const ro = W.readouts(fig);
          const rs = W.readout('这一段', { parent: ro });
          const rt = W.readout('用时', { parent: ro, color: 'gold' });
          const rv = W.readout('平均速度', { parent: ro, color: 'blue' });
          const rk = W.readout('折合', { parent: ro });
          function refresh() {
            rs.set(sel * 10 + '–' + (sel + 1) * 10 + ' 米');
            rt.set(U.fmt(SPLITS[sel + 1] - SPLITS[sel], 2, { fixed: true }) + ' s');
            rv.set(U.fmt(V[sel], 2, { fixed: true }) + ' m/s');
            rk.set(U.fmt(V[sel] * 3.6, 1, { fixed: true }) + ' km/h');
            p.request();
          }
          refresh();
        },
      },

      /* ================= 2 探索：位置与时间 ================= */
      {
        id: 'st', kind: 'play', title: '位置与时间',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '手机导航每隔一会儿就记下一次车的位置。把这份行程记录画出来，就是一张**位置–时间图**：横轴是时间 $t$（秒），纵轴是离起点的距离 $s$（米）。',
            '按下播放：上面是道路，下面是记录。小车每开 0.5 秒，就在路上留下一个**标记**，图上也会多出一个点。',
            '换几种开法看看。标记**稀疏**的地方，图像是什么样子？标记**挤在一起**的地方呢？',
          ]);
          const PRE = {
            even: { label: '匀速', s: t => 10 * t },
            acc: { label: '加速', s: t => t * t },
            dec: { label: '减速', s: t => 20 * t - t * t },
            stop: { label: '走走停停', s: t => 10 * t - (20 / Math.PI) * Math.sin(Math.PI * t / 2) },
          };
          let key = ctx.state.key || 'even', t = 0;
          const S = x => PRE[key].s(x);

          const F = W.figure(fig, { title: '道路与行程记录' });
          const road = new Plot(F.body, {
            xmin: -6, xmax: 106, ymin: -1, ymax: 1, grid: false, axes: false, height: 104,
            draw(p) {
              const c = C();
              p.rect(0, -0.28, 100, 0.56, { fill: c.panel2 });
              p.seg(0, -0.28, 100, -0.28, { color: c.axis, width: 1 });
              p.seg(0, 0.28, 100, 0.28, { color: c.axis, width: 1 });
              for (let k = 0; k <= 10; k++) {
                p.seg(k * 10, -0.28, k * 10, -0.4, { color: c.axis, width: 1 });
                if (k % 2 === 0) p.label(k ? k * 10 + '' : '起点', k * 10, -0.62, { align: 'center', size: 11, color: c.muted, num: !!k });
              }
              for (let k = 0; k * 0.5 <= t + 1e-9; k++) p.dot(S(k * 0.5), 0, { r: 2.6, color: Theme.a('accent', .6), ring: 0 });
              p.dot(S(t), 0, { r: 7, color: c.accent });
              p.label('小车', S(t), 0.62, { align: 'center', size: 12, color: c.accent });
            },
          });
          const g = new Plot(F.body, {
            xmin: -0.7, xmax: 10.6, ymin: -9, ymax: 112, height: 290, xlabel: 't', ylabel: 's',
            draw(p) {
              const c = C();
              p.fn(S, { from: 0, to: 10, color: c.blue, alpha: .2, width: 2 });
              if (t > 0) p.fn(S, { from: 0, to: t, color: c.blue, width: 2.6 });
              for (let k = 0; k * 0.5 <= t + 1e-9; k++) p.dot(k * 0.5, S(k * 0.5), { r: 2.6, color: Theme.a('accent', .6), ring: 0 });
              p.seg(t, 0, t, S(t), { color: c.accent, dash: [4, 4], width: 1.1 });
              p.seg(0, S(t), t, S(t), { color: c.accent, dash: [4, 4], width: 1.1 });
              p.dot(t, S(t), { color: c.accent, r: 5.5 });
            },
          });
          g.handle({ get: () => [t, S(t)], set: x => { t = U.clamp(x, 0, 10); stopPlay(); sync(); }, color: 'accent', hidden: () => false });

          let anim = null;
          const play = W.playBtn(on => {
            if (on) {
              if (t >= 10 - 1e-6) t = 0;
              anim = U.loop(dt => { t = Math.min(10, t + dt * 1.5); sync(); if (t >= 10) { play.playing = false; return false; } });
            } else if (anim) anim.stop();
          }, { small: true });
          function stopPlay() { if (anim) anim.stop(); play.playing = false; }
          const slider = W.slider({ label: '时间 $t$', min: 0, max: 10, step: 0.01, value: 0, fmt: v => v.toFixed(2) + ' s', onInput: v => { t = v; stopPlay(); sync(); } });
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: key, onChange: v => { key = v; ctx.state.key = v; ctx.save(); sync(); } });
          F.controls.append(seg, play, slider);
          const ro = W.readouts(fig);
          const rt = W.readout('时间 $t$', { parent: ro });
          const rs = W.readout('位置 $s$', { parent: ro, color: 'blue' });
          const rd = W.readout('最近 0.5 秒走了', { parent: ro, color: 'accent' });
          function sync() {
            slider.value = t;
            rt.set(t.toFixed(2) + ' s'); rs.set(U.fmt(S(t), 1) + ' m');
            rd.set(t >= 0.5 ? U.fmt(S(t) - S(t - 0.5), 2) + ' m' : '—');
            road.request(); g.request();
          }
          sync();

          W.callout(text, {
            kind: 'key', title: '读图的诀窍',
            text: '图像**越陡**，同样的时间里位置变化越大——跑得越**快**。图像**平坦**的地方，位置几乎不变——他**停**下了。',
          });
          W.quiz(text, {
            q: '选"**走走停停**"。在 $t=4$ 秒前后，小车在做什么？',
            options: ['跑得最快', '几乎停了下来', '往回跑'],
            answer: 1, retry: true,
            hint: '把时间拖到 4 秒附近，看看图像的陡峭程度，再看看路上的标记。',
            explain: '在 $t=4$ 附近，图像几乎是平的，标记也挤成一团——它在那一刻几乎停住了。',
          });
        },
      },

      /* ================= 3 讲解：平均速度 ================= */
      {
        id: 'avg', kind: 'lesson', title: '平均速度',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "博尔特的计时只给了每 10 米的通过时刻；区间测速也只在两个点各拍一张照片。手里只有**两个时刻的位置**时，能算出的就是这一段路上的平均快慢——先把它说准确。" });
          U.paras(text, [
            '现在让小车从起点出发，越开越快，位置是 $s(t)=t^2$：1 秒时在 1 米处，2 秒时在 4 米处，3 秒时在 9 米处……',
            '在图上选两个时刻 $t_1$ 和 $t_2$。这段时间的长度叫 $\\Delta t=t_2-t_1$，这段时间里走过的路程叫 $\\Delta s=s(t_2)-s(t_1)$。（希腊字母 $\\Delta$ 读作 delta，表示"变化量"。）',
          ]);
          W.keybox(text, {
            title: '平均速度',
            tex: '\\bar v=\\frac{\\Delta s}{\\Delta t}=\\frac{s(t_2)-s(t_1)}{t_2-t_1}',
            note: '在 $s$–$t$ 图上，它正是连接两点的那条**割线**的斜率：竖直方向的变化除以水平方向的变化。',
          });
          U.paras(text, ['拖动图上的两个圆点。试着把 $t_1$ 放在 1，再把 $t_2$ 依次放在 2、3、4，记下平均速度。你发现什么规律了吗？']);
          const tip = el('div');
          text.appendChild(tip);

          const s = t => t * t;
          let t1 = ctx.state.t1 != null ? ctx.state.t1 : 1, t2 = ctx.state.t2 != null ? ctx.state.t2 : 4;
          const F = W.figure(fig, { title: '$s(t)=t^2$ 上的割线' });
          const p = new Plot(F.body, {
            xmin: -0.5, xmax: 5.5, ymin: -3, ymax: 28, height: 370, xlabel: 't', ylabel: 's',
            draw(p) {
              const c = C();
              p.fn(s, { from: 0, color: c.blue });
              const s1 = s(t1), s2 = s(t2), m = (s2 - s1) / (t2 - t1);
              p.line(t1, s1, m, { color: c.accent, width: 2 });
              p.seg(t1, 0, t1, s1, { color: c.axis, dash: [3, 4], width: 1 });
              p.seg(t2, 0, t2, s2, { color: c.axis, dash: [3, 4], width: 1 });
              p.label('t₁', t1, 0, { dy: 14, align: 'center', math: true, color: c.blue, size: 14 });
              p.label('t₂', t2, 0, { dy: 14, align: 'center', math: true, color: c.accent, size: 14 });
              p.measure(t1, s1, t2, s1, 'Δt', { color: c.ink2, side: s2 > s1 ? 1 : -1 });
              p.measure(t2, s1, t2, s2, 'Δs', { color: c.ink2, side: t2 > t1 ? -1 : 1 });
            },
          });
          const fix = () => { if (Math.abs(t2 - t1) < 0.05) { if (t2 >= t1) t2 = t1 + 0.05; else t2 = t1 - 0.05; } };
          const end = () => { ctx.state.t1 = t1; ctx.state.t2 = t2; ctx.save(); ctx.award('v-avg'); };
          p.handle({ get: () => [t1, s(t1)], set: x => { t1 = U.clamp(snap(x), 0, 5); fix(); update(); }, color: 'blue', onEnd: end });
          p.handle({ get: () => [t2, s(t2)], set: x => { t2 = U.clamp(snap(x), 0, 5); fix(); update(); }, color: 'accent', onEnd: end });
          const ro = W.readouts(fig);
          const r1 = W.readout('$t_1,\\ t_2$', { parent: ro });
          const r2 = W.readout('$\\Delta t$', { parent: ro });
          const r3 = W.readout('$\\Delta s$', { parent: ro });
          const r4 = W.readout('平均速度 $\\bar v$', { parent: ro, color: 'accent', big: true });
          function update() {
            const dt = t2 - t1, ds = s(t2) - s(t1);
            r1.set(U.fmt(t1, 2) + ', ' + U.fmt(t2, 2));
            r2.set(U.fmt(dt, 2) + ' s'); r3.set(U.fmt(ds, 3) + ' m');
            r4.set(U.fmt(ds / dt, 3) + ' m/s');
            p.request();
            if (!tip.firstChild && Math.abs(t1 - 1) < 0.03 && Math.abs(t2 - 4) > 0.03 && (Math.abs(t2 - 2) < 0.03 || Math.abs(t2 - 3) < 0.03)) {
              W.callout(tip, {
                kind: 'think', title: '一个小秘密',
                text: '对 $s=t^2$ 来说，平均速度总是恰好等于 $t_1+t_2$！因为 $$\\frac{t_2^2-t_1^2}{t_2-t_1}=\\frac{(t_2-t_1)(t_2+t_1)}{t_2-t_1}=t_1+t_2.$$ 记住这个式子——如果让 $t_2$ 无限靠近 $t_1$，它会变成什么？',
              });
            }
          }
          update();
        },
      },

      /* ================= 4 应用：区间测速 ================= */
      {
        id: 'speedtrap', kind: 'world', tag: '交通工程', title: '区间测速',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const DRIVERS = {
            good: { label: '守规矩', T: 11, pts: [[2.7, 4.8], [5.6, 10.3], [8.3, 15.2]] },
            sly: { label: '镜头前装乖', T: 8.8, pts: [[1.2, 2], [4.4, 10], [7.6, 18]] },
            tired: { label: '先快后慢', T: 9.6, pts: [[2, 5], [4.5, 11], [7, 16]] },
            burst: { label: '中途飙车', T: 10.2, pts: [[2.5, 3.3], [5.1, 10], [7.7, 16.7]] },
          };
          const knotsOf = (T, P) => [[0, 0]].concat(P, [[T, 20]]);
          const vmaxOf = (s, T) => { let mx = 0; for (let i = 0; i <= 600; i++) mx = Math.max(mx, s.df(T * i / 600) * 60); return mx; };
          const bd = DRIVERS.burst, bsp = pchip(knotsOf(bd.T, bd.pts));

          U.paras(text, [
            '高速公路上常见**区间测速**：在相距 20 km 的两处各拍一次照，用两次拍照的时间差，算出你这一段的**平均速度**。',
            '限速 120 km/h 意味着：这 20 km 至少要开 $\\frac{20}{120}$ 小时，也就是 **10 分钟**。不到 10 分钟就开完，就算超速。',
            '有的司机心存侥幸：只在摄像头下面放慢，中间开快一点……也有人觉得委屈：我又不知道自己哪一刻开快了，凭什么罚我？',
            '右边是车的**位置–时间图**（横轴：分钟；纵轴：公里）。选一位司机，或拖动蓝色圆点改变途中的行程。朱色**割线**的斜率，就是平均速度。',
          ]);
          W.keybox(text, {
            title: '平均超速，必有一刻超速',
            tex: '\\bar v>120\\ \\Longrightarrow\\ v(t_*)=\\bar v>120',
            note: '$\\bar v=\\frac{20\\text{ km}}{\\Delta t}$ 是平均速度，$t_*$ 是途中的某一刻。在图上：曲线上总有一点，它的**切线**与割线**平行**（紫色）。',
          });
          U.paras(text, [
            '道理并不难：如果每一刻都不超过 120 km/h，那么 $\\Delta t$ 时间里最多走 $120\\,\\Delta t$；要走完 20 km，$\\Delta t$ 就不可能少于 10 分钟。',
            '更妙的是：途中总有一刻，瞬时速度**恰好等于**平均速度——紫色切线就画在那一刻。本章稍后，它会以"中值定理"的名字正式登场。',
          ]);
          W.callout(text, {
            kind: 'world', title: '反过来可不一定',
            text: '选"中途飙车"：他的平均速度只有 ' + U.fmt(20 / bd.T * 60, 0) + ' km/h，不算超速；可他中途最快开到了约 ' + U.fmt(vmaxOf(bsp, bd.T), 0) + ' km/h。区间测速只管平均——所以它常和定点测速搭配使用。',
          });

          let key = DRIVERS[ctx.state.key] ? ctx.state.key : 'sly', T = 0, P = [];
          let sp = null, vbar = 0, vmax = 0, tst = [];
          function load(k) { const d = DRIVERS[k]; T = d.T; P = d.pts.map(q => q.slice()); }
          function rebuild() {
            sp = pchip(knotsOf(T, P));
            vbar = 20 / T * 60;
            vmax = vmaxOf(sp, T);
            const g = t => sp.df(t) * 60 - vbar;
            let big = 0;
            for (let i = 0; i <= 200; i++) big = Math.max(big, Math.abs(g(T * i / 200)));
            tst = big < 1e-6 ? [T / 2] : roots(g, 0, T, 500, 6);
          }
          load(key); rebuild();

          const F = W.figure(fig, { title: '位置–时间图（$t$：分钟，$s$：公里）' });
          const ps = new Plot(F.body, {
            xmin: -0.7, xmax: 16.6, ymin: -1.6, ymax: 23, height: 280, xlabel: 't', ylabel: 's',
            draw(p) {
              const c = C();
              p.hline(20, { color: Theme.a('ink2', .22), dash: [3, 5], width: 1 });
              p.seg(0, 0, 10, 20, { color: Theme.a('ink2', .45), width: 1.2, dash: [2, 5] });
              p.seg(T, 0, T, 20, { color: Theme.a('accent', .35), dash: [3, 4], width: 1 });
              p.seg(0, 0, T, 20, { color: c.accent, width: 2 });
              p.fn(sp.f, { from: 0, to: T, color: c.blue, width: 2.6 });
              tst.forEach(ts => {
                p.line(ts, sp.f(ts), vbar / 60, { color: c.violet, width: 2, px: 78 });
                p.dot(ts, sp.f(ts), { color: c.violet, r: 4.5 });
              });
              p.label('Δt = ' + mmss(T), T, 0, { dy: 13, align: 'center', size: 12, color: c.accent, bg: true });
              p.label('终点', T, 20, { dx: -12, dy: -14, align: 'right', size: 11.5, color: c.ink2 });
              p.labelPx('— 割线：平均速度', p.X(0) + 10, 16, { size: 12, color: c.accent, bg: true });
              p.labelPx('— 平行的切线', p.X(0) + 10, 34, { size: 12, color: c.violet, bg: true });
              p.labelPx('┄ 120 km/h（10 分钟走完）', p.X(0) + 10, 52, { size: 12, color: c.muted, bg: true });
            },
          });
          const pv = new Plot(F.body, {
            xmin: -0.7, xmax: 16.6, ymin: -14, ymax: 235, height: 170, xlabel: 't', ylabel: 'v', ystep: 60,
            draw(p) {
              const c = C(), v = t => sp.df(t) * 60;
              p.shade(t => Math.max(v(t), 120), 0, T, { g: () => 120, fill: Theme.a('accent', .16) });
              p.hline(120, { color: c.ink2, dash: [4, 4], width: 1.2 });
              p.labelPx('限速 120', p.W - 8, p.Y(120) - 10, { align: 'right', size: 11.5, color: c.ink2 });
              p.seg(0, vbar, T, vbar, { color: c.accent, width: 1.6 });
              p.label('平均 ' + U.fmt(vbar, 1), T, vbar, { dx: 8, size: 11.5, color: c.accent, bg: true });
              p.fn(v, { from: 0, to: T, color: c.green, width: 2.4 });
              tst.forEach(ts => { p.seg(ts, 0, ts, vbar, { color: Theme.a('violet', .5), dash: [3, 4], width: 1 }); p.dot(ts, vbar, { color: c.violet, r: 4.5 }); });
            },
          });
          P.forEach((_, i) => ps.handle({
            get: () => P[i],
            set: (x, y) => {
              const lo = i ? P[i - 1] : [0, 0], hi = i < P.length - 1 ? P[i + 1] : [T, 20];
              P[i] = [U.clamp(x, lo[0] + 0.3, hi[0] - 0.3), U.clamp(y, lo[1] + 0.25, hi[1] - 0.25)];
              custom();
            },
            color: 'blue',
          }));
          ps.handle({ get: () => [T, 20], set: x => { T = U.clamp(x, Math.max(P[P.length - 1][0] + 0.3, 5), 16); custom(); }, color: 'accent' });

          const seg = W.seg(Object.keys(DRIVERS).map(k => ({ label: DRIVERS[k].label, value: k })), {
            value: key, onChange: v => { key = v; ctx.state.key = v; ctx.save(); load(v); rebuild(); refresh(); },
          });
          F.controls.append(seg);
          F.setCaption('拖动蓝色圆点改变途中的行程，拖动终点的朱色圆点改变总用时。下图是速度–时间图（km/h）：朱色横线是平均速度，阴影是超过限速的时段。');
          const ro = W.readouts(fig);
          const rT = W.readout('用时 $\\Delta t$', { parent: ro });
          const rV = W.readout('平均速度 $\\bar v$', { parent: ro, color: 'accent' });
          const rM = W.readout('最高瞬时速度', { parent: ro, color: 'green' });
          const rJ = W.readout('判定', { parent: ro });
          function custom() { key = null; seg.value = null; rebuild(); refresh(); }
          function refresh() {
            rT.set(mmss(T));
            rV.set(U.fmt(vbar, 1) + ' km/h');
            rM.set(U.fmt(vmax, 1) + ' km/h');
            const say = (cls, s) => '<span class="' + cls + '" style="font:500 14px var(--sans)">' + s + '</span>';
            rJ.set(vbar > 120 ? say('hl-accent', '超速：平均已超 120') : vmax > 120 ? say('hl-gold', '平均未超，途中超过') : say('hl-green', '全程未超速'));
            ps.request(); pv.request();
          }
          refresh();
        },
      },

      /* ================= 5 探索：把间隔缩小 ================= */
      {
        id: 'shrink', kind: 'play', title: '把间隔缩小',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "汽车的速度表每时每刻都显示一个读数：此刻 72 千米/时。平均速度回答不了\"此刻\"——除非让那一段时间小到不能再小。上一章的极限，正好派上用场。" });
          U.paras(text, [
            '我们想知道小车在 $t_0=2$ 秒这一瞬间的速度。',
            '办法是：从 $t_0$ 出发，再往后取一小段时间 $\\Delta t$，算这一小段的平均速度。然后把 $\\Delta t$ **越缩越小**。',
            '拖动滑块（或按"自动缩小"），盯住三样东西：表格里的数字、图上的割线、下面的速度计。',
          ]);
          const after = el('div');
          text.appendChild(after);

          const s = t => t * t;
          let t0 = 2, dt = 1, side = 1;
          const h = () => side * dt;
          const avg = () => (s(t0 + h()) - s(t0)) / h();

          const F = W.figure(fig, { title: '从割线到切线' });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 4.8, ymin: -1.5, ymax: 21, height: 320, xlabel: 't', ylabel: 's',
            draw(p) {
              const c = C();
              p.fn(s, { from: 0, color: c.blue });
              const q = t0 + h();
              p.line(t0, s(t0), avg(), { color: c.accent, width: 2 });
              if (p.sx(dt) > 26) {
                p.measure(t0, s(t0), q, s(t0), 'Δt', { color: c.ink2, side: side > 0 ? 1 : -1 });
                p.measure(q, s(t0), q, s(q), 'Δs', { color: c.ink2, side: side > 0 ? -1 : 1 });
              }
              p.dot(q, s(q), { color: c.accent, r: 4.5 });
              if (dt < 0.02) p.label(dt < 0.002 ? '几乎就是切线' : '越来越像切线', t0, s(t0), { dx: -14, dy: 16, align: 'right', color: c.accent, size: 12.5, bg: true });
            },
          });
          p.handle({ get: () => [t0, s(t0)], set: x => { t0 = U.clamp(snap(x), 0.5, 4); update(); }, color: 'ink' });
          p.handle({ get: () => [t0 + h(), s(t0 + h())], set: x => { const d = x - t0; side = d >= 0 ? 1 : -1; dt = U.clamp(Math.abs(d), 1e-4, 1); sl.value = dt; update(); }, color: 'accent', hidden: () => dt < 0.04 });

          const sl = W.slider({ label: '$\\Delta t$', min: 1e-4, max: 1, log: true, value: 1, fmt: v => U.sig(v, 2), onInput: v => { dt = v; stop(); update(); } });
          const sideSeg = W.seg([{ label: '往后取 $\\Delta t>0$', value: 1 }, { label: '往前取 $\\Delta t<0$', value: -1 }], { value: 1, onChange: v => { side = v; update(); } });
          let anim = null;
          const auto = W.playBtn(on => {
            if (on) {
              if (dt <= 1.01e-4) dt = 1;
              anim = U.loop(d => { dt = Math.max(1e-4, dt * Math.pow(10, -d * 1.1)); sl.value = dt; update(); if (dt <= 1e-4) { auto.playing = false; return false; } });
            } else if (anim) anim.stop();
          }, { small: true, label: '自动缩小' });
          function stop() { if (anim) anim.stop(); auto.playing = false; }
          F.controls.append(sideSeg, auto, sl);

          const tbl = W.table(fig, ['$\\Delta t$', '$s(t_0+\\Delta t)-s(t_0)$', '平均速度']);
          const G = W.figure(fig, { title: '速度计' });
          let needle = avg();
          const gauge = new Plot(G.body, {
            xmin: -1.3, xmax: 1.3, ymin: -0.42, ymax: 1.1, equal: true, grid: false, axes: false, height: 220,
            draw(g) { drawGauge(g, needle, 12, { step: 1, text: U.fmt(avg(), 4, { fixed: true }) + ' m/s' }); },
          });
          gauge.animate(d => { needle += (avg() - needle) * Math.min(1, d * 8); });

          let told = ctx.has('v-inst');
          function update() {
            const DTS = [1, 0.1, 0.01, 0.001, 0.0001];
            let best = 0, bd = Infinity;
            const rows = DTS.map((d, i) => {
              const hh = side * d, ds = s(t0 + hh) - s(t0);
              const dist = Math.abs(Math.log10(d) - Math.log10(dt));
              if (dist < bd) { bd = dist; best = i; }
              return [U.fmt(hh, 4), U.fmt(ds, 8), U.fmt(ds / hh, 6)];
            });
            tbl.rows(rows, best);
            p.request();
            if (!told && dt <= 0.0011) { told = true; reveal(); ctx.award('v-inst'); }
          }
          function reveal() {
            after.innerHTML = '';
            U.paras(after, [
              '$\\Delta t$ 越小，平均速度就越接近一个确定的数。在 $t_0=2$ 时，它从两边夹向 $4$：往后取时略大于 4，往前取时略小于 4。',
              '这个"被逼近的数"，就是小车在 $t_0$ 这一瞬间的速度——**瞬时速度**。',
            ]);
            W.keybox(after, {
              title: '瞬时速度',
              tex: 'v(t_0)=\\lim_{\\Delta t\\to 0}\\frac{s(t_0+\\Delta t)-s(t_0)}{\\Delta t}',
              note: '$\\Delta t$ 不能等于 $0$（那样就是 $\\frac00$），但可以**趋于** $0$。这正是上一章"有洞的函数"的那种极限。',
            });
            U.paras(after, ['图上那条割线也在变：它绕着 $t_0$ 处的点转动，最后贴住曲线，成了**切线**。所以瞬时速度也就是切线的斜率。换一个 $t_0$（拖动 $t_0$ 处的圆点）再试一次：你会发现瞬时速度总是 $t_0$ 的两倍。']);
          }
          if (told) reveal();
          update();
        },
      },

      /* ================= 6 讲解：代数 ================= */
      {
        id: 'algebra', kind: 'lesson', title: '用代数算出来',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一个个数去试太慢了。对 $s(t)=t^2$，我们可以**一次性**算出任何时刻 $t$ 的瞬时速度。一步步来：',
          ]);
          const tail = el('div');
          W.steps(text, [
            '先写出 $t+\\Delta t$ 时刻的位置：$$s(t+\\Delta t)=(t+\\Delta t)^2=t^2+2t\\,\\Delta t+(\\Delta t)^2$$',
            '减去 $t$ 时刻的位置，得到这段时间走过的路程：$$\\Delta s=2t\\,\\Delta t+(\\Delta t)^2$$',
            '除以 $\\Delta t$（它不等于 $0$，可以放心约掉）：$$\\frac{\\Delta s}{\\Delta t}=2t+\\Delta t$$',
            '最后让 $\\Delta t\\to 0$：剩下的那一小截 $\\Delta t$ 消失了。$$v(t)=\\lim_{\\Delta t\\to0}(2t+\\Delta t)=2t$$',
          ], {
            onDone: () => {
              tail.innerHTML = '';
              W.callout(tail, { kind: 'good', title: '对上了', text: '$t=2$ 时 $v=4$，和上一幕表格里逼近的数一模一样。而且现在你知道了**每一个**时刻的速度：$v(t)=2t$。' });
              L.h(tail, '试一试');
              let solved = 0;
              const done = () => { solved++; if (solved === 3) W.callout(tail, { kind: 'key', title: '漂亮', text: '三题全对。你已经能"不靠表格"算出瞬时速度了。' }); };
              W.numInput(tail, { label: '① $s=t^2$，在 $t=3$ 时，$v=$', answer: 6, unit: 'm/s', onResult: ok => ok && done() });
              W.numInput(tail, { label: '② $s=5t^2$，在 $t=1$ 时，$v=$', answer: 10, unit: 'm/s', onResult: ok => ok && done(), noText: () => '✗ 提示：每一步都多乘了一个 5' });
              W.numInput(tail, { label: '③ $s=t^2+3t$，在 $t=2$ 时，$v=$', answer: 7, unit: 'm/s', onResult: ok => ok && done(), noText: () => '✗ 提示：多出来的 3t 那部分，平均速度永远是 3' });
            },
          });
          text.appendChild(tail);

          let t = 2, d = 0.8;
          const F = W.figure(fig, { title: '平均速度 $\\frac{\\Delta s}{\\Delta t}=2t+\\Delta t$，看作 $\\Delta t$ 的函数' });
          const view = () => [-1.7, 1.7, 2 * t - 2.4, 2 * t + 2.4];
          const p = new Plot(F.body, {
            xmin: -1.7, xmax: 1.7, ymin: 1.6, ymax: 6.4, height: 300, xlabel: 'Δt', ylabel: 'Δs/Δt',
            draw(p) {
              const c = C();
              p.fn(x => 2 * t + x, { color: c.blue });
              p.seg(d, p.v.ymin, d, 2 * t + d, { color: c.accent, dash: [4, 4], width: 1.1 });
              p.hole(0, 2 * t, { color: c.blue, r: 5.5 });
              p.label('v = 2t = ' + U.fmt(2 * t, 2), 0, 2 * t, { dx: 12, dy: 18, color: c.green, size: 13, bg: true });
            },
          });
          p.handle({ get: () => [d, 2 * t + d], set: x => { d = U.clamp(x, -1.6, 1.6); if (Math.abs(d) < 0.01) d = d >= 0 ? 0.01 : -0.01; upd(); }, color: 'accent' });
          const sl = W.slider({ label: '时刻 $t$', min: 0.5, max: 4, step: 0.1, value: t, onInput: v => { t = v; p.setView(...view()); upd(); } });
          F.controls.append(sl);
          F.setCaption('拖动圆点让 $\\Delta t$ 靠近 0。平均速度沿着直线滑向那个**洞**——洞的高度就是瞬时速度。就像第一章那个有洞的函数一样，$\\Delta t=0$ 处没有定义，但极限存在。');
          const ro = W.readouts(fig);
          const rd = W.readout('$\\Delta t$', { parent: ro });
          const ra = W.readout('平均速度', { parent: ro, color: 'accent' });
          const rv = W.readout('瞬时速度 $2t$', { parent: ro, color: 'green' });
          function upd() { rd.set(U.fmt(d, 3)); ra.set(U.fmt(2 * t + d, 3)); rv.set(U.fmt(2 * t, 2)); p.request(); }
          p.setView(...view());
          upd();
        },
      },

      /* ================= 7 高观点：拉格朗日中值定理 ================= */
      {
        id: 'mvt', kind: 'deep', title: '拉格朗日中值定理',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['区间测速背后的道理，在数学里有一个响亮的名字。它由拉格朗日在 18 世纪写下：']);
          W.keybox(text, {
            title: '拉格朗日中值定理',
            tex: 'f\'(\\xi)=\\frac{f(b)-f(a)}{b-a}',
            note: '若 $f$ 在 $[a,b]$ 上连续、在 $(a,b)$ 内处处有切线，则至少有一点 $\\xi\\in(a,b)$ 使上式成立。（$\\xi$ 读作"克西"。）',
          });
          U.paras(text, [
            '用这一章的话说：**途中总有一刻，瞬时速度恰好等于全程的平均速度**。用图来说：曲线上总有一点，那里的切线与割线 $AB$ **平行**。',
            '怎么"看出"这一点？把割线 $AB$ 平行地往上（或往下）推。推到离 $AB$ 最远、刚要离开曲线的那一刻，直线只和曲线擦碰一下——它成了切线，碰到的地方就是 $\\xi$。',
            '拖动右图紫色的圆点平移直线，或按"自动寻找 $\\xi$"。也可以拖动 $A$、$B$，换一段区间。',
            '一个特例：如果 $A$、$B$ 一样高，割线是水平的，那么中间必有一处切线**水平**。这叫**罗尔定理**：上山又下山回到原来的高度，途中总有一刻"不升也不降"。选"罗尔"看看。',
          ]);
          W.callout(text, { kind: 'think', title: '条件不能少', text: '选"尖角"：平移的直线最后碰到的是一个尖角，那里根本没有切线，定理就失效了。"处处有切线"这个条件，一个都不能少。' });
          U.paras(text, ['回到区间测速：位置 $s(t)$ 每一刻都有速度，平均速度就是割线的斜率，所以必有某一刻 $v(\\xi)=\\bar v$。罚单并不冤枉人。']);
          W.callout(text, { kind: 'deep', title: '为什么它重要', text: '中值定理把"某一点的导数"和"一整段的变化"连在了一起。后面判断函数的增减（第七章）、估计泰勒公式的误差（第八章），靠的都是它。' });

          const FN = {
            wave: { label: '一般情形', f: x => 0.8 * Math.sin(1.1 * x) + 0.15 * x * x + 0.25 * x, df: x => 0.88 * Math.cos(1.1 * x) + 0.3 * x + 0.25, a: -2.6, b: 2.4 },
            rolle: { label: '罗尔', f: x => 2 - 0.3 * x * x + 0.5 * Math.cos(2.5 * x), df: x => -0.6 * x - 1.25 * Math.sin(2.5 * x), a: -2.5, b: 2.5, mirror: true },
            kink: { label: '尖角', f: x => 1.6 - Math.abs(x - 0.4), df: x => (x < 0.4 ? 1 : -1), a: -2.4, b: 2.8 },
          };
          let key = 'wave', a = 0, b = 0, d = 0, touch = null, awarded = false;
          let m = 0, gmax = 0, gmin = 0, xmax = 0, xmin = 0, xis = [];
          function load() { const F = FN[key]; a = F.a; b = F.b; d = 0; touch = null; }
          /** 三分法细化局部最值 */
          function refine(g, x0, w, s) {
            let lo = Math.max(a, x0 - w), hi = Math.min(b, x0 + w);
            for (let i = 0; i < 60; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (s * g(m1) < s * g(m2)) lo = m1; else hi = m2; }
            return (lo + hi) / 2;
          }
          function analyze() {
            const F = FN[key], f = F.f;
            m = (f(b) - f(a)) / (b - a);
            const g = x => f(x) - (f(a) + m * (x - a));
            gmax = -Infinity; gmin = Infinity;
            for (let i = 0; i <= 600; i++) {
              const x = a + (b - a) * i / 600, v = g(x);
              if (v > gmax) { gmax = v; xmax = x; }
              if (v < gmin) { gmin = v; xmin = x; }
            }
            const w = (b - a) / 600;
            xmax = refine(g, xmax, w, 1); gmax = g(xmax);
            xmin = refine(g, xmin, w, -1); gmin = g(xmin);
            xis = roots(x => F.df(x) - m, a, b, 800).filter(x => Math.abs(F.df(x - 1e-6) - m) < 1e-3 && Math.abs(F.df(x + 1e-6) - m) < 1e-3);
            if (touch === 'max') d = gmax; else if (touch === 'min') d = gmin;
          }
          load(); analyze();
          const touchX = () => (touch === 'max' ? xmax : touch === 'min' ? xmin : null);
          const smoothTouch = () => { const xt = touchX(); return xt != null && xis.some(x => Math.abs(x - xt) < 0.03); };
          const hx = () => (a + b) / 2;

          const Fg = W.figure(fig, { title: '平移割线，直到它与曲线相切' });
          const p = new Plot(Fg.body, {
            xmin: -3.6, xmax: 3.6, ymin: -2.3, ymax: 3.5, height: 330,
            draw(p) {
              const c = C(), F = FN[key], f = F.f, fa = f(a), fb = f(b);
              p.fn(f, { color: c.blue, width: 2.6 });
              p.line(a, fa, m, { color: Theme.a('accent', .28), width: 1.1 });
              p.seg(a, fa, b, fb, { color: c.accent, width: 2.2 });
              p.seg(a, 0, a, fa, { color: c.axis, dash: [3, 4], width: 1 });
              p.seg(b, 0, b, fb, { color: c.axis, dash: [3, 4], width: 1 });
              p.label('a', a, 0, { dy: 14, align: 'center', math: true, size: 14, color: c.ink2 });
              p.label('b', b, 0, { dy: 14, align: 'center', math: true, size: 14, color: c.ink2 });
              if (F.mirror) p.label('f(a) = f(b)', 0, fa, { dy: 16, align: 'center', size: 12, color: c.accent, bg: true });
              const xt = touchX();
              if (Math.abs(d) > 1e-9 || touch) p.line(a, fa + d, m, { color: touch ? c.violet : Theme.a('violet', .75), width: touch ? 2.2 : 1.6, dash: touch ? [] : [6, 5] });
              if (xt != null) {
                if (smoothTouch()) {
                  p.seg(xt, 0, xt, f(xt), { color: Theme.a('violet', .55), dash: [3, 4], width: 1 });
                  p.dot(xt, f(xt), { color: c.violet, r: 5, halo: true });
                  p.label('ξ', xt, 0, { dy: 14, align: 'center', math: true, size: 15, color: c.violet });
                  p.label('切点', xt, f(xt), { dy: touch === 'max' ? -20 : 20, align: 'center', size: 12, color: c.violet, bg: true });
                } else {
                  p.dot(xt, f(xt), { color: c.accent, r: 5 });
                  p.label('尖角：这里没有切线', xt, f(xt), { dy: touch === 'max' ? -20 : 20, align: 'center', size: 12, color: c.accent, bg: true });
                }
              }
            },
          });
          p.handle({ get: () => [a, FN[key].f(a)], set: x => { const F = FN[key]; if (F.mirror) { const w = U.clamp(Math.abs(x), 0.4, 3.3); a = -w; b = w; } else a = U.clamp(x, -3.4, b - 0.5); if (!touch) d = 0; analyze(); refresh(); }, color: 'ink', label: 'A', ldx: -24 });
          p.handle({ get: () => [b, FN[key].f(b)], set: x => { const F = FN[key]; if (F.mirror) { const w = U.clamp(Math.abs(x), 0.4, 3.3); a = -w; b = w; } else b = U.clamp(x, a + 0.5, 3.4); if (!touch) d = 0; analyze(); refresh(); }, color: 'ink', label: 'B' });
          p.handle({
            get: () => [hx(), FN[key].f(a) + m * (hx() - a) + d],
            set: (x, y) => {
              let nd = U.clamp(y - (FN[key].f(a) + m * (hx() - a)), gmin - 1.4, gmax + 1.4);
              touch = null;
              if (gmax > 0.02 && Math.abs(nd - gmax) < 0.09) { nd = gmax; touch = 'max'; }
              else if (gmin < -0.02 && Math.abs(nd - gmin) < 0.09) { nd = gmin; touch = 'min'; }
              else if (Math.abs(nd) < 0.05) nd = 0;
              d = nd; refresh();
            },
            color: 'violet',
          });
          const seg = W.seg(Object.keys(FN).map(k => ({ label: FN[k].label, value: k })), { value: key, onChange: v => { key = v; if (tw) tw.stop(); load(); analyze(); refresh(); } });
          let tw = null;
          const auto = W.btn('自动寻找 $\\xi$', () => {
            if (tw) tw.stop();
            const up = gmax >= -gmin, target = up ? gmax : gmin;
            if (Math.abs(target) < 0.02) return;
            const from = d;
            touch = null;
            tw = U.tween(900, e => { d = from + (target - from) * e; refresh(); }, () => { touch = up ? 'max' : 'min'; d = target; refresh(); });
          }, { small: true, kind: 'primary', icon: 'eye' });
          const back = W.btn('复位', () => { if (tw) tw.stop(); d = 0; touch = null; refresh(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          Fg.controls.append(seg, auto, back);
          const ro = W.readouts(fig);
          const rM = W.readout('割线斜率 $\\frac{f(b)-f(a)}{b-a}$', { parent: ro, color: 'accent' });
          const rX = W.readout('$\\xi$', { parent: ro, color: 'violet' });
          const rD = W.readout("$f'(\\xi)$", { parent: ro, color: 'violet' });
          const rN = W.readout('满足条件的点', { parent: ro });
          function refresh() {
            const F = FN[key], xt = touchX(), sm = smoothTouch();
            rM.set(U.fmt(m, 4));
            const z = v => U.fmt(Math.abs(v) < 5e-6 ? 0 : v, 4);
            rX.set(xt != null ? (sm ? z(xt) : '<span class="hl-accent">无切线</span>') : '—');
            rD.set(xt != null && sm ? z(F.df(xt)) : '—');
            rN.set(xis.length + ' 个');
            if (xt != null && sm && !awarded) { awarded = true; ctx.award('v-mvt'); }
            p.request();
          }
          refresh();
        },
      },

      /* ================= 8 应用：边际成本 ================= */
      {
        id: 'marginal', kind: 'world', tag: '经济学', title: '边际成本',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const Cq = q => 500 + 20 * q - 0.04 * q * q + 0.0002 * q * q * q;
          const dC = q => 20 - 0.08 * q + 0.0006 * q * q;
          const AC = q => Cq(q) / q;
          // 平均成本最低处：C'(q) = C(q)/q
          let lo = 10, hi = 300;
          for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (dC(mid) - AC(mid) < 0) lo = mid; else hi = mid; }
          const qStar = (lo + hi) / 2, acMin = AC(qStar);
          U.paras(text, [
            '工厂老板天天琢磨一个问题：**再多生产一件**，要多花多少钱？经济学家把它叫作**边际成本**。',
            '假设某工厂生产 $q$ 件产品的总成本是（单位：元）$$C(q)=500+20q-0.04q^2+0.0002q^3$$ 500 元是房租之类的固定开销；起初越做越熟练，每件越来越省；产量太大时要加班、设备吃紧，又会变贵。',
            '拖动曲线上的圆点选一个产量 $q$，看左下的放大镜：比较真实的"多生产一件"的成本 $C(q+1)-C(q)$，和切线的斜率 $C\'(q)$。',
            '比如 $q=100$ 时，多做第 101 件要多花 ' + U.fmt(Cq(101) - Cq(100), 4) + ' 元，而切线斜率 $C\'(100)=' + U.fmt(dC(100), 4) + '$ 元/件——只差 ' + U.fmt(Cq(101) - Cq(100) - dC(100), 4) + ' 元。',
            '原因是：1 件相对于几百件来说，是一个很小的 $\\Delta q$，于是 $$\\frac{C(q+1)-C(q)}{1}\\approx C\'(q)$$ 经济学家口中的"**边际**"，说的就是**导数**。',
          ]);
          W.callout(text, {
            kind: 'world', title: '边际与平均',
            text: '一条实用的规律：边际成本**低于**平均成本 $\\frac{C(q)}{q}$ 时，多做一件会把平均成本拉低；**高于**时则会拉高。所以平均成本最低的地方，正是两条曲线的交点（右下图）——这家工厂在 $q\\approx' + U.fmt(qStar, 0) + '$ 件时最划算，每件约 ' + U.fmt(acMin, 2) + ' 元。',
          });
          U.paras(text, ['同样的想法到处都是：边际收益、边际效用、边际税率……"边际"问的都是同一件事——**多一点点，会带来多少变化？**']);

          let q = U.clamp(ctx.state.q || 100, 1, 299);
          const zview = () => { const s = dC(q); return [q - 0.55, q + 1.55, Cq(q) - 0.75 * s, Cq(q) + 1.75 * s]; };
          const F = W.figure(fig, { title: '总成本 $C(q)$（元）' });
          const pm = new Plot(F.body, {
            xmin: -14, xmax: 314, ymin: -500, ymax: 9400, height: 250, xlabel: 'q', ylabel: 'C',
            draw(p) {
              const c = C();
              p.fn(Cq, { from: 0, to: 300, color: c.blue });
              p.line(q, Cq(q), dC(q), { color: c.accent, width: 2, px: 110 });
              p.seg(q, 0, q, Cq(q), { color: c.axis, dash: [3, 4], width: 1 });
              p.label('固定成本 500 元', 0, 500, { dx: 10, dy: -12, size: 11.5, color: c.muted });
            },
          });
          pm.handle({ get: () => [q, Cq(q)], set: x => { q = U.clamp(Math.round(x), 1, 299); ctx.state.q = q; upd(); }, color: 'accent', onEnd: () => ctx.save() });
          const duo = el('div', { class: 'v-x-duo' });
          const cellL = el('div', null, el('div', { class: 'v-x-cap', text: '放大镜：从 q 到 q+1' }));
          const cellR = el('div', null, el('div', { class: 'v-x-cap', text: '边际成本 vs 平均成本（元/件）' }));
          duo.append(cellL, cellR);
          F.el.insertBefore(duo, F.controls);
          const z0 = zview();
          const pz = new Plot(cellL, {
            xmin: z0[0], xmax: z0[1], ymin: z0[2], ymax: z0[3], height: 190, xlabel: '', ylabel: '', xstep: 0.5,
            draw(p) {
              const c = C(), C0 = Cq(q), C1 = Cq(q + 1), s = dC(q);
              p.fn(Cq, { color: c.blue, width: 2.6 });
              p.line(q, C0, s, { color: c.accent, width: 1.6 });
              p.seg(q, C0, q + 1, C0, { color: c.ink2, width: 1.2, dash: [4, 3] });
              p.seg(q + 1, C0, q + 1, C1, { color: c.blue, width: 2.6 });
              p.dot(q, C0, { color: c.accent, r: 4 });
              p.dot(q + 1, C1, { color: c.blue, r: 4 });
              p.label('多 1 件', q + 0.5, C0, { dy: 13, align: 'center', size: 11.5, color: c.ink2 });
              p.label('+' + U.fmt(C1 - C0, 2) + ' 元', q + 1, (C0 + C1) / 2, { dx: -8, align: 'right', size: 12, color: c.blue, bg: true });
              p.labelPx('曲线与切线几乎重合', 40, 14, { size: 11, color: c.muted });
            },
          });
          const pa = new Plot(cellR, {
            xmin: -14, xmax: 314, ymin: -4, ymax: 64, height: 190, xlabel: 'q', ylabel: '', ystep: 20,
            draw(p) {
              const c = C();
              p.fn(AC, { from: 5, to: 300, color: c.violet, width: 2 });
              p.fn(dC, { from: 0, to: 300, color: c.green, width: 2 });
              p.vline(q, { color: Theme.a('accent', .6), dash: [3, 4], width: 1 });
              p.dot(qStar, acMin, { color: c.gold, r: 4.5 });
              p.dot(q, dC(q), { color: c.green, r: 3.8 });
              p.dot(q, AC(q), { color: c.violet, r: 3.8 });
              p.labelPx('边际 C′(q)', p.W - 8, p.Y(dC(300)) + 14, { align: 'right', size: 11.5, color: c.green });
              p.labelPx('平均 C(q)/q', p.W - 8, p.Y(AC(300)) + 14, { align: 'right', size: 11.5, color: c.violet });
            },
          });
          const ro = W.readouts(fig);
          const rQ = W.readout('产量 $q$', { parent: ro });
          const rC = W.readout('总成本 $C(q)$', { parent: ro, color: 'blue' });
          const rD = W.readout('多做一件 $C(q+1)-C(q)$', { parent: ro, color: 'blue' });
          const rS = W.readout("切线斜率 $C'(q)$", { parent: ro, color: 'accent' });
          const rA = W.readout('平均成本 $\\frac{C(q)}{q}$', { parent: ro, color: 'violet' });
          function upd() {
            rQ.set(q + ' 件'); rC.set(U.fmt(Cq(q), 2) + ' 元');
            rD.set(U.fmt(Cq(q + 1) - Cq(q), 4)); rS.set(U.fmt(dC(q), 4)); rA.set(U.fmt(AC(q), 2));
            pz.setView(...zview());
            pm.request(); pa.request();
          }
          upd();
        },
      },

      /* ================= 9 挑战：配对 ================= */
      {
        id: 'match', kind: 'challenge', title: '速度曲线配对', gate: true, stars: 3,
        render(body, ctx) {
          const top = el('div', { class: 'prose', style: { maxWidth: '760px' } });
          body.appendChild(top);
          U.paras(top, [
            '上面一排是四份行程记录（**位置**图像 $s(t)$），下面一排是四张**速度**图像 $v(t)$，顺序被打乱了。',
            '先点一张位置图，再点它对应的速度图，把它们配成一对。四对都配好后按"检查"。',
          ]);
          W.callout(top, { kind: 'think', title: '提示', text: '位置图在某处**越陡**，速度就越大；**平**的地方速度为 $0$；**往下走**的地方，速度是**负**的——他在往回跑。' });

          const POOL = [
            { s: t => 2 * t, v: () => 2, cap: '匀速向前' },
            { s: t => t * t / 2, v: t => t, cap: '越跑越快' },
            { s: t => 4 * t - t * t / 2, v: t => 4 - t, cap: '越来越慢，最后停下' },
            { s: t => 8 - 2 * t, v: () => -2, cap: '匀速往回跑' },
            { s: t => 2 * t - (2 / Math.PI) * Math.sin(Math.PI * t), v: t => 2 - 2 * Math.cos(Math.PI * t), cap: '走走停停' },
            { s: t => (t - 2) * (t - 2), v: t => 2 * (t - 2), cap: '先往回，再向前' },
          ];
          const COLORS = ['accent', 'blue', 'green', 'violet'];
          const NAMES = ['甲', '乙', '丙', '丁'];
          let set, vOrder, pairs, sel, mistakes, solved;
          const wrap = el('div');
          body.appendChild(wrap);
          const status = el('div', { style: { marginTop: '16px' } });

          function thumb(parent, f, isV) {
            return new Plot(parent, {
              xmin: -0.35, xmax: 4.3, ymin: isV ? -4.8 : -1.2, ymax: isV ? 4.8 : 9.2, height: 118, ticks: false,
              xlabel: 't', ylabel: isV ? 'v' : 's',
              draw(p) { p.fn(f, { from: 0, to: 4, color: isV ? Theme.c.green : Theme.c.blue, width: 2.4 }); },
            });
          }
          function newGame() {
            set = U.shuffle(U.range(POOL.length)).slice(0, 4).map(i => POOL[i]);
            vOrder = U.shuffle(U.range(4));
            pairs = {}; sel = null; mistakes = 0; solved = false;
            build();
          }
          let sCards = [], vCards = [];
          function build() {
            wrap.innerHTML = ''; status.innerHTML = '';
            const checkBtn = W.btn('检查', check, { kind: 'primary', small: true, icon: 'check' });
            checkBtn.disabled = true;
            wrap.appendChild(el('div', { class: 'pair-label' }, el('span', { text: '位置图像 s(t)' })));
            const g1 = el('div', { class: 'pair-grid' });
            wrap.appendChild(g1);
            wrap.appendChild(el('div', { class: 'pair-label' }, el('span', { text: '速度图像 v(t)' }), checkBtn));
            const g2 = el('div', { class: 'pair-grid' });
            wrap.appendChild(g2);
            wrap.appendChild(status);
            sCards = set.map((item, i) => {
              const b = el('button', { class: 'pcard stage', type: 'button' }, el('div', { class: 'pc-head' }, el('span', { text: '记录 ' + NAMES[i] }), el('span', { class: 'pc-badge' })));
              thumb(b, item.s, false);
              b.appendChild(el('div', { class: 'pc-cap' }));
              b.addEventListener('click', () => clickS(i));
              g1.appendChild(b);
              return b;
            });
            vCards = vOrder.map((k, j) => {
              const b = el('button', { class: 'pcard stage', type: 'button' }, el('div', { class: 'pc-head' }, el('span', { text: '速度 ' + (j + 1) }), el('span', { class: 'pc-badge' })));
              thumb(b, set[k].v, true);
              b.appendChild(el('div', { class: 'pc-cap' }));
              b.addEventListener('click', () => clickV(j));
              g2.appendChild(b);
              return b;
            });
            wrap._check = checkBtn;
            paint();
          }
          function clickS(i) {
            if (solved || sCards[i].classList.contains('ok')) return;
            if (pairs[i] != null) delete pairs[i];
            sel = sel === i ? null : i;
            paint();
          }
          function clickV(j) {
            if (solved || vCards[j].classList.contains('ok')) return;
            const owner = Object.keys(pairs).find(k => pairs[k] === j);
            if (sel == null) { if (owner != null) delete pairs[owner]; paint(); return; }
            if (owner != null) delete pairs[owner];
            pairs[sel] = j; sel = null;
            paint();
          }
          function paint() {
            sCards.forEach((b, i) => {
              b.classList.toggle('sel', sel === i);
              const badge = b.querySelector('.pc-badge');
              if (pairs[i] != null) { b.style.borderColor = 'var(--' + COLORS[i] + ')'; badge.style.background = 'var(--' + COLORS[i] + ')'; badge.textContent = NAMES[i]; }
              else { b.style.borderColor = ''; badge.style.background = 'transparent'; badge.textContent = ''; }
            });
            vCards.forEach((b, j) => {
              const owner = Object.keys(pairs).find(k => pairs[k] === j);
              const badge = b.querySelector('.pc-badge');
              if (owner != null) { b.style.borderColor = 'var(--' + COLORS[owner] + ')'; badge.style.background = 'var(--' + COLORS[owner] + ')'; badge.textContent = NAMES[owner]; }
              else { b.style.borderColor = ''; badge.style.background = 'transparent'; badge.textContent = ''; }
            });
            if (wrap._check) wrap._check.disabled = solved || Object.keys(pairs).length < 4;
          }
          function check() {
            let wrong = 0;
            for (let i = 0; i < 4; i++) {
              const j = pairs[i];
              const ok = vOrder[j] === i;
              if (!ok) {
                wrong++;
                [sCards[i], vCards[j]].forEach(b => { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); });
                delete pairs[i];
              } else {
                sCards[i].classList.add('ok'); vCards[j].classList.add('ok');
              }
            }
            mistakes += wrong;
            status.innerHTML = '';
            if (wrong) {
              W.callout(status, { kind: 'think', title: '有 ' + wrong + ' 对不对', text: '配错的已经拆开了，再想想。对比两张图时，盯住位置图**最陡**和**最平**的地方。' });
              paint();
              return;
            }
            solved = true;
            set.forEach((item, i) => { sCards[i].querySelector('.pc-cap').textContent = item.cap; vCards[pairs[i]].querySelector('.pc-cap').textContent = item.cap; });
            const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            paint();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '全部配对成功' }), W.starsRow(stars)),
              el('p', { html: U.md('配错 ' + mistakes + ' 次。' + (set.some(it => it.cap.includes('往回')) ? '注意"往回"的那一段：位置在**减小**，所以速度是**负数**。速度不只有大小，还有**方向**。' : '图像越陡的地方，速度图就越高；平坦的地方，速度图正好落在 $0$。')) }));
            r.appendChild(W.btn('换一组再玩', newGame, { small: true, kind: 'quiet', icon: 'refresh' }));
            status.appendChild(r);
          }
          newGame();
        },
      },

      /* ================= 10 趣题：两道速度谜题 ================= */
      {
        id: 'riddles', kind: 'puzzle', title: '两道速度谜题',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          L.h(text, '谜题一：来回的平均速度');
          U.paras(text, [
            '从甲地开车去 30 km 外的乙地。路上很堵，平均只有 **30 km/h**。',
            '回程要开多快，才能让**往返全程**的平均速度达到 **60 km/h**？',
            '很多人脱口而出：90 km/h，因为 $(30+90)\\div2=60$。先别急，拖动右图的圆点算算看。',
          ]);
          W.reveal(text, {
            build(b) {
              U.paras(b, [
                '**开多快都不可能。**往返 60 km、平均 60 km/h，意味着总共只能用 **1 小时**——可去程已经整整花掉了 1 小时。',
                '平均速度是"总路程 ÷ 总时间"，不是两个速度的平均数。回程速度为 $v$ 时：$$\\bar v=\\frac{60}{1+\\frac{30}{v}}=\\frac{60v}{v+30}$$',
                '$v$ 越大，$\\bar v$ 越接近 60，却永远到不了——它的**极限**是 60。至于回程 90 km/h，全程平均只有 ' + U.fmt(60 * 90 / 120, 2) + ' km/h。',
              ]);
            },
            onReveal: () => show('a'),
          });
          const hB = L.h(text, '谜题二：登山的僧人');
          U.paras(text, [
            '一位僧人在日出（6:00）时从山脚出发，沿一条小路上山，日落（18:00）时到达山顶的寺庙。他走走停停，有时还折回去看看风景。',
            '第二天日出时，他沿原路下山，日落时回到山脚。下山的节奏和上山完全不同。',
            '问：是否**一定**存在某个时刻，他在两天的这一时刻，恰好站在小路上**同一个地方**？',
          ]);
          W.reveal(text, {
            build(b) {
              U.paras(b, [
                '**一定存在。**把两天的位置–时间图画在同一张图上（右图）：第一天的曲线从山脚出发、到山顶结束；第二天的从山顶出发、到山脚结束。一条从下往上、一条从上往下，两条连续的曲线**必然相交**——交点就是那个时刻。',
                '还有一个更妙的想法：想象有**两位**僧人在同一天日出出发，一位上山、一位下山。他们走的是同一条小路，迟早会迎面相遇。',
                '拖动右图的控制点，随意改变两天的行程：交点会移动，有时还会多出几个，但**永远不会消失**。',
              ]);
              W.callout(b, { kind: 'deep', title: '介值定理', text: '令 $d(t)$ = 第一天的位置 − 第二天的位置。日出时 $d<0$，日落时 $d>0$。一个**连续**变化的量从负变到正，中间一定经过 $0$——这就是**介值定理**。\n\n它只保证"存在"，不告诉你在哪儿；而且"连续"不能少：要是僧人会瞬间移动，结论就不一定成立了。' });
            },
            onReveal: () => show('b'),
          });

          /* --- 右侧：两张图，一次显示一张 --- */
          const sw = W.seg([{ label: '谜题一 · 往返', value: 'a' }, { label: '谜题二 · 登山', value: 'b' }], { value: 'a', onChange: v => show(v) });
          sw.style.alignSelf = 'flex-start';
          fig.appendChild(sw);

          // 谜题一
          let vr = 90;
          const avg = v => 60 * v / (v + 30);
          const FA = W.figure(fig, { title: '回程速度 $v$ 与全程平均速度 $\\bar v$（km/h）' });
          const pa = new Plot(FA.body, {
            xmin: -20, xmax: 620, ymin: -6, ymax: 72, height: 230, xlabel: 'v', ylabel: 'v̄', ystep: 20, xstep: 100,
            draw(p) {
              const c = C(), vx = Math.min(vr, 600), y = avg(vx);
              p.hline(60, { color: c.accent, dash: [6, 4], width: 1.4 });
              p.labelPx('60：永远到不了', p.W - 8, p.Y(60) - 11, { align: 'right', size: 12, color: c.accent });
              p.fn(avg, { from: 0, to: 620, color: c.blue, width: 2.4 });
              p.seg(vx, 0, vx, y, { color: c.axis, dash: [3, 4], width: 1 });
              p.seg(0, y, vx, y, { color: c.axis, dash: [3, 4], width: 1 });
              if (vr > 600) p.labelPx('→ v = ' + fmtInt(vr), p.X(600) - 6, p.Y(y) + 16, { align: 'right', size: 11.5, color: c.ink2, bg: true });
            },
          });
          const pb = new Plot(FA.body, {
            xmin: -0.1, xmax: 2.25, ymin: -1, ymax: 1, grid: false, axes: false, height: 88,
            draw(p) {
              const c = C(), back = 30 / vr, end = Math.min(1 + back, 2.2);
              p.rect(0, -0.25, 1, 0.5, { fill: Theme.a('blue', .7) });
              p.rect(1, -0.25, end - 1, 0.5, { fill: Theme.a('violet', .6) });
              if (1 + back > 2.2) p.arrow(2.05, 0, 2.22, 0, { color: c.violet, width: 2 });
              p.label('去程 1 小时', 0.5, 0, { align: 'center', size: 12, color: c.panel });
              if (p.sx(back) > 60) p.label('回程 ' + U.fmt(back * 60, 1) + ' 分', (1 + end) / 2, 0, { align: 'center', size: 12, color: c.panel });
              p.seg(1, -0.6, 1, 0.6, { color: c.accent, width: 2 });
              p.label('平均 60 所允许的总时间到此为止', 1, 0.75, { align: 'center', size: 11.5, color: c.accent });
              p.label('0', 0, -0.62, { align: 'center', size: 11, color: c.muted, num: true });
              p.label('1 h', 1, -0.78, { align: 'center', size: 11, color: c.muted, num: true });
              p.label('2 h', 2, -0.62, { align: 'center', size: 11, color: c.muted, num: true });
            },
          });
          pa.handle({ get: () => { const vx = Math.min(vr, 600); return [vx, avg(vx)]; }, set: x => { vr = U.clamp(Math.round(x), 5, 600); slA.value = vr; updA(); }, color: 'accent' });
          const slA = W.slider({ label: '回程速度 $v$', min: 5, max: 1000000, log: true, value: vr, fmt: v => fmtInt(v) + ' km/h', onInput: v => { vr = Math.round(v); updA(); } });
          FA.controls.append(slA);
          const roA = W.readouts(FA.controls);
          const rBack = W.readout('回程用时', { parent: roA, color: 'violet' });
          const rTot = W.readout('全程用时', { parent: roA });
          const rAvg = W.readout('全程平均速度', { parent: roA, color: 'blue', big: true });
          function updA() {
            const back = 30 / vr;
            rBack.set(back >= 1 / 60 ? U.fmt(back * 60, 2) + ' 分' : U.sig(back * 3600, 3) + ' 秒');
            rTot.set(U.fmt(1 + back, 6) + ' h');
            rAvg.set(U.fmt(avg(vr), 4) + ' km/h');
            pa.request(); pb.request();
          }
          updA();

          // 谜题二
          const PATH = 8;
          let up, dn, su, sd, cross = [], tm = 9.5;
          function defaults() { up = [[9, 3.2], [11.5, 2.4], [14.5, 6.4]]; dn = [[8, 5], [10.5, 4.6], [13, 1.5]]; }
          function rebuild() {
            su = pchip([[6, 0]].concat(up, [[18, PATH]]));
            sd = pchip([[6, PATH]].concat(dn, [[18, 0]]));
            cross = roots(t => su.f(t) - sd.f(t), 6, 18, 600);
          }
          defaults(); rebuild();
          const hp = s => 0.1 + 1.15 * (1 - Math.cos(Math.PI * s / PATH)) / 2 + 0.05 * Math.sin(2.3 * s);
          const FB = W.figure(fig, { title: '同一条小路，两天的行程' });
          const pm = new Plot(FB.body, {
            xmin: -0.9, xmax: 9.6, ymin: -0.12, ymax: 2.15, grid: false, axes: false, height: 140,
            draw(p) {
              const c = C();
              const th = Math.PI * (tm - 6) / 12;
              p.dot(4.35 - 4.7 * Math.cos(th), 0.3 + 1.6 * Math.sin(th), { color: c.gold, r: 7, ring: 0, halo: true });
              const ridge = [];
              for (let i = 0; i <= 80; i++) { const x = -0.9 + 10.5 * i / 80; ridge.push([x, x < 0 ? hp(0) : x <= PATH ? hp(x) : Math.max(0, hp(PATH) - (x - PATH) * 1.1)]); }
              p.poly([[-0.9, 0]].concat(ridge, [[9.6, 0]]), { fill: Theme.a('ink2', .09) });
              p.seg(-0.9, 0, 9.6, 0, { color: c.axis, width: 1 });
              p.fn(hp, { from: 0, to: PATH, color: Theme.a('ink2', .6), width: 1.4, dash: [3, 4] });
              p.px(g => {   // 山顶的小庙
                const X = p.X(PATH), Y = p.Y(hp(PATH));
                g.fillStyle = c.ink2;
                g.fillRect(X - 6, Y - 9, 12, 9);
                g.beginPath(); g.moveTo(X - 10, Y - 9); g.lineTo(X, Y - 16); g.lineTo(X + 10, Y - 9); g.closePath(); g.fill();
              });
              const s1 = su.f(tm), s2 = sd.f(tm), meet = Math.abs(s1 - s2) < 0.1;
              p.dot(s1, hp(s1), { color: c.blue, r: 6 });
              p.dot(s2, hp(s2), { color: c.violet, r: 6 });
              if (meet) { p.dot(s1, hp(s1), { color: c.accent, r: 7, halo: true }); p.label('同一地点！', s1, hp(s1), { dy: -18, align: 'center', size: 12, color: c.accent, bg: true }); }
              else {
                p.label('第一天', s1, hp(s1), { dy: -16, align: 'center', size: 11.5, color: c.blue, bg: true });
                p.label('第二天', s2, hp(s2), { dy: 16, align: 'center', size: 11.5, color: c.violet, bg: true });
              }
              p.labelPx(hhmm(tm), 10, 16, { size: 13, color: c.ink2, num: true });
            },
          });
          const pst = new Plot(FB.body, {
            xmin: 5.3, xmax: 18.7, ymin: -0.7, ymax: 8.9, height: 240, xlabel: 't', ylabel: 's', xstep: 2, ystep: 2,
            xfmt: v => v + ':00',
            draw(p) {
              const c = C();
              p.fn(su.f, { from: 6, to: 18, color: c.blue, width: 2.4 });
              p.fn(sd.f, { from: 6, to: 18, color: c.violet, width: 2.4 });
              p.vline(tm, { color: Theme.a('ink2', .5), dash: [3, 4], width: 1 });
              cross.forEach(t => {
                p.dot(t, su.f(t), { color: c.accent, r: 5.5, halo: true });
                p.label(hhmm(t), t, su.f(t), { dy: -18, align: 'center', size: 12, color: c.accent, bg: true, num: true });
              });
              const yl = p.Y(PATH + 0.45);
              p.labelPx('山顶 ' + PATH + ' km', 36, yl, { size: 11, color: c.muted });
              p.labelPx('— 第一天：上山', p.W * 0.4, yl, { size: 11.5, color: c.blue });
              p.labelPx('— 第二天：下山', p.W * 0.64, yl, { size: 11.5, color: c.violet });
            },
          });
          const mkH = (arr, i, color) => pst.handle({
            get: () => (arr === 'up' ? up : dn)[i],
            set: (x, y) => {
              const A = arr === 'up' ? up : dn;
              const t0 = i ? A[i - 1][0] : 6, t1 = i < A.length - 1 ? A[i + 1][0] : 18;
              A[i] = [U.clamp(x, t0 + 0.5, t1 - 0.5), U.clamp(y, 0, PATH)];
              rebuild(); updB();
            },
            color,
          });
          [0, 1, 2].forEach(i => { mkH('up', i, 'blue'); mkH('dn', i, 'violet'); });
          let anim = null;
          const play = W.playBtn(on => {
            if (on) {
              if (tm >= 18 - 1e-6) tm = 6;
              anim = U.loop(dt => { tm = Math.min(18, tm + dt * 1.2); slT.value = tm; updB(); if (tm >= 18) { play.playing = false; return false; } });
            } else if (anim) anim.stop();
          }, { small: true, label: '播放一天' });
          const stopB = () => { if (anim) anim.stop(); play.playing = false; };
          const slT = W.slider({ label: '时刻', min: 6, max: 18, step: 0.01, value: tm, fmt: hhmm, onInput: v => { tm = v; stopB(); updB(); } });
          const rnd = W.btn('随机行程', () => {
            up = [[U.rand(7.5, 9.5), U.rand(0.5, 6)], [U.rand(10.5, 12.5), U.rand(0.5, 7.5)], [U.rand(13.5, 16), U.rand(2, 7.8)]];
            dn = [[U.rand(7.5, 9.5), U.rand(2, 7.5)], [U.rand(10.5, 12.5), U.rand(0.5, 7.5)], [U.rand(13.5, 16), U.rand(0.2, 6)]];
            rebuild(); updB();
          }, { small: true, icon: 'refresh' });
          FB.controls.append(play, rnd, slT);
          const roB = W.readouts(FB.controls);
          const r1 = W.readout('第一天位置', { parent: roB, color: 'blue' });
          const r2 = W.readout('第二天位置', { parent: roB, color: 'violet' });
          const rX = W.readout('同一地点的时刻', { parent: roB, color: 'accent' });
          function updB() {
            r1.set(U.fmt(su.f(tm), 2) + ' km'); r2.set(U.fmt(sd.f(tm), 2) + ' km');
            rX.set(cross.map(hhmm).join('，') || '—');
            pm.request(); pst.request();
          }
          updB();

          function show(v) {
            sw.value = v;
            FA.el.style.display = v === 'a' ? '' : 'none';
            FB.el.style.display = v === 'b' ? '' : 'none';
          }
          show('a');
          // 逐段播放到"谜题二"时，右图自动切换过去
          const mo = new MutationObserver(() => { if (hB.classList.contains('beat-now')) show('b'); });
          mo.observe(hB, { attributes: true, attributeFilter: ['class'] });
          U.onDispose(() => mo.disconnect());
        },
      },

      /* ================= 11 讲解：加速度 ================= */
      {
        id: 'accel', kind: 'lesson', title: '速度的速度',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "汽车说明书上写着\"百公里加速 6 秒\"。它说的不是速度有多大，而是速度**变化得有多快**。描述它，需要一个新的量。" });
          U.paras(text, [
            '速度本身也会变。踩油门，速度变大；踩刹车，速度变小。**速度变化得有多快**，就叫**加速度** $a$。',
            '它的算法和速度一模一样，只是把"位置"换成了"速度"：',
            '$$a(t)=\\lim_{\\Delta t\\to0}\\frac{v(t+\\Delta t)-v(t)}{\\Delta t}$$',
            '右边三张图共用同一条时间线：位置 $s$、速度 $v$、加速度 $a$。拖动任意一张图上的圆点，或按播放，看看小车上方的两支箭头：**绿色**是速度，**紫色**是加速度。',
          ]);
          W.callout(text, {
            kind: 'think', title: '一个容易弄错的地方',
            text: '加速度为正，并不一定是"越来越快"。选"**来回摆动**"，找一个速度为负（在倒车）而加速度为正的时刻——车其实在**减速**。\n\n真正的规律是：速度和加速度**同号**时越来越快，**异号**时越来越慢。',
          });
          W.callout(text, {
            kind: 'note', title: '预告',
            text: '速度是位置的变化率，加速度是速度的变化率——"变化率的变化率"。以后我们会把它叫作**二阶导数**。',
          });

          const MOT = {
            brake: { label: '起步—刹车', s: t => 4 * t - (20 / Math.PI) * Math.sin(Math.PI * t / 5), v: t => 4 - 4 * Math.cos(Math.PI * t / 5), a: t => (4 * Math.PI / 5) * Math.sin(Math.PI * t / 5), vr: [-1.6, 9.6], ar: [-3.3, 3.3] },
            uni: { label: '匀加速', s: t => 0.4 * t * t, v: t => 0.8 * t, a: () => 0.8, vr: [-1.6, 9.6], ar: [-1.4, 1.6] },
            swing: { label: '来回摆动', s: t => 20 - 15 * Math.cos(Math.PI * t / 5), v: t => 3 * Math.PI * Math.sin(Math.PI * t / 5), a: t => (3 * Math.PI * Math.PI / 5) * Math.cos(Math.PI * t / 5), vr: [-11.5, 11.5], ar: [-7.2, 7.2] },
          };
          let key = 'brake', t = 2.5;
          const M = () => MOT[key];
          const F = W.figure(fig, { title: '位置 · 速度 · 加速度' });

          function drawCar(p) {
            const m = M(), x = m.s(t), v = m.v(t), a = m.a(t);
            const px = p.X(x), py = p.Y(0);
            const c = C();
            p.px(g => {
              g.fillStyle = c.ink2;
              g.beginPath(); g.roundRect ? g.roundRect(px - 17, py - 17, 34, 11, 3) : g.rect(px - 17, py - 17, 34, 11); g.fill();
              g.beginPath(); g.roundRect ? g.roundRect(px - 9, py - 24, 17, 8, 3) : g.rect(px - 9, py - 24, 17, 8); g.fill();
              g.fillStyle = c.ink;
              for (const dx of [-10, 10]) { g.beginPath(); g.arc(px + dx, py - 5, 4, 0, Math.PI * 2); g.fill(); }
              const arrow = (y, len, col) => {
                if (Math.abs(len) < 2) { g.fillStyle = col; g.beginPath(); g.arc(px, y, 2.5, 0, Math.PI * 2); g.fill(); return; }
                g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2.6; g.lineCap = 'round';
                g.beginPath(); g.moveTo(px, y); g.lineTo(px + len - Math.sign(len) * 6, y); g.stroke();
                g.beginPath(); g.moveTo(px + len, y); g.lineTo(px + len - Math.sign(len) * 9, y - 5); g.lineTo(px + len - Math.sign(len) * 9, y + 5); g.closePath(); g.fill();
              };
              arrow(py - 34, v * 6, c.green);
              arrow(py - 46, a * 9, c.violet);
            });
          }
          const road = new Plot(F.body, {
            xmin: -3, xmax: 43, ymin: -0.6, ymax: 1.6, grid: false, axes: false, height: 96,
            draw(p) {
              const c = C();
              p.seg(-3, 0, 43, 0, { color: c.axis, width: 1.4 });
              for (let k = 0; k <= 40; k += 5) { p.seg(k, 0, k, -0.12, { color: c.axis, width: 1 }); if (k % 10 === 0) p.label(k + '', k, -0.35, { align: 'center', size: 10.5, color: c.muted, num: true }); }
              drawCar(p);
            },
          });
          const mk = (fnName, range, color, label) => {
            const pl = new Plot(F.body, {
              xmin: -0.5, xmax: 10.5, ymin: range()[0], ymax: range()[1], height: 128, xlabel: 't', ylabel: label,
              draw(p) {
                const f = M()[fnName], col = Theme.c[color];
                if (fnName === 'a') p.shade(f, 0, 10, { fill: Theme.a(color, .1) });
                p.fn(f, { from: 0, to: 10, color: col, width: 2.4 });
                p.vline(t, { color: Theme.c.accent, dash: [4, 4], width: 1 });
              },
            });
            pl.handle({ get: () => [t, M()[fnName](t)], set: x => { t = U.clamp(x, 0, 10); stop(); sync(); }, color, onEnd: () => ctx.award('v-accel') });
            return pl;
          };
          const ps = mk('s', () => [-4, 44], 'blue', 's');
          const pv = mk('v', () => M().vr, 'green', 'v');
          const pa = mk('a', () => M().ar, 'violet', 'a');

          let anim = null;
          const play = W.playBtn(on => {
            if (on) {
              ctx.award('v-accel');
              if (t >= 10 - 1e-6) t = 0;
              anim = U.loop(d => { t = Math.min(10, t + d * 1.4); sync(); if (t >= 10) { play.playing = false; return false; } });
            } else if (anim) anim.stop();
          }, { small: true });
          function stop() { if (anim) anim.stop(); play.playing = false; }
          const seg = W.seg(Object.keys(MOT).map(k => ({ label: MOT[k].label, value: k })), {
            value: key, onChange: v => { key = v; pv.setView(-0.5, 10.5, ...M().vr); pa.setView(-0.5, 10.5, ...M().ar); sync(); },
          });
          F.controls.append(seg, play);
          const ro = W.readouts(fig);
          const rs = W.readout('位置 $s$', { parent: ro, color: 'blue' });
          const rv = W.readout('速度 $v$', { parent: ro, color: 'green' });
          const ra = W.readout('加速度 $a$', { parent: ro, color: 'violet' });
          const rst = W.readout('此刻', { parent: ro });
          function state(v, a) {
            const dir = Math.abs(v) < 0.05 ? '停着' : v > 0 ? '向前' : '倒车';
            let chg;
            if (Math.abs(a) < 0.03) chg = '速度不变';
            else if (Math.abs(v) < 0.05) chg = a > 0 ? '即将向前' : '即将倒车';
            else chg = v * a > 0 ? '越来越快' : '越来越慢';
            return dir + '，' + chg;
          }
          function sync() {
            const m = M();
            const f2 = x => U.fmt(Math.abs(x) < 5e-3 ? 0 : x, 2);
            rs.set(f2(m.s(t)) + ' m'); rv.set(f2(m.v(t)) + ' m/s'); ra.set(f2(m.a(t)) + ' m/s²');
            rst.set('<span style="font-family:var(--sans);font-size:14px">' + state(m.v(t), m.a(t)) + '</span>');
            [road, ps, pv, pa].forEach(q => q.request());
          }
          sync();
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'arrow', kind: 'reward', title: '里程碑：此刻的速度',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到博尔特：计时器只给出一段一段的平均速度。把时间段越缩越小，平均速度逼近的那个数，才是"此刻的速度"。',
              '贝克莱的质疑也有了回答：我们从来不去算 $\\frac00$，只看 $\\frac{\\Delta s}{\\Delta t}$ 在 $\\Delta t\\to 0$ 时**往哪里去**——那是一个极限，确定无疑。19 世纪，柯西正是这样把微积分的地基重新打牢的。',
              '对终极问题来说，我们拿到了一件新工具：**瞬时变化率**。$\\sin$ 在每一点也有它自己的变化率；知道了它，就能从已知的值去推附近的值。',
            ],
            extra(text) {
              W.callout(text, { kind: 'good', title: '此刻的速度 · 已解答', text: '$$v(t_0)=\\lim_{\\Delta t\\to 0}\\frac{s(t_0+\\Delta t)-s(t_0)}{\\Delta t}$$' });
            },
            notes: [
              '位置–时间图像越**陡**，速度越大；**平**的地方速度为 $0$；向下倾斜表示往回走，速度为**负**。',
              '平均速度 $\\bar v=\\dfrac{\\Delta s}{\\Delta t}$，就是 $s$–$t$ 图上**割线**的斜率；瞬时速度是**切线**的斜率。',
              '对 $s=t^2$，有 $v=2t$：展开、相减、约分、令 $\\Delta t\\to0$。',
              '加速度是速度的变化率；速度与加速度同号时越来越快，异号时越来越慢。',
            ],
            next: '同一件事换成几何的眼光：曲线上"这一点有多陡"？下一章还会用它点亮计算器上的第一个按键：$\\sqrt{\\ }$。',
          });
        },
      },
    ],
  });
})();
