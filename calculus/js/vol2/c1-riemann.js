/* =========================================================
   卷二 · 第一章 · 切成细条（分割求和：用矩形逼近面积）
   幕：
   1 阿基米德的抛物线弓形（叙事）            → 卡：抛物线弓形
   2 只有速度，走了多远？（讲解）
   3 左端点、右端点、中点（探索）             → 卡：黎曼和
   4 x² 下面积恰好是 1/3（讲解）
   5 平方和公式，看得见（证明）               → 卡：平方和
   6 费马的不等宽细条（趣题）
   7 电表怎样计费（应用 · 能源）
   8 估面积（挑战，3 星）
   9 里程碑：一条一条加起来（收获）
   ＋ 长镜头「切得越细」插在第 4 幕之后（js/vol2/films/g1-riemann.js）
   色彩：蓝 = 曲线与它下面的面积；金 = 分割、细条的宽、取样点；朱 = 当前焦点、误差小块；紫 = 累计。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'i1-riemann', chapter: 'riemann', name: '黎曼和', formula: '\\sum_{i=1}^{n} f(x_i)\\,\\Delta x', desc: '把区间切成 $n$ 条宽 $\\Delta x$ 的细条，每条取一点 $x_i$ 做矩形，再全部加起来。切得越细，越接近曲线下的面积。' });
  Book.card({ id: 'i1-archimedes', chapter: 'riemann', name: '抛物线弓形', formula: 'S=\\tfrac43\\,T', desc: '阿基米德：弓形面积是最大内接三角形 $T$ 的 $\\tfrac43$ 倍——$T(1+\\tfrac14+\\tfrac1{16}+\\cdots)$。' });
  Book.card({ id: 'i1-sumsq', chapter: 'riemann', name: '平方和', formula: '1^2+2^2+\\cdots+n^2=\\tfrac{n(n+1)(2n+1)}{6}', desc: '三份"平方阶梯"恰好拼成一个 $(2n+1)\\times\\frac{n(n+1)}2$ 的长方形。' });

  /* ---------- 小工具 ---------- */
  const fx = (x, d) => U.fmt(x, d, { fixed: true });
  const sgn = (x, d) => { const s = U.fmt(Math.abs(x), d, { fixed: true }); return /^[0.]+$/.test(s) ? s : (x < 0 ? '−' : '+') + s; };
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const sup = k => String(k).split('').map(ch => SUP[ch] || ch).join('');
  /** 科学记数：3.3×10⁻⁶ */
  const sci = (x, d = 1) => {
    if (x === 0) return '0';
    if (!isFinite(x)) return U.fmt(x);
    const ax = Math.abs(x);
    if (ax >= 1e-3 && ax < 1e5) return U.sig(x, d + 1);
    const [m, e] = x.toExponential(d).split('e');
    return m.replace('-', '−') + '×10' + sup(+e);
  };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  /** 互动之后才出现的段落：交给导演变成新的拍；不在幻灯片里就接在 host 里 */
  function more(ctx, host, els) { if (!ctx.more(els)) els.forEach(e => host.appendChild(e)); }
  function mdEls(list) { const tmp = el('div'); U.paras(tmp, list); return Array.from(tmp.children); }

  /** 取样点在每条里的相对位置 */
  const theta = mode => (typeof mode === 'number' ? mode : mode === 'right' ? 1 : mode === 'mid' ? 0.5 : 0);
  /** 等宽矩形和（mode 为 'left' | 'right' | 'mid' | 'trap' | 0..1） */
  function rsum(f, a, b, n, mode) {
    const dx = (b - a) / n;
    let s = 0;
    if (mode === 'trap') { for (let i = 0; i < n; i++) s += (f(a + i * dx) + f(a + (i + 1) * dx)) / 2; return s * dx; }
    const th = theta(mode);
    for (let i = 0; i < n; i++) s += f(a + (i + th) * dx);
    return s * dx;
  }
  /**
   * 等宽细条：把 [a,b] 切成 n 条，画成蓝色填充、金色边的矩形，返回矩形和。
   * o.mode：取法；o.err：朱色标出矩形与曲线之间多出、缺少的小块；
   * o.hl：朱色高亮第几条；o.fillAlpha、o.edge（金边透明度）、o.alpha（整体透明度）。
   */
  function strips(p, f, a, b, n, o = {}) {
    n = Math.max(1, Math.round(n));
    const c = p.ctx, dx = (b - a) / n, mode = o.mode == null ? 'left' : o.mode, th = theta(mode);
    const H0 = new Float64Array(n), H1 = new Float64Array(n);
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const x0 = a + i * dx;
      if (mode === 'trap') { H0[i] = f(x0); H1[i] = f(x0 + dx); }
      else H0[i] = H1[i] = f(x0 + th * dx);
      sum += (H0[i] + H1[i]) / 2 * dx;
    }
    const al = (o.alpha != null ? o.alpha : 1) * p.ga;
    if (al <= 0.003) return sum;
    const yb = p.Y(0);
    const shape = i => {
      const X0 = p.X(a + i * dx), X1 = p.X(a + (i + 1) * dx);
      c.moveTo(X0, yb); c.lineTo(X0, p.Y(H0[i])); c.lineTo(X1, p.Y(H1[i])); c.lineTo(X1, yb); c.closePath();
    };
    const hl = o.hl != null && o.hl >= 0 && o.hl < n ? o.hl : -1;
    c.save();
    c.setLineDash([]);
    c.globalAlpha = al;
    c.beginPath();
    for (let i = 0; i < n; i++) if (i !== hl) shape(i);
    c.fillStyle = Theme.a('blue', o.fillAlpha != null ? o.fillAlpha : 0.2);
    c.fill();
    if (o.err) {
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const x0 = a + i * dx, m = Math.max(2, Math.ceil(Math.abs(p.sx(dx)) / 3));
        for (let k = 0; k <= m; k++) { const x = x0 + dx * k / m, X = p.X(x), Y = p.Y(f(x)); if (k) c.lineTo(X, Y); else c.moveTo(X, Y); }
        c.lineTo(p.X(x0 + dx), p.Y(H1[i])); c.lineTo(p.X(x0), p.Y(H0[i])); c.closePath();
      }
      c.globalAlpha = al * (o.errAlpha != null ? o.errAlpha : 1);
      c.fillStyle = Theme.a('accent', 0.5);
      c.fill();
      c.globalAlpha = al;
    }
    const pw = Math.abs(p.sx(dx));
    const ea = (o.edge != null ? o.edge : 0.9) * U.clamp((pw - 1.5) / 6, 0, 1);
    if (ea > 0.01) {
      c.beginPath();
      for (let i = 0; i < n; i++) if (i !== hl) shape(i);
      c.globalAlpha = al * ea; c.strokeStyle = C().gold; c.lineWidth = pw > 16 ? 1.3 : 0.9; c.lineJoin = 'round';
      c.stroke();
    }
    if (hl >= 0) {
      c.beginPath(); shape(hl);
      c.globalAlpha = al; c.fillStyle = Theme.a('accent', 0.34); c.fill();
      c.strokeStyle = C().accent; c.lineWidth = 1.6; c.stroke();
    }
    c.restore();
    return sum;
  }
  /** 公式框：窄屏上公式略缩小，免得被框裁掉 */
  if (!document.getElementById('css-v2-riemann')) {
    document.head.appendChild(el('style', { id: 'css-v2-riemann', html: '@media (max-width: 480px) { .v2r-kb .k-body .katex-display { font-size: .84em; } }' }));
  }
  function keybox(parent, o) { const k = W.keybox(parent, o); k.classList.add('v2r-kb'); return k; }
  /** KaTeX 标签，但不让它跑出画布（画布很小时贴边放） */
  function texIn(p, key, src, x, y, o = {}) {
    const n = p.tex(key, src, x, y, o);
    const w = n.offsetWidth, h = n.offsetHeight;
    if (!w) return n;
    const ax = o.ax != null ? o.ax : 0.5, ay = o.ay != null ? o.ay : 0.5;
    const px = p.X(x) + (o.dx || 0), py = p.Y(y) + (o.dy || 0);
    const cx = U.clamp(px, ax * w + 2, p.W - (1 - ax) * w - 2), cy = U.clamp(py, ay * h + 2, p.H - (1 - ay) * h - 2);
    if (Math.abs(cx - px) > 0.5 || Math.abs(cy - py) > 0.5) p.texPx(key, src, cx, cy, o);
    return n;
  }

  Book.chapter({
    id: 'riemann', volume: 'v2',
    title: '切成细条', subtitle: '分割求和：用矩形逼近面积',
    blurb: '弯弯的边围出的面积，切成细条、一条一条加起来；切得越细，越准。',
    question: '两千多年前，阿基米德想知道抛物线围出的那一块到底有多大。**弯弯的边，面积怎么量？**',
    outro: '把弯曲的面积切成细条，一条条加起来，切得越细越准。下一章要回答：切到无穷细，得到的究竟是什么？',
    scenes: [
      /* ================= 1 叙事：阿基米德的抛物线弓形 ================= */
      {
        id: 'archimedes', kind: 'story', title: '阿基米德的抛物线弓形',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '公元前 3 世纪，阿基米德把一篇论文寄给数学家多西修斯，题目叫《抛物线求积》。他要回答：一条直线从抛物线上截下的那一块——**抛物线弓形**——面积有多大？',
            '弯弯的边，没有现成的公式可套。阿基米德的办法是**用三角形去填**：先在弓形里放一个最大的三角形 $T$，它的顶点就在弓形的正中间。',
            '$T$ 的两侧还剩两块小弓形，在每一块里照样放一个三角形；剩下四块，再放四个……一代一代填下去，空隙越来越小。',
            '他证明了：**每一代三角形的总面积，恰好是上一代的 $\\tfrac14$**。秘密在抛物线的形状里：宽度减半，三角形的高（顶点到底边的竖直距离）变成 $\\tfrac14$，一个三角形只剩 $\\tfrac18$；个数翻倍，总面积正好是 $\\tfrac14$。',
          ]);
          keybox(text, {
            title: '抛物线弓形', tex: 'S=T\\Big(1+\\tfrac14+\\tfrac1{16}+\\cdots\\Big)=\\tfrac43\\,T',
            note: '$T$ 是弓形里最大的内接三角形。括号里的无穷和，卷一第一章算过：公比 $r=\\tfrac14$ 的几何级数等于 $\\frac1{1-r}=\\tfrac43$。',
          });
          U.paras(text, [
            '阿基米德并没有直接"加到无穷"。他用**穷竭法**证明：面积既不可能比 $\\tfrac43T$ 大，也不可能比它小。卷一开篇，他用多边形把圆夹住；这一回，他用三角形把弓形一点点填满。',
            '可这把钥匙是为抛物线特制的："宽度减半、高变成 $\\tfrac14$"只有抛物线才恰好成立。换一条曲线——比如终极问题里那条钟形曲线——三角形就不再整整齐齐地缩成 $\\tfrac14$，这笔账算不下去了。',
            '我们要一个**对任何曲线都管用**的办法。这一章的答案朴素得出奇：切成细条，一条一条加起来。',
          ]);

          const P = x => 1 - x * x;
          const GMAX = 7;
          let gen = ctx.state.gen != null ? ctx.state.gen : 0, grow = 1, tw = null, timer = null;
          const sumTo = g => (4 / 3) * (1 - Math.pow(4, -(g + 1)));
          const F = W.figure(fig, { title: '用三角形填满 $y=1-x^2$ 截下的弓形', legend: [['blue', '弓形'], ['gold', '三角形'], ['accent', '最新一代']] });
          const p = new Plot(F.body, {
            xmin: -1.2, xmax: 1.2, ymin: -0.14, ymax: 1.44, equal: true, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C();
              p.shade(P, -1, 1, { fill: Theme.a('blue', .1) });
              for (let j = 0; j <= gen; j++) {
                const m = 1 << j, w = 2 / m, newest = j === gen && gen > 0, k = newest ? grow : 1;
                const ea = U.clamp((p.sx(w) - 2.5) / 9, 0, 1);
                for (let i = 0; i < m; i++) {
                  const a = -1 + i * w, b = a + w, mid = a + w / 2, yc = (P(a) + P(b)) / 2;
                  const apex = yc + (P(mid) - yc) * k;
                  p.poly([[a, P(a)], [mid, apex], [b, P(b)]], newest
                    ? { fill: Theme.a('accent', .42), color: c.accent, width: 1.1, alpha: ea, glow: false }
                    : { fill: Theme.a('blue', j === 0 ? .32 : .26), color: c.gold, width: 1, alpha: .85 * ea, glow: false });
                }
              }
              p.fn(P, { from: -1, to: 1, color: c.blue, width: 2.4 });
              p.seg(-1.14, 0, 1.14, 0, { color: c.axis, width: 1, glow: false });
              p.tex('T', 'T', 0, 0.3, { size: 20, color: 'ink' });
              // 上方的长条：面积和一段段逼近 4/3（整条长度代表 4/3）
              const y0 = 1.22, hh = 0.075, X = s => -1 + 1.5 * s;
              p.rect(-1, y0, 2, hh, { fill: Theme.a('ink', .05), color: Theme.a('ink2', .4), width: 1, glow: false });
              let s0 = 0;
              for (let j = 0; j <= gen; j++) {
                const newest = j === gen && gen > 0, len = Math.pow(4, -j) * (newest ? grow : 1);
                p.rect(X(s0), y0, 1.5 * len, hh, { fill: newest ? Theme.a('accent', .7) : Theme.a('blue', .55), color: c.gold, width: .8, alpha: j > 4 ? .6 : 1, glow: false });
                s0 += Math.pow(4, -j);
              }
              p.seg(1, y0 - 0.03, 1, y0 + hh + 0.03, { color: c.ink, width: 1.4, glow: false });
              p.tex('b43', '\\tfrac43', 1, y0 + hh / 2, { dx: 10, ax: 0, size: 15, color: 'ink' });
              p.tex('b1', '1', X(0.5), y0, { dy: -11, size: 13, color: 'muted' });
              if (gen >= 1) p.tex('b4', '\\tfrac14', X(1.125), y0, { dy: -12, size: 13, color: 'muted' });
              p.label('面积和', -1, y0 + hh / 2, { dx: -8, align: 'right', size: 11.5, color: c.muted });
            },
          });
          const sl = W.slider({ label: '第几代', min: 0, max: GMAX, step: 1, value: gen, color: 'accent', fmt: v => '第 ' + v + ' 代', onInput: v => { stop(); setGen(v, v > gen); } });
          const play = W.playBtn(on => {
            if (on) {
              if (gen >= GMAX) setGen(0, false);
              timer = U.interval(() => { if (gen >= GMAX) stop(); else setGen(gen + 1, true); }, 950);
            } else stop();
          }, { small: true, label: '一代一代填' });
          function stop() { if (timer) { clearInterval(timer); timer = null; } play.playing = false; }
          F.controls.append(play, sl);
          F.setCaption('最新的一代用朱色标出。上方长条的每一段是一代三角形的总面积：$1,\\ \\tfrac14,\\ \\tfrac1{16},\\dots$，越来越短，加起来逼近 $\\tfrac43$。');
          const ro = W.readouts(fig);
          const rn = W.readout('这一代的三角形', { parent: ro, color: 'accent' });
          const rs = W.readout('面积和（$T=1$）', { parent: ro, color: 'blue' });
          const rg = W.readout('与 $\\tfrac43$ 的差', { parent: ro });
          function setGen(g, animate) {
            gen = U.clamp(Math.round(g), 0, GMAX);
            ctx.state.gen = gen;
            sl.value = gen;
            if (tw) { tw.stop(); tw = null; }
            if (animate && gen > 0) { grow = 0; tw = U.tween(700, e => { grow = e; p.request(); }, () => { tw = null; }, U.easeOut); } else grow = 1;
            if (gen >= 5) ctx.award('i1-archimedes');
            refresh();
          }
          function refresh() {
            rn.set((1 << gen) + ' 个');
            rs.set(fx(sumTo(gen), 7));
            rg.set(sci(4 / 3 - sumTo(gen), 2));
            p.request();
          }
          refresh();
          // 第一次来：图露出来以后，自动一代一代填一遍
          if (!ctx.state.seen) {
            const iv = U.interval(() => {
              if (!F.el.isConnected) { clearInterval(iv); return; }
              if (F.el.closest('.fig-wait') || document.querySelector('.chapter-cover:not(.gone)')) return;
              clearInterval(iv);
              ctx.state.seen = true; ctx.save();
              U.timeout(() => { if (!timer && gen === 0) play.click(); }, 700);
            }, 400);
          }
        },
      },

      /* ================= 2 讲解：只有速度，走了多远？ ================= */
      {
        id: 'speedlog', kind: 'lesson', title: '只有速度，走了多远？',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '速度不变的时候，路程 = 速度 × 时间，一个乘法就够了。可船在海上，顺风快、逆风慢，速度**时时在变**——这个乘法里，该用哪一刻的速度？' });
          U.paras(text, [
            '16 世纪后期起，远洋船上流行一种**计程绳**：一块拴着长绳的扇形木板，抛进海里便停在水中；绳上每隔一段打一个结。',
            '船往前走，绳子从水手手里放出去。沙漏流完的这段时间里放出了几个结，船速就是几"节"——今天航速的单位"节"，就是这么来的。',
            '很多船每小时测一次，记进航海日志。推算航程时，就**假装**这一段时间里船速不变，用"速度 × 时间"算出一段，再一段一段加起来。这叫**航位推算**。',
            '右图是一艘船 12 小时里的航速（示意数据）。每一段都用段首测得的速度画成一个矩形：矩形的面积 = 速度 × 时间 = 这一段的航程。',
          ]);
          keybox(text, {
            title: '航位推算', tex: '\\text{航程}\\approx\\cf{v(t_1)}\\,\\cx{\\Delta t}+\\cdots+\\cf{v(t_n)}\\,\\cx{\\Delta t}',
            note: '一段一段加起来：$t_i$ 是第 $i$ 段开头测速的时刻，$\\Delta t$ 是测量的间隔。',
          });
          U.paras(text, [
            '把测量间隔从 2 小时缩到 10 分钟：矩形越来越窄，拼起来越来越贴合曲线，估计的航程也越来越接近真实的航程。',
            '矩形贴住曲线时，矩形的总面积就是曲线下的面积。所以：**路程，就是速度曲线下的面积。**',
          ]);
          W.callout(text, { kind: 'note', title: '和卷一对照', text: '卷一从路程求速度：速度是路程曲线的**斜率**。这里反过来，从速度求路程：路程是速度曲线下的**面积**。斜率与面积这一对"反过来"的关系，第三章会讲清楚。' });

          const v = t => 4.2 + 0.25 * t + 0.9 * Math.sin(0.8 * t + 0.5) + 0.35 * Math.sin(2.1 * t + 1);
          const T = 12, TRUE = V2.simpson(v, 0, T, 4000);
          const STEPS = [{ label: '2 小时', value: 2, say: '2 小时' }, { label: '1 小时', value: 1, say: '1 小时' }, { label: '30 分钟', value: 0.5, say: '½ 小时' }, { label: '10 分钟', value: 1 / 6, say: '⅙ 小时' }];
          let dt = STEPS.some(s => s.value === ctx.state.dt) ? ctx.state.dt : 2, ts = 5.3;
          const F = W.figure(fig, { title: '12 小时里的航速（示意）', legend: [['blue', '航速 $v(t)$'], ['gold', '测速间隔'], ['accent', '选中的一段']] });
          const p = new Plot(F.body, {
            xmin: -0.7, xmax: 12.8, ymin: -1.2, ymax: 9.6, height: 300, xstep: 2, ystep: 2, xlabel: 't', ylabel: 'v',
            draw(p) {
              const c = C(), n = Math.round(T / dt), i = Math.min(n - 1, Math.floor(ts / dt));
              strips(p, v, 0, T, n, { mode: 'left', hl: i, fillAlpha: .22 });
              p.fn(v, { from: 0, to: T, color: c.blue, width: 2.4 });
              const t0 = i * dt, h = v(t0);
              p.dot(t0, h, { color: c.gold, r: 3.8 });
              const st = STEPS.find(s => s.value === dt);
              const lx = U.clamp(t0 + dt / 2, 2.4, T - 2.4);
              p.label(fx(h, 1) + ' 节 × ' + st.say + ' = ' + fx(h * dt, 2) + ' 海里', lx, Math.max(h, v(t0 + dt)), { dy: -22, align: 'center', size: 12, color: c.accent, bg: true });
              p.labelPx('节', p.X(0) + 10, 22, { size: 11, color: c.muted });
              p.labelPx('小时', p.W - 10, p.Y(0) + 22, { size: 11, color: c.muted, align: 'right' });
            },
          });
          p.handle({ get: () => [ts, 0], set: x => { ts = U.clamp(x, 0.01, T - 0.01); p.request(); }, color: 'gold' });
          const seg = W.seg(STEPS.map(s => ({ label: s.label, value: s.value })), { value: dt, onChange: val => { dt = val; ctx.state.dt = val; ctx.save(); upd(); } });
          F.controls.append(el('span', { class: 'small muted', text: '测速间隔' }), seg);
          F.setCaption('拖动横轴上的金点选一段：朱色矩形的面积，就是这一段的航程。"真实航程"是把时间切到极细算出来的。');
          const ro = W.readouts(fig);
          const rE = W.readout('估计航程', { parent: ro });
          const rT = W.readout('真实航程', { parent: ro, color: 'blue' });
          const rD = W.readout('误差', { parent: ro, color: 'accent' });
          function upd() {
            const est = rsum(v, 0, T, Math.round(T / dt), 'left');
            rE.set(fx(est, 2) + ' 海里');
            rT.set(fx(TRUE, 2) + ' 海里');
            rD.set(sgn(est - TRUE, 2) + ' 海里');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 探索：左端点、右端点、中点 ================= */
      {
        id: 'rects', kind: 'play', title: '左端点、右端点、中点',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '计程绳用的是每段**开头**的速度。可凭什么是开头？用结尾、用中点，似乎一样有道理。取法不同，和也不同：哪一种更准？先得有一个统一的写法。' });
          U.paras(text, ['把问题说得一般些：区间 $[a,b]$ 切成 $n$ 条等宽的细条，每条宽 $\\Delta x=\\frac{b-a}n$。在第 $i$ 条里取一点 $x_i$，以 $f(x_i)$ 为高做一个矩形，再全部加起来：']);
          keybox(text, {
            title: '黎曼和', tex: '\\sum_{i=1}^{n}\\cf{f(\\cx{x_i})}\\,\\cx{\\Delta x}',
            note: '也就是 $f(x_1)\\Delta x+f(x_2)\\Delta x+\\cdots+f(x_n)\\Delta x$。$\\Sigma$（西格玛）表示"把 $i=1$ 到 $n$ 的各项加起来"。这样的和后来以 19 世纪的德国数学家黎曼命名，第二章会讲他的故事。',
          });
          U.paras(text, [
            '$x_i$ 取每条的左端点、右端点或中点，就是三种矩形和。**梯形法**再进一步：把每条顶上的两个端点连成斜线——它恰好是左、右两种和的平均。',
            '右边先看 $y=x^2$，这块面积的真值是 $\\tfrac13$（下一幕就证明）；也可以换成终极问题里的钟形曲线 $y=\\e^{-x^2}$。拖动 $n$，换几种取法，留意下面那张小图：误差怎样随 $n$ 变小？',
          ]);
          W.reveal(text, {
            label: '找到规律了吗？看看答案',
            build(b) {
              const els = [
                W.callout(null, { kind: 'key', title: '两种速度', text: '**左、右端点**：$n$ 变成 10 倍，误差约变成 $\\frac1{10}$——误差约 $\\propto\\frac1n$。\n\n**中点、梯形**：$n$ 变成 10 倍，误差约变成 $\\frac1{100}$——误差约 $\\propto\\frac1{n^2}$。小图里，它们的线陡了一倍。' }),
                ...mdEls(['中点为什么这么准？每一条上，曲线一边高出矩形、一边低于矩形，多出的一角和缺少的一角几乎一样大，恰好抵消。后面的长镜头会把这件事放慢了看。']),
              ];
              more(ctx, b, els);
            },
          });

          const FUNS = {
            sq: { label: '$y=x^2$', f: x => x * x, exact: 1 / 3, ex: '1/3 = 0.333333' },
            bell: { label: '钟形 $y=\\e^{-x^2}$', f: V2.bell, exact: V2.bellArea(0, 1), ex: null },
          };
          const MODES = [{ label: '左', value: 'left' }, { label: '右', value: 'right' }, { label: '中点', value: 'mid' }, { label: '梯形', value: 'trap' }];
          let key = FUNS[ctx.state.key] ? ctx.state.key : 'sq', mode = ctx.state.mode || 'left', n = ctx.state.n || 4;
          const NN = 100;
          let errs = {};
          function calcErrs() {
            const fn = FUNS[key];
            errs = {};
            MODES.forEach(m => { const arr = [NaN]; for (let k = 1; k <= NN; k++) arr.push(Math.abs(rsum(fn.f, 0, 1, k, m.value) - fn.exact)); errs[m.value] = arr; });
          }
          calcErrs();

          const F = W.figure(fig, { title: '$[0,1]$ 上的矩形和', legend: [['blue', '$f$'], ['gold', '细条'], ['accent', '误差']] });
          const p = new Plot(F.body, {
            xmin: -0.07, xmax: 1.08, ymin: -0.1, ymax: 1.14, height: 260, xstep: 0.25, ystep: 0.25,
            draw(p) {
              const c = C(), fn = FUNS[key];
              strips(p, fn.f, 0, 1, n, { mode, err: true });
              p.fn(fn.f, { from: 0, to: 1, color: c.blue, width: 2.4 });
              if (n <= 24 && mode !== 'trap') {
                const th = theta(mode), dx = 1 / n;
                for (let i = 0; i < n; i++) { const x = (i + th) * dx; p.dot(x, fn.f(x), { color: c.gold, r: n > 12 ? 2.4 : 3.2, ring: 0 }); }
              }
            },
          });
          const segF = W.seg(Object.keys(FUNS).map(k => ({ label: FUNS[k].label, value: k })), { value: key, onChange: v => { key = v; ctx.state.key = v; calcErrs(); upd(); } });
          const segM = W.seg(MODES, { value: mode, onChange: v => { mode = v; ctx.state.mode = v; upd(); } });
          const sl = W.slider({ label: '$n$', min: 1, max: NN, step: 1, value: n, color: 'gold', fmt: v => String(v), onInput: v => { n = v; ctx.state.n = v; upd(); if (n >= 20) ctx.award('i1-riemann'); } });
          F.controls.append(segF, segM, sl);
          const ro = W.readouts(fig);
          const rS = W.readout('矩形和', { parent: ro });
          const rT = W.readout('真值', { parent: ro, color: 'blue' });
          const rE = W.readout('误差', { parent: ro, color: 'accent' });

          const E = W.figure(fig, { title: '误差与 $n$（对数坐标）' });
          const q = new Plot(E.body, {
            xmin: -0.42, xmax: 2.38, ymin: -6.4, ymax: 0.3, height: 150, grid: false, axes: false,
            draw(q) {
              const c = C();
              for (let d = 0; d <= 2; d++) {
                q.seg(d, -6.4, d, 0.3, { color: c.grid, width: 1, glow: false });
                q.label(['1', '10', '100'][d], d, -6.4, { dy: -9, align: 'center', size: 11, color: c.muted, num: true });
              }
              for (let e = 0; e >= -6; e--) {
                q.seg(-0.42, e, 2.38, e, { color: c.grid, width: 1, glow: false });
                if (e % 2 === 0 && e < 0) q.label('10' + sup(e), -0.42, e, { dx: 6, size: 11, color: c.muted, num: true });
              }
              q.label('n', 2.38, -6.4, { dx: -8, dy: -9, align: 'right', size: 12, color: c.muted, math: true });
              const curve = (m, o) => {
                const pts = [];
                for (let k = 1; k <= NN; k++) { const e = errs[m][k]; if (e > 0) pts.push([Math.log10(k), Math.log10(e)]); }
                q.path(pts, o);
              };
              MODES.forEach(m => { if (m.value !== mode) curve(m.value, { color: c.ink2, width: 1.2, alpha: .32, glow: false }); });
              curve(mode, { color: c.accent, width: 2.2 });
              const e = errs[mode][n];
              if (e > 0) q.dot(Math.log10(n), Math.log10(e), { color: c.accent, r: 4.5 });
              const end = m => Math.log10(errs[m][NN]);
              q.label('左 · 右', 2.03, (end('left') + end('right')) / 2, { size: 11, color: mode === 'left' || mode === 'right' ? c.accent : c.muted });
              q.label('梯形', 2.03, end('trap') + 0.12, { size: 11, color: mode === 'trap' ? c.accent : c.muted });
              q.label('中点', 2.03, end('mid') - 0.22, { size: 11, color: mode === 'mid' ? c.accent : c.muted });
              q.label('∝ 1/n', 0.95, Math.log10(errs.left[9]) + 0.8, { size: 11.5, color: c.ink2, align: 'center', bg: true });
              q.label('∝ 1/n²', 1.05, Math.log10(errs.mid[11]) - 0.8, { size: 11.5, color: c.ink2, align: 'center', bg: true });
            },
          });
          function upd() {
            const fn = FUNS[key], s = rsum(fn.f, 0, 1, n, mode);
            rS.set(fx(s, 6));
            rT.set(fn.ex || fx(fn.exact, 6));
            rE.set(sgn(s - fn.exact, 6));
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：x² 下面积恰好是 1/3 ================= */
      {
        id: 'squares', kind: 'lesson', title: '$x^2$ 下面积恰好是 $\\tfrac13$',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '$n=100$ 时，左、右矩形和是 $0.32835$ 和 $0.33835$，越切越靠近 $0.3333$。可"越来越近"不是答案：面积是不是**恰好** $\\tfrac13$？得把和写成 $n$ 的公式，看它去哪。' });
          U.paras(text, [
            '把 $[0,1]$ 切成 $n$ 条，每条宽 $\\frac1n$。第 $i$ 条的右端点是 $\\frac in$，高 $\\big(\\frac in\\big)^2$。右矩形和是',
            '$$\\begin{aligned}R_n&=\\Big(\\frac1n\\Big)^2\\frac1n+\\Big(\\frac2n\\Big)^2\\frac1n+\\cdots+\\Big(\\frac nn\\Big)^2\\frac1n\\\\&=\\frac{1^2+2^2+\\cdots+n^2}{n^3}.\\end{aligned}$$',
            '分子是一串平方的和。它有一个现成的公式（下下一幕会证明）：$1^2+2^2+\\cdots+n^2=\\frac{n(n+1)(2n+1)}6$。代进去：',
            '$$\\begin{aligned}R_n&=\\frac{n(n+1)(2n+1)}{6n^3}\\\\&=\\frac13\\Big(1+\\frac1n\\Big)\\Big(1+\\frac1{2n}\\Big).\\end{aligned}$$',
            '同样算出左矩形和 $L_n=\\frac13\\big(1-\\frac1n\\big)\\big(1-\\frac1{2n}\\big)$。$x^2$ 在 $[0,1]$ 上一路上升：左矩形全在曲线下面，右矩形全把曲线盖住，真正的面积 $S$ 永远夹在中间，$L_n<S<R_n$。',
            '两者之差 $R_n-L_n$ 恰好是 $\\frac1n$：把每条上多出的小块推到最右边，它们正好叠成宽 $\\frac1n$、高 $1$ 的一条（按右图的按钮）。$n$ 越大，夹得越紧，能被夹住的只剩一个数：',
          ]);
          keybox(text, {
            title: '$x^2$ 下的面积', tex: 'S=\\lim_{n\\to\\infty}R_n=\\lim_{n\\to\\infty}L_n=\\frac13',
            note: '和卷一第一章阿基米德夹住 $\\pi$ 是同一个办法：一个下界、一个上界，夹到只剩一个数。',
          });
          W.callout(text, { kind: 'note', title: '核对阿基米德', text: '弓形 $y=1-x^2$（$-1\\le x\\le1$）的面积 = 宽 $2$、高 $1$ 的长方形，减去两块 $x^2$ 下的面积：$2-2\\times\\tfrac13=\\tfrac43$。而内接三角形 $T=1$——正是 $\\tfrac43T$。两千多年前的结果，矩形和也算得出来。' });

          const f = x => x * x;
          let n = ctx.state.n || 4, mode = 'right', push = 0, tw = null;
          const frac = (num, den) => { const g = gcd(num, den); return [num / g, den / g]; };
          const Rn = k => (k + 1) * (2 * k + 1) / (6 * k * k), Ln = k => (k - 1) * (2 * k - 1) / (6 * k * k);
          const COL = 1.06;
          const view = () => [-0.07, Math.max(1.42, COL + 1 / n + 0.24), -0.07, 1.17];
          const F = W.figure(fig, { title: '把面积夹在两个矩形和之间', legend: [['blue', '$y=x^2$'], ['gold', '细条'], ['accent', '$R_n-L_n$']] });
          const p = new Plot(F.body, {
            xmin: view()[0], xmax: view()[1], ymin: view()[2], ymax: view()[3], height: 290, xstep: 0.25, ystep: 0.25,
            draw(p) {
              const c = C(), dx = 1 / n;
              if (mode === 'right') strips(p, f, 0, 1, n, { mode: 'right' });
              else strips(p, f, 0, 1, n, { mode: 'left' });
              if (mode === 'both') {
                for (let i = 0; i < n; i++) {
                  const x0 = i * dx, y0 = f(x0), y1 = f(x0 + dx);
                  const d = U.smooth(U.clamp((push - 0.45 * (n - 1 - i) / Math.max(1, n - 1)) / 0.55, 0, 1));
                  p.rect(U.lerp(x0, COL, d), y0, dx, y1 - y0, { fill: Theme.a('accent', .45), color: c.accent, width: n > 40 ? .6 : 1, alpha: .95, glow: false });
                }
                if (push > 0.97) {
                  const a = U.smooth((push - 0.97) / 0.03);
                  p.measure(COL + dx + 0.03, 0, COL + dx + 0.03, 1, '1', { color: c.ink2, alpha: a, side: 1 });
                  texIn(p, 'w', '\\cx{\\tfrac1{' + n + '}}', COL + dx / 2, 1, { dy: -13, size: 14, alpha: a });
                }
              }
              p.fn(f, { from: 0, to: 1, color: c.blue, width: 2.4 });
              let tex;
              if (mode === 'right') { const [a, b] = frac((n + 1) * (2 * n + 1), 6 * n * n); tex = 'R_{' + n + '}=' + (b === 1 ? a : '\\dfrac{' + a + '}{' + b + '}') + '=' + U.fmt(Rn(n), 7); }
              else if (mode === 'left') { const [a, b] = frac((n - 1) * (2 * n - 1), 6 * n * n); tex = 'L_{' + n + '}=' + (a === 0 ? '0' : b === 1 ? a : '\\dfrac{' + a + '}{' + b + '}') + '=' + U.fmt(Ln(n), 7); }
              else tex = '\\ct{R_{' + n + '}-L_{' + n + '}}=\\dfrac1{' + n + '}';
              texIn(p, 'rn', tex, 0.02, 1.12, { ax: 0, ay: 0, size: 16 });
            },
          });
          const sl = W.slider({ label: '$n$', min: 1, max: 100, step: 1, value: n, color: 'gold', fmt: v => String(v), onInput: v => { n = v; ctx.state.n = v; p.setView(...view()); upd(); } });
          const seg = W.seg([{ label: '右矩形', value: 'right' }, { label: '左矩形', value: 'left' }, { label: '左右之差', value: 'both' }], { value: mode, onChange: v => { mode = v; if (v !== 'both') setPush(0, false); upd(); } });
          const pb = W.btn('把差推到一边', () => {
            if (mode !== 'both') { mode = 'both'; seg.value = 'both'; }
            setPush(push > 0.5 ? 0 : 1, true);
          }, { small: true, kind: 'accent', icon: 'right' });
          function setPush(to, animate) {
            if (tw) { tw.stop(); tw = null; }
            pb.setLabel(to > 0.5 ? '推回去' : '把差推到一边', to > 0.5 ? 'undo' : 'right');
            if (!animate) { push = to; upd(); return; }
            const from = push;
            tw = U.tween(to > from ? 1700 : 900, e => { push = U.lerp(from, to, e); p.request(); }, () => { tw = null; upd(); });
          }
          F.controls.append(seg, pb, sl);
          const ro = W.readouts(fig);
          const rL = W.readout('左矩形和 $L_n$', { parent: ro, color: 'blue' });
          const rR = W.readout('右矩形和 $R_n$', { parent: ro, color: 'blue' });
          const rD = W.readout('$R_n-L_n$', { parent: ro, color: 'accent' });
          const tbl = W.table(fig, ['$n$', '$R_n$', '小数', '$R_n-\\tfrac13$']);
          tbl.rows([10, 100, 1000].map(k => {
            const [a, b] = frac((k + 1) * (2 * k + 1), 6 * k * k);
            return [String(k), a + '/' + b, U.fmt(Rn(k), 7), U.fmt(Rn(k) - 1 / 3, 7)];
          }));
          function upd() {
            rL.set(fx(Ln(n), 6)); rR.set(fx(Rn(n), 6)); rD.set(fx(1 / n, 6));
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 证明：平方和公式，看得见 ================= */
      {
        id: 'sumsq', kind: 'proof', title: '平方和公式，看得见',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '算 $x^2$ 下的面积，全靠平方和公式。验证几个 $n$ 不难，可我们要它对**每一个** $n$ 都成立——需要一个证明，最好是看得见的那种。' });
          U.paras(text, [
            '先把平方画成方块：$k^2$ 就是一个 $k\\times k$ 的正方形。$1^2+2^2+\\cdots+n^2$ 就是一排越来越大的正方形，像一道阶梯。',
            '准备**三份**这样的阶梯。按右图的"拼起来"：两份原样搬到下边和上边，第三份把每个正方形拆成一条条 L 形，拉直成竖条，填进中间的空隙。',
            '三份恰好拼成一个长方形，严丝合缝。它宽 $1+2+\\cdots+n=\\frac{n(n+1)}2$，高 $2n+1$，所以',
            '$$3\\,\\big(1^2+2^2+\\cdots+n^2\\big)=(2n+1)\\cdot\\frac{n(n+1)}2.$$',
          ]);
          keybox(text, { title: '平方和', tex: '1^2+2^2+\\cdots+n^2=\\frac{n(n+1)(2n+1)}6' });
          U.paras(text, [
            '中间为什么正好填满？宽 $k$ 的那一列，中间的缺口高 $2n+1-2k$，是个奇数；而 $j\\times j$ 的正方形恰好能拆成长 $1,3,5,\\dots,2j-1$ 的 L 形条（$1+3+\\cdots+(2j-1)=j^2$）。数一数：每种长度的条不多不少，正好够用。',
            '这个公式很古老。阿基米德在《论螺线》里就证明过一个与它等价的结论，并用它求出了螺线围成的面积——同样是切成许多细小的扇形，再加起来。',
          ]);
          W.qed(text);

          const tri = k => k * (k + 1) / 2;
          let n = ctx.state.n || 4, s = 0, tw = null, lay = null;
          function layout() {
            const T = tri(n), Hh = 2 * n + 1, g = Math.max(1.2, n * 0.45), y0 = (Hh - n) / 2;
            const oxA = -T - g, oxB = T + g, sq = [], cells = [];
            const den = Math.max(1, n - 1);
            for (let j = 1; j <= n; j++) {
              const X = tri(j - 1), t = (j - 1) / den;
              sq.push({ k: 'A', j, sx: oxA + X, sy: y0, ex: X, ey: 0, d: 0.02 + 0.2 * t });
              sq.push({ k: 'B', j, sx: oxB + X, sy: y0, ex: X, ey: Hh - j, d: 0.1 + 0.2 * t });
              for (let r = 0; r < j; r++) for (let c = 0; c < j; c++) {
                const m = Math.max(r, c) + 1, idx = c === m - 1 ? r : 2 * m - 2 - c, kk = n - m + 1;
                cells.push({ sx: X + c, sy: y0 + r, ex: tri(kk - 1) + (j - m), ey: kk + idx, d: 0.4 + 0.26 * t + 0.08 * (m - 1) / Math.max(1, j - 1) });
              }
            }
            lay = { T, Hh, g, oxA, oxB, sq, cells };
          }
          layout();
          const wide = () => [lay.oxA - 1, lay.oxB + lay.T + 1, -3.6, lay.Hh + 0.9];
          /** 拼好以后的视窗：右边和下边按像素留出尺寸标注的位置 */
          const tight = (W, H) => {
            let ppu = 20, v = null;
            for (let it = 0; it < 4; it++) {
              v = [-1.2, lay.T + 0.9 + 96 / ppu, -0.9 - 44 / ppu, lay.Hh + 0.9];
              ppu = Math.min(W / (v[1] - v[0]), H / (v[3] - v[2]));
            }
            return v;
          };
          const ease = U.smoother;
          const F = W.figure(fig, { title: '三份平方阶梯，拼成一个长方形', legend: [['blue', '两份原样搬'], ['accent', '一份拆成竖条']] });
          const p = new Plot(F.body, {
            xmin: wide()[0], xmax: wide()[1], ymin: wide()[2], ymax: wide()[3], equal: true, grid: false, axes: false, height: 300,
            draw(p) {
              const c = C(), L0 = lay;
              { const a = wide(), b = tight(p.W, p.H), k = ease(U.clamp(s / 0.86, 0, 1)); p.camera(...a.map((v, i) => U.lerp(v, b[i], k))); }
              const sqr = (x, y, w, o) => p.rect(x, y, w, w, o);
              // 两份原样搬：整块平移
              L0.sq.forEach(q => {
                const u = ease(U.clamp((s - q.d) / 0.3, 0, 1));
                const x = U.lerp(q.sx, q.ex, u), y = U.lerp(q.sy, q.ey, u);
                sqr(x, y, q.j, { fill: Theme.a('blue', q.k === 'A' ? .34 : .2), color: c.blue, width: 1.2, alpha: .9, glow: false });
                if (q.j > 1 && p.sx(1) > 5) p.px(g => {
                  g.globalAlpha = .28 * p.ga; g.strokeStyle = c.blue; g.lineWidth = 1; g.beginPath();
                  for (let t = 1; t < q.j; t++) { g.moveTo(p.X(x + t), p.Y(y)); g.lineTo(p.X(x + t), p.Y(y + q.j)); g.moveTo(p.X(x), p.Y(y + t)); g.lineTo(p.X(x + q.j), p.Y(y + t)); }
                  g.stroke();
                });
              });
              // 第三份：一格一格拆开、拉直
              const inset = p.sx(1) > 6 ? 0.06 : 0;
              p.px(g => {
                g.globalAlpha = p.ga; g.beginPath();
                L0.cells.forEach(q => {
                  const u = ease(U.clamp((s - q.d) / 0.26, 0, 1));
                  const x = U.lerp(q.sx, q.ex, u) + inset, y = U.lerp(q.sy, q.ey, u) + inset + Math.sin(Math.PI * u) * 0.6;
                  const X0 = p.X(x), Y0 = p.Y(y + 1 - 2 * inset), w = p.sx(1 - 2 * inset), h = p.sy(1 - 2 * inset);
                  g.rect(X0, Y0, w, h);
                });
                g.fillStyle = Theme.a('accent', .42); g.fill();
                if (p.sx(1) > 5) { g.strokeStyle = Theme.a('accent', .9); g.lineWidth = 1; g.stroke(); }
              });
              // 拼好以后：长方形的外框与尺寸
              const done = U.smooth((s - 0.94) / 0.06);
              if (done > 0) {
                p.rect(0, 0, L0.T, L0.Hh, { color: c.ink, width: 1.8, alpha: done, glow: false });
                p.measure(0, -0.9, L0.T, -0.9, '', { color: c.ink2, alpha: done });
                p.measure(L0.T + 0.9, 0, L0.T + 0.9, L0.Hh, '', { color: c.ink2, alpha: done });
                texIn(p, 'wd', '1+2+\\cdots+' + n + '=\\tfrac{' + n + '\\cdot' + (n + 1) + '}{2}=' + L0.T, L0.T / 2, -0.9, { dy: 12, ay: 0, size: 14, alpha: done });
                texIn(p, 'ht', '2\\cdot' + n + '+1=' + L0.Hh, L0.T + 0.9, L0.Hh / 2, { dx: 10, ax: 0, size: 14, alpha: done });
              }
              const lab = 1 - U.smooth(s / 0.06);
              if (lab > 0) {
                [['第一份', lay.oxA], ['第三份', 0], ['第二份', lay.oxB]].forEach(([t, ox], i) =>
                  p.label(t, ox + lay.T / 2, (lay.Hh - n) / 2, { dy: 16, align: 'center', size: 12, color: i === 1 ? c.accent : c.blue, alpha: lab }));
              }
            },
          });
          function frame() { p.request(); }
          const sn = W.slider({ label: '$n$', min: 1, max: 8, step: 1, value: n, color: 'gold', fmt: v => String(v), onInput: v => { n = v; ctx.state.n = v; layout(); frame(); upd(); } });
          const ss = W.slider({ label: '拼合', min: 0, max: 1, step: 0.001, value: 0, color: 'accent', fmt: v => Math.round(v * 100) + '%', onInput: v => { if (tw) { tw.stop(); tw = null; } s = v; frame(); upd(); } });
          const go = W.btn('拼起来', () => {
            if (tw) { tw.stop(); tw = null; }
            const from = s, to = s > 0.5 ? 0 : 1;
            tw = U.tween(to ? 3600 : 1800, e => { s = U.lerp(from, to, e); ss.value = s; frame(); upd(); }, () => { tw = null; }, U.sine);
          }, { small: true, kind: 'accent', icon: 'playbtn' });
          F.controls.append(go, sn, ss);
          const ro = W.readouts(fig);
          const rS = W.readout('平方和 $1^2+\\cdots+n^2$', { parent: ro, color: 'blue' });
          const rR = W.readout('长方形 $(2n+1)\\cdot\\frac{n(n+1)}2$', { parent: ro });
          const rQ = W.readout('长方形 ÷ 平方和', { parent: ro, color: 'accent' });
          function upd() {
            const S = n * (n + 1) * (2 * n + 1) / 6, R = (2 * n + 1) * tri(n);
            rS.set(String(S)); rR.set(String(R)); rQ.set(String(R / S));
            go.setLabel(s > 0.5 ? '拆开' : '拼起来', s > 0.5 ? 'undo' : 'playbtn');
            if (s >= 0.999) ctx.award('i1-sumsq');
            p.request();
          }
          frame(); upd();
        },
      },

      /* ================= 6 趣题：费马的不等宽细条 ================= */
      {
        id: 'fermat', kind: 'puzzle', title: '费马的不等宽细条',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '17 世纪 30 年代，费马、罗伯瓦尔、卡瓦列里等人都在求同一类面积：$y=x^k$ 在 $[0,1]$ 上的那一块。',
            '用等宽细条，就得先有 $1^k+2^k+\\cdots+n^k$ 的公式。$k=2$ 有平方和公式，$k$ 越大公式越难找；$k=\\tfrac12$ 时，$\\sqrt1+\\sqrt2+\\cdots+\\sqrt n$ 根本找不到这样整齐的公式。',
            '费马换了一种切法：**分点不等距**，而是按同一个比例一路缩小——$1,\\ r,\\ r^2,\\ r^3,\\ \\dots$（$0<r<1$），一直排到 $0$ 附近。',
            '第 $i$ 条从 $r^{i+1}$ 到 $r^i$：宽 $r^i(1-r)$，用右端点的高 $(r^i)^k$。面积是 $(1-r)\\,(r^{k+1})^i$——每一条都是前一条的 $r^{k+1}$ 倍，是个**等比数列**！',
          ]);
          keybox(text, {
            title: '费马的矩形和', tex: '\\text{总面积}=\\frac{1-r}{1-r^{k+1}}',
            note: '每条是前一条的 $q=r^{k+1}$ 倍。无穷多条，总和照样算得出：$(1-r)(1+q+q^2+\\cdots)=\\frac{1-r}{1-q}$——卷一第一章的几何级数。',
          });
          U.paras(text, ['让 $r$ 越来越接近 $1$：每一条都越来越窄，矩形和越来越贴近曲线下的面积。拖动右图横轴上的金点，或者滑块。']);
          W.quiz(text, {
            q: '$k=\\tfrac12$，也就是 $y=\\sqrt x$。让 $r\\to1$，费马的矩形和趋向哪个数？（可以先在右图里试试）',
            options: ['$\\tfrac12$', '$\\tfrac23$', '$\\tfrac34$', '$\\tfrac13$'],
            answer: 1, retry: true, cols: 2, hint: '把 $k$ 换成 $\\tfrac12$，再把 $r$ 拖到接近 $1$，看读数。',
            explain: '$\\tfrac23$。规律是 $\\frac1{k+1}$：$k=\\tfrac12$ 时，$\\frac1{3/2}=\\tfrac23$。',
            onResult: () => more(ctx, text, [
              ...mdEls([
                '为什么是 $\\frac1{k+1}$？$k$ 是正整数时，把分母拆开：$1-r^{k+1}=(1-r)(1+r+r^2+\\cdots+r^k)$，于是 $$\\frac{1-r}{1-r^{k+1}}=\\frac1{1+r+r^2+\\cdots+r^k}.$$',
                '$r\\to1$ 时，分母的 $k+1$ 项每一项都趋于 $1$，矩形和趋于 $\\frac1{k+1}$。$k=2$ 时正是 $\\tfrac13$，和平方和公式算出的一样。',
                '$k=\\tfrac12$ 时令 $r=s^2$：$\\dfrac{1-s^2}{1-s^3}=\\dfrac{1+s}{1+s+s^2}\\to\\dfrac23$。分数次幂也照样成立。',
              ]),
              W.callout(null, { kind: 'think', title: '分点不必等距', text: '只要最宽的那一条越来越窄，矩形和照样逼近面积。下一章给定积分下定义时，正是这样说的。' }),
            ]),
          });

          const KS = [{ label: '$k=1$', value: 1 }, { label: '$k=2$', value: 2 }, { label: '$k=3$', value: 3 }, { label: '$k=\\tfrac12$', value: 0.5 }];
          let r = ctx.state.r || 0.75, k = KS.some(o => o.value === ctx.state.k) ? ctx.state.k : 2;
          const f = x => Math.pow(x, k);
          const F = W.figure(fig, { title: '分点 $1,\\ r,\\ r^2,\\dots$ 按比例缩小', legend: [['blue', '$y=x^k$'], ['gold', '分点'], ['accent', '多出的部分']] });
          const p = new Plot(F.body, {
            xmin: -0.06, xmax: 1.1, ymin: -0.17, ymax: 1.12, height: 300, xstep: 0.25, ystep: 0.25, xfmt: () => '',
            draw(p) {
              const c = C(), g = p.ctx, yb = p.Y(0);
              const list = [];
              let x1 = 1;
              for (let i = 0; i < 4000; i++) { const x0 = x1 * r; list.push([x0, x1]); x1 = x0; if (p.sx(x1) < 0.6) break; }
              for (const odd of [0, 1]) {
                g.beginPath();
                list.forEach(([x0, x1], i) => { if (i % 2 === odd) g.rect(p.X(x0), p.Y(f(x1)), p.sx(x1 - x0), yb - p.Y(f(x1))); });
                g.globalAlpha = p.ga; g.fillStyle = Theme.a('blue', odd ? .14 : .26); g.fill();
              }
              g.beginPath();
              list.forEach(([x0, x1]) => {
                const m = Math.max(2, Math.ceil(p.sx(x1 - x0) / 3));
                for (let j = 0; j <= m; j++) { const x = x0 + (x1 - x0) * j / m; if (j) g.lineTo(p.X(x), p.Y(f(x))); else g.moveTo(p.X(x), p.Y(f(x))); }
                g.lineTo(p.X(x1), p.Y(f(x1))); g.lineTo(p.X(x0), p.Y(f(x1))); g.closePath();
              });
              g.fillStyle = Theme.a('accent', .5); g.fill();
              g.beginPath();
              list.forEach(([x0, x1]) => { if (p.sx(x1 - x0) > 2.2) g.rect(p.X(x0), p.Y(f(x1)), p.sx(x1 - x0), yb - p.Y(f(x1))); });
              g.strokeStyle = Theme.a('gold', .85); g.lineWidth = 1; g.stroke();
              g.globalAlpha = 1;
              p.fn(f, { from: 0, to: 1, color: c.blue, width: 2.4 });
              // 分点标注
              const names = ['1', 'r', 'r^2', 'r^3'];
              let x = 1;
              for (let i = 0; i < 4; i++) {
                const gap = i ? p.sx(x / r - x) : 99;
                if (i && gap < 22) break;
                texIn(p, 'n' + i, '\\cx{' + names[i] + '}', x, 0, { dy: 14, ay: 0, size: 14 });
                x *= r;
              }
            },
          });
          p.handle({ get: () => [r, 0], set: x => { r = U.clamp(Math.round(x * 1000) / 1000, 0.5, 0.99); sl.value = r; upd(); }, onEnd: () => { ctx.state.r = r; ctx.save(); }, color: 'gold' });
          const sl = W.slider({ label: '$r$', min: 0.5, max: 0.99, step: 0.001, value: r, color: 'gold', fmt: v => fx(v, 3), onInput: v => { r = v; ctx.state.r = v; upd(); } });
          const seg = W.seg(KS, { value: k, onChange: v => { k = v; ctx.state.k = v; upd(); } });
          F.controls.append(seg, sl);
          F.setCaption('每条用右端点的高，矩形整个盖住曲线；朱色是多出来的部分。$r$ 越接近 $1$，细条越窄，朱色越少。');
          const ro = W.readouts(fig);
          const rq = W.readout('公比 $r^{k+1}$', { parent: ro, color: 'gold' });
          const rs = W.readout('矩形总面积', { parent: ro, color: 'blue' });
          const rl = W.readout('极限 $\\frac1{k+1}$', { parent: ro });
          const rd = W.readout('差', { parent: ro, color: 'accent' });
          function upd() {
            const q = Math.pow(r, k + 1), S = (1 - r) / (1 - q), lim = 1 / (k + 1);
            rq.set(fx(q, 4)); rs.set(fx(S, 6)); rl.set(fx(lim, 6)); rd.set(sgn(S - lim, 6));
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用：电表怎样计费 ================= */
      {
        id: 'meter', kind: 'world', tag: '能源', title: '电表怎样计费',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '电费单上的"度"，就是**千瓦时**：1 千瓦的电器开 1 小时，用掉 1 度电。可家里的用电功率时时在变：深夜只有冰箱、路由器在转，做饭时电水壶、电饭锅一起开。',
            '一天用了多少度？和计程绳一样：功率 × 时间，一小段一小段加起来。**用电量，就是功率曲线下的面积。**',
            '很多智能电表每 15 分钟记录一次用电数据。假如每隔一段时间只读一次功率，并把它当成这一整段的功率，会差多少？换换右图的间隔试试（曲线是一户人家一天的示意数据）。',
            '整点那一刻的功率，未必代表这一整小时：烧水壶、微波炉这类只开几分钟的大功率电器，可能被放大成一整段，也可能整个漏掉。间隔缩到 15 分钟、1 分钟，估计就稳了。',
            '其实电表内部切得比这细得多：电子式电表每秒对电压、电流采样几千次甚至更多，把"功率 × 极短的时间"一直累加下去——它每时每刻都在算一个矩形和。',
          ]);
          W.callout(text, { kind: 'world', title: '峰谷分时电价', text: '不少地方实行峰谷分时电价：白天和傍晚的"峰时"贵，深夜的"谷时"便宜。电费 = 峰时那块面积 × 峰时单价 + 谷时那块面积 × 谷时单价。右图的单价只是示意。' });

          const g = (t, m, s) => Math.exp(-(t - m) * (t - m) / (2 * s * s));
          const P = t => 0.3 + 0.9 * g(t, 7.4, 0.45) + 0.3 * g(t, 12.3, 0.7) + 1.4 * g(t, 19.9, 1) + 1.6 * g(t, 7.05, 0.045) + 1 * g(t, 12.1, 0.05);
          const PEAK = [8, 22], PRICE = { peak: 0.6, valley: 0.3 };
          const E_TRUE = V2.simpson(P, 0, 24, 48000);
          const STEPS = [{ label: '1 小时', value: 1 }, { label: '15 分钟', value: 0.25 }, { label: '1 分钟', value: 1 / 60 }];
          let dt = STEPS.some(s => s.value === ctx.state.dt) ? ctx.state.dt : 1, tc = 19.5;
          const hhmm = t => { const m = Math.round(t * 60), h = Math.floor(m / 60) % 24; return h + ':' + String(m % 60).padStart(2, '0'); };
          const parts = () => {   // [谷 0–8, 峰 8–22, 谷 22–24] 三段的估算电量
            const seg = (a, b) => rsum(P, a, b, Math.round((b - a) / dt), 'left');
            return { v1: seg(0, PEAK[0]), pk: seg(PEAK[0], PEAK[1]), v2: seg(PEAK[1], 24) };
          };
          const cum = t => {      // 零点到 t 的估算电量（电表读数）：整段的矩形，加上当前这一段已经走过的部分
            const i = Math.min(Math.floor(t / dt + 1e-9), Math.round(24 / dt));
            let s = 0;
            for (let j = 0; j < i; j++) s += P(j * dt) * dt;
            return s + P(i * dt) * Math.max(0, t - i * dt);
          };
          const F = W.figure(fig, { title: '一户人家一天的用电功率（示意）', legend: [['blue', '功率 $P(t)$'], ['gold', '读数间隔'], ['violet', '累计电量']] });
          const p = new Plot(F.body, {
            xmin: -0.9, xmax: 24.9, ymin: -0.32, ymax: 3.2, height: 290, xstep: 3, ystep: 0.5, xlabel: '', ylabel: '',
            draw(p) {
              const c = C(), n = k => Math.round(k / dt);
              strips(p, P, 0, PEAK[0], n(PEAK[0]), { mode: 'left', fillAlpha: .1 });
              strips(p, P, PEAK[0], PEAK[1], n(PEAK[1] - PEAK[0]), { mode: 'left', fillAlpha: .3 });
              strips(p, P, PEAK[1], 24, n(24 - PEAK[1]), { mode: 'left', fillAlpha: .1 });
              p.fn(P, { from: 0, to: 24, color: c.blue, width: 2, res: 1 });
              [PEAK[0], PEAK[1]].forEach(x => p.seg(x, 0, x, 2.95, { color: Theme.a('gold', .7), width: 1, dash: [4, 4] }));
              p.label('谷 · ' + PRICE.valley + ' 元/度', 4, 2.95, { align: 'center', size: 11.5, color: c.muted });
              p.label('峰 · ' + PRICE.peak + ' 元/度', 15, 2.95, { align: 'center', size: 11.5, color: c.ink2 });
              p.label('谷', 23, 2.95, { align: 'center', size: 11.5, color: c.muted });
              // 竖线：此刻
              p.seg(tc, 0, tc, 2.7, { color: c.accent, width: 1.4, alpha: .85 });
              p.dot(tc, P(tc), { color: c.accent, r: 4 });
              const right = tc < 17;
              p.label(hhmm(tc) + '  ' + fx(P(tc), 2) + ' 千瓦', tc, 2.55, { dx: right ? 8 : -8, align: right ? 'left' : 'right', size: 12, color: c.accent, bg: true });
              p.label('累计 ' + fx(cum(tc), 2) + ' 度', tc, 2.2, { dx: right ? 8 : -8, align: right ? 'left' : 'right', size: 12, color: c.violet, bg: true });
              p.labelPx('千瓦', p.X(0) + 10, 14, { size: 11, color: c.muted });
              p.labelPx('时', p.W - 8, p.Y(0) + 20, { size: 11, color: c.muted, align: 'right' });
            },
          });
          p.handle({ get: () => [tc, 0], set: x => { tc = U.clamp(x, 0, 24); p.request(); }, color: 'gold' });
          const seg = W.seg(STEPS, { value: dt, onChange: v => { dt = v; ctx.state.dt = v; ctx.save(); upd(); } });
          F.controls.append(el('span', { class: 'small muted', text: '读一次功率的间隔' }), seg);
          F.setCaption('深色的一段是峰时（8:00—22:00）。拖动横轴上的金点：紫色读数是从零点到此刻累计的电量，就是电表上的读数。');
          const ro = W.readouts(fig);
          const rE = W.readout('估算用电量', { parent: ro });
          const rT = W.readout('真实用电量', { parent: ro, color: 'blue' });
          const rD = W.readout('误差', { parent: ro, color: 'accent' });
          const rC = W.readout('电费（示意）', { parent: ro, color: 'gold' });
          function upd() {
            const q = parts(), est = q.v1 + q.pk + q.v2;
            rE.set(fx(est, 2) + ' 度'); rT.set(fx(E_TRUE, 2) + ' 度'); rD.set(sgn(est - E_TRUE, 2) + ' 度');
            rC.set(fx(q.pk * PRICE.peak + (q.v1 + q.v2) * PRICE.valley, 2) + ' 元');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 挑战：估面积 ================= */
      {
        id: 'estimate', kind: 'challenge', title: '估面积', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '四道小题，检验这一章的直觉。每题以**第一次**作答为准：4 题全对 ✦✦✦，对 3 题 ✦✦，其余 ✦。',
          ]);
          const box = el('div');
          text.appendChild(box);

          const sq = x => x * x, up = x => 0.35 + 0.3 * x + 0.09 * x * x;
          const J3 = V2.bellArea(0, 2);
          const s3 = m => rsum(V2.bell, 0, 2, 4, m);
          const e10 = 1 / 3 - rsum(sq, 0, 1, 10, 'left'), e100 = 1 / 3 - rsum(sq, 0, 1, 100, 'left'), m10 = rsum(sq, 0, 1, 10, 'mid') - 1 / 3;
          const Q = [
            {
              f: up, a: 0, b: 3, n: 6, mode: 'left', exact: 3.21, view: [-0.2, 3.25, -0.28, 2.3], tex: 'y=0.35+0.3x+0.09x^2',
              kind: 'quiz', q: '右图的函数一路上升。用**左端点**做矩形，矩形和比真正的面积大还是小？',
              options: ['偏小：低估了', '偏大：高估了', '正好相等', '说不准，要看 $n$'], answer: 0,
              explain: '函数上升时，每条的左端点是这一条里最低的地方，矩形全在曲线下面（朱色是缺少的小块），所以左矩形和总是**低估**；右矩形和总是高估。',
            },
            {
              f: sq, a: 0, b: 2, n: 2, mode: 'mid', exact: 8 / 3, view: [-0.15, 2.25, -0.35, 4.4], tex: 'y=x^2',
              kind: 'num', q: '把 $[0,2]$ 切成 **2** 条，用**中点**矩形估计 $y=x^2$ 下的面积。矩形和是多少？', answer: 2.5,
              explain: '两条的中点是 $0.5$ 和 $1.5$，高 $0.25$ 和 $2.25$，宽都是 $1$：和是 $2.5$。真值是 $\\tfrac83\\approx2.667$——把 $[0,1]$ 上的图横向拉长 2 倍、纵向拉高 4 倍，面积变成 $8\\times\\tfrac13$。',
            },
            {
              f: V2.bell, a: 0, b: 2, n: 4, mode: 'mid', exact: J3, view: [-0.15, 2.25, -0.15, 1.18], tex: 'y=\\e^{-x^2}', hide: true,
              kind: 'quiz', q: '$y=\\e^{-x^2}$ 在 $[0,2]$ 上切成 4 条。左端点、右端点、中点三种矩形和，**哪一种误差最小**？',
              options: ['左端点', '右端点', '中点', '三种一样'], answer: 2,
              explain: '左端点和 $' + fx(s3('left'), 4) + '$、右端点和 $' + fx(s3('right'), 4) + '$、中点和 $' + fx(s3('mid'), 4) + '$，真值约 $' + fx(J3, 4) + '$：中点只差 $' + fx(s3('mid') - J3, 4) + '$！每条上多出的一角和缺少的一角几乎抵消。',
            },
            {
              f: sq, a: 0, b: 1, n: 10, mode: 'left', exact: 1 / 3, view: [-0.07, 1.08, -0.1, 1.14], tex: 'y=x^2', n2: 100,
              kind: 'quiz', q: '$y=x^2$ 在 $[0,1]$ 上，左矩形和在 $n=10$ 时误差约 $' + fx(e10, 3) + '$。$n=100$ 时，误差大约是多少？',
              options: ['约 $' + fx(e10 / 10, 4) + '$', '约 $' + fx(e10 / 100, 5) + '$', '约 $' + fx(e10 / 2, 3) + '$', '还是约 $' + fx(e10, 3) + '$'], answer: 0,
              explain: '左端点的误差约 $\\propto\\frac1n$：$n$ 变成 10 倍，误差约变成 $\\frac1{10}$，实际是 $' + fx(e100, 5) + '$。换成中点，$n=10$ 时误差就只有 $' + fx(m10, 5) + '$。',
            },
          ];
          let qi = 0, answered = false, first = 0, grow = 1, tw = null;
          const cur = () => Q[qi];
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -0.2, xmax: 3.25, ymin: -0.28, ymax: 2.3, height: 300,
            draw(p) {
              const c = C(), o = cur();
              const n = o.n2 && answered ? Math.round(U.lerp(o.n, o.n2, grow)) : o.n;
              const show = answered || (o.kind === 'quiz' && !o.hide);
              if (show) strips(p, o.f, o.a, o.b, n, { mode: o.mode, err: answered });
              else {
                for (let i = 0; i <= n; i++) { const x = o.a + (o.b - o.a) * i / n; p.seg(x, 0, x, o.f(x), { color: c.gold, width: 1.2, dash: [4, 4] }); }
                const dx = (o.b - o.a) / n;
                if (o.kind === 'num') for (let i = 0; i < n; i++) { const x = o.a + (i + 0.5) * dx; p.dot(x, 0, { color: c.gold, r: 3.5 }); p.label('中点 ' + U.fmt(x, 2), x, 0, { dy: 16, align: 'center', size: 11.5, color: c.gold }); }
              }
              p.fn(o.f, { from: o.a, to: o.b, color: c.blue, width: 2.4 });
            },
          });
          const ro = W.readouts(fig);
          const rS = W.readout('矩形和', { parent: ro });
          const rT = W.readout('真值', { parent: ro, color: 'blue' });
          const rE = W.readout('误差', { parent: ro, color: 'accent' });
          const prog = el('div', { class: 'btn-row', style: { gap: '6px' } });
          F.controls.appendChild(prog);
          const status = [0, 0, 0, 0];      // 0 未答 1 第一次答对 2 后来答对 3 答错
          function paintProg() {
            prog.innerHTML = '';
            Q.forEach((_, i) => { const st = status[i]; prog.appendChild(W.tag('第 ' + (i + 1) + ' 题' + (st === 1 ? ' ✓' : st === 2 ? ' ·' : st === 3 ? ' ✗' : ''), st === 1 ? 'green' : st === 3 ? 'accent' : st === 2 ? 'gold' : (i === qi ? 'blue' : ''))); });
          }
          function readouts() {
            const o = cur(), n = o.n2 && answered ? o.n2 : o.n;
            if (!answered) { rS.set('?'); rT.set('?'); rE.set('?'); return; }
            const s = rsum(o.f, o.a, o.b, n, o.mode);
            rS.set(fx(s, 4)); rT.set(fx(o.exact, 4)); rE.set(sgn(s - o.exact, 4));
          }
          function load() {
            const o = cur();
            answered = false; grow = 1;
            if (tw) { tw.stop(); tw = null; }
            box.innerHTML = '';
            head.innerHTML = '第 ' + (qi + 1) + ' / ' + Q.length + ' 题　' + U.tex('\\cf{' + o.tex + '}');
            p.setView(...o.view);
            const after = el('div', { class: 'btn-row' });
            const next = W.btn(qi < Q.length - 1 ? '下一题' : '结算', () => { if (qi < Q.length - 1) { qi++; load(); } else finish(); }, { kind: 'primary', small: true, icon: 'right' });
            next.style.display = 'none';
            after.appendChild(next);
            const done = st => {
              status[qi] = st; if (st === 1) first++;
              answered = true; next.style.display = '';
              if (o.n2) tw = U.tween(1500, e => { grow = e; p.request(); readouts(); }, () => { tw = null; });
              paintProg(); readouts(); p.request();
            };
            if (o.kind === 'quiz') {
              W.quiz(box, { q: o.q, options: o.options, answer: o.answer, cols: 2, explain: o.explain, onResult: ok => done(ok ? 1 : 3) });
            } else {
              box.appendChild(el('p', { html: U.md(o.q) }));
              const fb = el('div');
              let solved = false;
              const ni = W.numInput(box, {
                label: '矩形和 =', answer: o.answer, tol: 0.005,
                onResult: (ok, v, tries) => {
                  if (solved) return;
                  if (ok) { solved = true; fb.className = 'quiz-fb ok'; fb.innerHTML = '<b>正确</b>' + U.md(o.explain); done(tries === 1 ? 1 : 2); }
                  else if (tries >= 2) {
                    solved = true;
                    ni.querySelector('input').disabled = true; ni.querySelectorAll('button').forEach(b => { b.disabled = true; });
                    fb.className = 'quiz-fb no'; fb.innerHTML = '<b>答案是 ' + o.answer + '</b>' + U.md(o.explain); done(3);
                  } else { fb.className = 'quiz-fb no'; fb.innerHTML = '<b>再想想</b>' + U.md('中点矩形的高是 $f(0.5)$ 和 $f(1.5)$，宽都是 $1$。'); }
                },
              });
              box.appendChild(fb);
            }
            box.appendChild(after);
            paintProg(); readouts(); p.request();
          }
          function finish() {
            const stars = first >= 4 ? 3 : first >= 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            box.querySelectorAll('.btn.primary').forEach(b => { b.style.display = 'none'; });
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '四题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + first + '** 题。' + (first === 4 ? '高估还是低估、哪种取法更准、误差缩得多快——这一章的直觉，你都有了。' : '记住两条：上升的函数，左矩形低估、右矩形高估；中点几乎抵消，误差约按 $\\frac1{n^2}$ 缩小。')) }));
            r.appendChild(W.btn('再做一遍', () => { r.remove(); qi = 0; first = 0; status.fill(0); load(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
            more(ctx, box, [r]);
          }
          load();
        },
      },

      /* ================= 9 收获：里程碑 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：一条一条加起来',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '弯弯的边围出的面积，有了一个普遍的办法：**切成细条，一条一条加起来**。阿基米德的三角形只对抛物线管用；矩形和对任何曲线都管用——计程绳上的航程、电表里的电量、$x^2$ 下的 $\\tfrac13$，都是这样算的。',
              '回到终极问题。抛 100 枚硬币，把"正面朝上 $k$ 次"的概率画成柱子：每根宽 $1$，面积就是概率。$40$ 到 $60$ 之间的 21 根柱子加起来，本身就是一个**矩形和**。',
              '拖一拖下面的朱色柱子：柱子的高度，和那条钟形曲线的高度几乎分毫不差。所以这 21 根柱子，近似于钟形曲线下的一块面积——这一卷剩下的路，就是把这块面积算出来。',
            ],
            extra(text) {
              const N = 100, mu = 50, sd = 5;
              const bell = x => Math.exp(-(x - mu) * (x - mu) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
              const pmf = []; for (let k = 0; k <= N; k++) pmf.push(V2.binomPMF(N, k));
              let k = 50;
              const F = W.figure(text, { title: '抛 100 枚硬币：正面朝上的次数', legend: [['blue', '钟形曲线'], ['gold', '宽为 1 的柱子']] });
              const p = new Plot(F.body, {
                xmin: 27, xmax: 73, ymin: -0.014, ymax: 0.098, height: w => (w < 480 ? 130 : 170), xstep: 10, ystep: 0.02, xlabel: '', ylabel: '',
                draw(p) {
                  const c = C();
                  for (let j = 30; j <= 70; j++) {
                    const inside = j >= 40 && j <= 60, sel = j === k;
                    p.rect(j - 0.5, 0, 1, pmf[j], { fill: sel ? Theme.a('accent', .55) : Theme.a('blue', inside ? .34 : .1), color: sel ? c.accent : c.gold, width: .8, alpha: sel ? 1 : inside ? .8 : .45, glow: false });
                  }
                  p.fn(bell, { from: 27, to: 73, color: c.blue, width: 2.2 });
                  p.label('40 到 60：21 根柱子', 50, 0.088, { align: 'center', size: 11.5, color: c.ink2 });
                },
              });
              p.handle({ get: () => [k, pmf[k]], set: x => { k = U.clamp(Math.round(x), 30, 70); upd(); }, color: 'accent' });
              const ro = W.readouts(null);
              const rk = W.readout('正面 $k$ 次', { parent: ro });
              const rb = W.readout('柱子的高 $P(X=k)$', { parent: ro, color: 'accent' });
              const rc = W.readout('钟形曲线的高', { parent: ro, color: 'blue' });
              F.controls.appendChild(ro);
              function upd() { rk.set(String(k)); rb.set(fx(pmf[k], 5)); rc.set(fx(bell(k), 5)); p.request(); }
              upd();
            },
            notes: [
              '面积 ≈ 许多细矩形之和：$\\sum_{i=1}^n f(x_i)\\,\\Delta x$（**黎曼和**）。切得越细，越准。',
              '取样点可以取**左端点、右端点、中点**，也可以用**梯形**。上升的函数，左矩形和低估、右矩形和高估。',
              '误差：左、右端点约 $\\propto\\frac1n$；中点、梯形约 $\\propto\\frac1{n^2}$——每条上多出的和缺少的几乎抵消。',
              '$x^2$ 在 $[0,1]$ 上的面积恰好是 $\\tfrac13$：平方和公式 $\\frac{n(n+1)(2n+1)}6$ 把左右两种和夹到了一起。',
              '阿基米德用三角形填满抛物线弓形：$S=\\tfrac43T$。费马用不等宽的细条，得到 $x^k$ 下的面积 $\\frac1{k+1}$。',
              '**路程 = 速度曲线下的面积**，用电量 = 功率曲线下的面积。',
            ],
            next: '切到无穷细，矩形和逼近的那个数，就是**定积分**。下一章，莱布尼茨给它画了一个拉长的 S：$\\int$。',
          });
        },
      },
    ],
  });
})();
