/* =========================================================
   第一章 · 无穷多步 —— 极限
   幕：
   1 阿基米德的多边形（叙事）
   2 一段一段地追（探索，关卡：至少 6 步）
   3 苍蝇与两列火车（趣题）
   4 无穷多个数相加（讲解）          → 卡：无穷的和
   5 不用文字的证明（证明）          → 卡：几何级数
   6 0.999… 等于 1 吗？（趣题）
   7 有洞的函数（讲解）              → 卡：极限
   8 窗口与带子（挑战，3 星）
   9 ε–δ：把窗口游戏写成一句话（高观点） → 卡：ε–δ 定义
   10 左边、右边（讲解）
   11 一个重要的极限（讲解）         → 卡：重要极限
   12 复利与 e（应用 · 经济学）      —— 先讲 e 从哪里来
   13 数值侦探（挑战，3 星）         → 卡：e 的极限
   14 雪花曲线：无穷长的边，有限的面积（高观点）
   15 里程碑：确定的终点（收获）
   ＋ 长镜头「一半，再一半」插在第 4 幕之后（js/films/f1-limit.js）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  /** 圆角矩形路径（屏幕像素） */
  function rrect(g, x, y, w, h, r) {
    g.beginPath();
    if (g.roundRect) { g.roundRect(x, y, w, h, r); return; }
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = n => String(n).split('').map(ch => SUP[ch] || ch).join('');
  /** 科学计数法：2.5×10⁻⁴（不太大也不太小的数照常写） */
  function sci(x, d = 2) {
    if (!isFinite(x)) return U.fmt(x);
    if (x === 0) return '0';
    let k = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
    if (k >= -3 && k <= 5) return U.sig(x, d);
    let m = U.sig(x / Math.pow(10, k), d);
    if (Math.abs(parseFloat(m.replace('−', '-'))) >= 10) { k++; m = U.sig(x / Math.pow(10, k), d); }
    return m + '×10' + sup(k);
  }
  const fmtInt = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  Book.card({ id: 'geo-sum', chapter: 'limit', name: '无穷的和', formula: '1+\\tfrac12+\\tfrac14+\\tfrac18+\\cdots=2', desc: '无穷多个数相加，结果可以是有限的。' });
  Book.card({ id: 'lim-x-geo', chapter: 'limit', name: '几何级数', formula: '1+r+r^2+\\cdots=\\dfrac{1}{1-r}', desc: '公比 $|r|<1$ 时成立：错位相减，一眼看穿。' });
  Book.card({ id: 'lim-def', chapter: 'limit', name: '极限', formula: '\\lim_{x\\to a} f(x)=L', desc: '当 $x$ 无限靠近 $a$（但不等于 $a$）时，$f(x)$ 无限靠近 $L$。' });
  Book.card({ id: 'lim-x-eps', chapter: 'limit', name: 'ε–δ 定义', formula: '0<|x-a|<\\delta\\Rightarrow|f(x)-L|<\\varepsilon', desc: '对**任意** $\\varepsilon>0$，都**存在**这样的 $\\delta>0$：带子多窄都行，窗口总开得出来。' });
  Book.card({ id: 'sinx-x', chapter: 'limit', name: '重要极限', formula: '\\lim_{x\\to 0}\\frac{\\sin x}{x}=1', desc: '很小的角，弧长与正弦几乎相等。' });
  Book.card({ id: 'e-limit', chapter: 'limit', name: '神秘常数 e', formula: '\\lim_{x\\to 0}(1+x)^{1/x}=\\e', desc: '$\\e\\approx 2.71828$，它会在第五章再次登场。' });

  Book.chapter({
    id: 'limit',
    title: '无穷多步',
    subtitle: '极限：用无穷的过程得到确定的数',
    question: '阿基米德只有直尺、圆规和算术，却把 π 夹在了 $3.1408$ 与 $3.1429$ 之间。**一个永远做不完的过程，怎样给出一个确定的数？**',
    blurb: '计算器只能算有限步，可 π、√2、sin 37° 都要无穷多步才"算得完"。无穷的过程，怎样给出一个确定的数？',
    outro: '无穷多步可以有一个确定的终点；"无限逼近"可以被精确地谈论、精确地检验。终极问题的第一块拼图——**极限**——到手了。',
    scenes: [
      /* ================= 1 叙事 ================= */
      {
        id: 'race', kind: 'story', title: '阿基米德的多边形',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '公元前 3 世纪，阿基米德想知道：圆的周长是直径的几倍？——也就是今天说的 $\\pi$。',
            '他手里只有直尺、圆规和算术。可圆是弯的，直尺量不了弯的东西。',
            '他的办法：在圆里画一个正六边形，圆外再画一个。圆的周长，一定夹在两个六边形的周长之间。',
            '然后把边数加倍：12、24、48、96……每加倍一次，就夹得更紧。算到 96 边形，他得到 $3\\tfrac{10}{71}<\\pi<3\\tfrac17$，也就是 $3.1408<\\pi<3.1429$。',
            '每一次加倍，他只用到加减乘除和开平方——右边的读数正是照他的办法一步步算出来的，没有偷用 $\\pi$。',
            '留意他做的事：一个**永远做不完的过程**——边数可以一直加倍下去——却越来越逼近一个确定的数。计算器算 $\\sin 37^\\circ$，面对的是同一个问题。',
            '这一章就来弄清楚："无限逼近"到底是什么意思，它的终点又在哪里。',
          ]);

          // 阿基米德的递推：b = n·sin(π/n)（内接半周长），a = n·tan(π/n)（外切半周长）
          // a₂ₙ = 2aₙbₙ/(aₙ+bₙ)，b₂ₙ = √(a₂ₙ·bₙ)；从六边形 b=3、a=2√3 出发
          const BOUNDS = [[6, 3, 2 * Math.sqrt(3)]];
          while (BOUNDS.length < 12) {
            const [m, b, a] = BOUNDS[BOUNDS.length - 1];
            const a2 = 2 * a * b / (a + b), b2 = Math.sqrt(a2 * b);
            BOUNDS.push([2 * m, b2, a2]);
          }
          let level = 0, zoom = false, fade = 1;
          const F = W.figure(fig, { title: '把圆夹在两个多边形之间', legend: [['blue', '内接'], ['accent', '外切'], ['ink', '圆']] });
          const p = new Plot(F.body, {
            xmin: -1.35, xmax: 1.35, ymin: -1.2, ymax: 1.2, equal: true, grid: false, axes: false, height: 320,
            draw(p) {
              const c = Theme.c;
              const n = BOUNDS[level][0];
              const poly = (r, off) => U.range(n + 1).map(k => { const t = Math.PI / 2 + off + 2 * Math.PI * k / n; return [r * Math.cos(t), r * Math.sin(t)]; });
              p.circle(0, 0, 1, { color: c.ink2, width: 1.4, alpha: .85, glow: false });
              p.group(fade, () => {
                p.path(poly(1 / Math.cos(Math.PI / n), Math.PI / n), { color: c.accent, width: 1.8, fill: Theme.a('accent', .06) });
                p.path(poly(1, 0), { color: c.blue, width: 1.8, fill: Theme.a('blue', .08) });
              });
              if (!zoom) {
                p.seg(0, 0, 0, 1, { color: c.axis, width: 1, dash: [3, 4], glow: false });
                p.label('半径 1', 0, 0.5, { dx: 8, size: 12, color: c.muted });
              }
            },
          });
          const more = W.btn('边数加倍', () => { if (level < BOUNDS.length - 1) { level++; pulse(); refresh(); } else ctx.toast('已经是 ' + BOUNDS[level][0] + ' 边形了'); }, { small: true, kind: 'accent', icon: 'step' });
          const back = W.btn('回到六边形', () => { level = 0; pulse(); refresh(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          const zseg = W.seg([{ label: '全图', value: false }, { label: '放大圆周的一段', value: true }], {
            value: false, onChange: v => { zoom = v; if (v) p.setView(-0.16, 0.16, 0.9, 1.07); else p.setView(-1.35, 1.35, -1.2, 1.2); },
          });
          F.controls.append(more, back, zseg);
          function pulse() { U.tween(500, e => { fade = 0.25 + 0.75 * e; p.request(); }); }
          const ro = W.readouts(fig);
          const rn = W.readout('边数', { parent: ro });
          const rl = W.readout('下界（内接）', { parent: ro, color: 'blue' });
          const ru = W.readout('上界（外切）', { parent: ro, color: 'accent' });
          const rg = W.readout('夹住 π 的宽度', { parent: ro, color: 'gold' });
          function refresh() {
            const [n, b, a] = BOUNDS[level];
            rn.set(String(n));
            rl.set(b.toFixed(7));
            ru.set(a.toFixed(7));
            rg.set(U.sig(a - b, 3));
            p.request();
          }
          refresh();
        },
      },

      /* ================= 2 探索：追赶 ================= */
      {
        id: 'chase', kind: 'play', title: '一段一段地追', gate: true,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '阿基米德的多边形要一直加倍下去，计算器的位数也可以一直往后算。**一个要走无穷多步的过程，会不会永远没有结果？**先拿一件最平常的事试试：追车。',
          });
          U.paras(text, [
            '一辆巡逻车以每秒 **10 米**的速度，追赶前方 **10 米**处、每秒骑 **5 米**的电动车。',
            '换一种算法来看这次追赶：每一"段"，巡逻车开到电动车**刚才**所在的位置——可那时电动车又往前走了一点。这样的段有无穷多。按"**下一步**"，看看每一段花了多少时间。画面会自动放大，好让你看清越来越小的差距。',
          ]);
          const note = el('div');
          text.appendChild(note);

          const VA = 10, VT = 5, HEAD = 10;
          let mode = 'zeno';
          let k = 0;          // 已完成步数
          let A = 0, Tt = HEAD, time = 0;
          let marks = [];      // 每一段结束时巡逻车到达的位置
          let view = [-1.5, 23.5];
          let busy = false;
          let realT = 0;

          const F = W.figure(fig, { title: '路上的追赶', legend: [['blue', '巡逻车'], ['gold', '电动车']] });
          const p = new Plot(F.body, {
            xmin: view[0], xmax: view[1], ymin: -1, ymax: 1.25, grid: false, axes: false, height: 210,
            draw(p) {
              const c = C();
              const w = p.v.xmax - p.v.xmin;
              // 路面与刻度
              p.seg(p.v.xmin, 0, p.v.xmax, 0, { color: c.axis, width: 1.4 });
              const st = U.niceStep(w / 7);
              for (let i = Math.ceil(p.v.xmin / st); i * st <= p.v.xmax; i++) {
                const x = i * st;
                p.seg(x, 0, x, -.12, { color: c.axis, width: 1 });
                p.label(U.fmt(x, 8), x, -.35, { align: 'center', size: 11, color: c.muted, num: true });
              }
              p.labelPx('视野宽度 ≈ ' + U.sig(w, 3) + ' 米', p.W - 10, 14, { align: 'right', size: 12, color: c.muted });
              // 每一步的落脚点
              if (mode === 'zeno') marks.forEach((m, i) => {
                p.seg(m, 0, m, .32, { color: Theme.a('accent', .55), width: 1.2 });
                if (p.sx(i ? marks[i] - marks[i - 1] : 99) > 22) p.label(String(i + 1), m, .45, { align: 'center', size: 10.5, color: c.accent, num: true });
              });
              const a = mode === 'zeno' ? A : VA * realT, tt = mode === 'zeno' ? Tt : HEAD + VT * realT;
              // 两人
              p.dot(tt, 0, { color: c.gold, r: 7 });
              p.label('电动车', tt, .72, { align: 'center', size: 12.5, color: c.gold });
              p.dot(a, 0, { color: c.blue, r: 7 });
              p.label('巡逻车', a, -.72, { align: 'center', size: 12.5, color: c.blue });
              if (mode === 'zeno' && p.sx(tt - a) > 30) p.measure(a, .3, tt, .3, '差 ' + U.sig(tt - a, 4) + ' 米', { color: c.ink2, label: { math: false, size: 12 } });
            },
          });

          const modeSeg = W.seg([{ label: '一段一段地算', value: 'zeno' }, { label: '真实的时间', value: 'real' }], {
            value: 'zeno', onChange: v => { mode = v; setMode(); },
          });
          const stepBtn = W.btn('下一步', () => step(), { kind: 'primary', small: true, icon: 'step' });
          const resetBtn = W.btn('重来', () => reset(), { kind: 'quiet', small: true, icon: 'refresh' });
          let realAnim = null;
          const playReal = W.playBtn(on => {
            if (on) {
              if (realT >= 3) realT = 0;
              realAnim = p.animate(dt => { realT = Math.min(3, realT + dt); clock.set(U.fmt(realT, 2, { fixed: true }) + ' s'); if (realT >= 3) { playReal.playing = false; return false; } });
            } else if (realAnim) realAnim.stop();
          }, { small: true, label: '开始比赛' });
          F.controls.append(modeSeg, stepBtn, resetBtn, playReal);

          const ro = W.readouts(fig);
          const rk = W.readout('已走步数', { parent: ro, value: '0' });
          const clock = W.readout('累计用时', { parent: ro, color: 'accent', value: '0 s' });
          const rgap = W.readout('两者差距', { parent: ro, value: '10 m' });
          const tbl = W.table(fig, ['步', '这一步用时 (s)', '累计用时 (s)', '差距 (m)']);
          const rows = [];

          function setMode() {
            const z = mode === 'zeno';
            stepBtn.style.display = z ? '' : 'none';
            resetBtn.style.display = z ? '' : 'none';
            playReal.style.display = z ? 'none' : '';
            tbl.el.style.display = z ? '' : 'none';
            rk.style.display = z ? '' : 'none'; rgap.style.display = z ? '' : 'none';
            if (realAnim) { realAnim.stop(); playReal.playing = false; }
            if (z) { animView(zoomFor(k)); clock.set(U.fmt(time, 6) + ' s'); }
            else { realT = 0; clock.set('0.00 s'); animView([-2, 38]); }
            p.request();
          }
          function zoomFor(n) {
            if (n <= 1) return [-1.5, 23.5];
            const g = HEAD / Math.pow(2, n);
            const cx = 20 - 1.5 * g;
            return [cx - 2.4 * g, cx + 2.4 * g];
          }
          let viewAnim = null;
          function animView(to) {
            const from = [p.v.xmin, p.v.xmax];
            if (viewAnim) viewAnim.stop();
            // 在对数尺度上补间宽度，放大过程更平顺
            const w0 = from[1] - from[0], w1 = to[1] - to[0];
            const c0 = (from[0] + from[1]) / 2, c1 = (to[0] + to[1]) / 2;
            viewAnim = U.tween(650, e => {
              const w = w0 * Math.pow(w1 / w0, e), cx = c0 + (c1 - c0) * e;
              p.setView(cx - w / 2, cx + w / 2, -1, 1.25);
            });
          }
          function step() {
            if (busy) return;
            if (k >= 40) { ctx.toast('差距已经小于原子的尺度了……'); return; }
            busy = true;
            const a0 = A, t0 = Tt, dur = (Tt - A) / VA;
            const a1 = Tt, t1 = Tt + VT * dur;
            const time0 = time;
            U.tween(600, e => {
              A = a0 + (a1 - a0) * e; Tt = t0 + (t1 - t0) * e;
              clock.set(U.fmt(time0 + dur * e, 6) + ' s');
              p.request();
            }, () => {
              A = a1; Tt = t1; time = time0 + dur; k++;
              marks.push(a1);
              rows.push([k, U.fmt(dur, 8), U.fmt(time, 8), U.sig(Tt - A, 4)]);
              tbl.rows(rows.slice(-7), Math.min(rows.length, 7) - 1);
              rk.set(String(k));
              rgap.set(U.sig(Tt - A, 4) + ' m');
              busy = false;
              animView(zoomFor(k));
              if (k === 3) U.paras(note, ['注意"这一步用时"这一列：$1,\\ \\tfrac12,\\ \\tfrac14,\\ \\cdots$ 每一步都只用上一步一半的时间。']);
              if (k >= 6 && !ctx.done) {
                ctx.complete();
                W.callout(note, {
                  kind: 'key', title: '发现',
                  text: '段数确实有无穷多，但**累计用时**越来越接近 **2 秒**，却永远不会超过它。\n\n无穷多段时间加起来，可以只是一段**有限**的时间。2 秒一到，巡逻车就追上了——切换到"**真实的时间**"看看。',
                });
              }
            });
          }
          function reset() {
            k = 0; A = 0; Tt = HEAD; time = 0; marks = []; rows.length = 0;
            tbl.rows([]); rk.set('0'); rgap.set('10 m'); clock.set('0 s');
            animView(zoomFor(0));
          }
          setMode();
          if (ctx.done) W.callout(note, { kind: 'key', title: '发现', text: '无穷多步的用时 $1+\\tfrac12+\\tfrac14+\\cdots$ 加起来恰好是 **2 秒**。' });
        },
      },

      /* ================= 3 趣题：苍蝇与两列火车 ================= */
      {
        id: 'fly', kind: 'puzzle', title: '苍蝇与两列火车',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '两列火车相距 **100 km**，各以 **50 km/h** 的速度相向而行。',
            '一只苍蝇从甲车车头出发，以 **75 km/h** 飞向乙车；一碰到乙车就立刻掉头飞回甲车，再掉头……就这样来回飞，直到两车相遇。（别担心，它在最后一刻逃走了。）',
            '问题是：**苍蝇一共飞了多远？**',
            '右边可以一段一段地看它飞。每一段都比上一段短，段数有无穷多——是不是很像刚才的追车？',
          ]);
          let revealed = false;
          W.reveal(text, {
            build(b) {
              L.h(b, '笨办法：一段一段地加');
              U.paras(b, [
                '第一段，苍蝇和乙车以 $75+50=125$ km/h 的速度互相靠近，用时 $\\frac{100}{125}=0.8$ 小时，飞了 $75\\times0.8=60$ km。这时两车只剩 $100-100\\times0.8=20$ km。',
                '剩下的局面和开头一模一样，只是整个缩小成了 $\\frac15$。所以每一段都是上一段的 $\\frac15$。设总路程为 $S$：',
                '$$S=60+\\underbrace{12+2.4+0.48+\\cdots}_{\\text{恰好是 }S\\text{ 的 }\\frac15}$$',
                '也就是 $S=60+\\frac S5$，解得 $S=75$ km。',
              ]);
              L.h(b, '聪明办法：只看时间');
              U.paras(b, ['两车每小时一共靠近 $50+50=100$ km，所以**恰好 1 小时**后相遇。这 1 小时里苍蝇一刻不停地以 75 km/h 飞，一共飞了 $75\\times1=75$ km。']);
              W.callout(b, { kind: 'note', title: '据说', text: '有人拿这道题考数学家冯·诺依曼，他几乎立刻答出了 75。出题人笑道："你一定知道那个窍门吧？"他一脸茫然："什么窍门？我是把级数加起来的。"' });
              U.paras(b, [
                '两种算法得到同一个数。无穷级数的和不是纸上的游戏——它就是苍蝇真实飞过的路程。',
                '拖动右边的"苍蝇速度"再试试：速度为 $v$ 时，每一段缩小为上一段的 $\\frac{v-50}{v+50}$，但总路程永远是 $v\\times1$ 小时。',
              ]);
            },
            onReveal() { revealed = true; refresh(); },
          });

          const DIST = 100, VT = 50;
          let vf = 75, t = 0, zoom = 1, legs = [];
          /** 每一段：从 (x0,t0) 飞到 (x1,t1)，dir 为方向 */
          function buildLegs() {
            legs = [];
            let t0 = 0, x0 = 0, dir = 1;
            for (let k = 0; k < 90 && 1 - t0 > 1e-13; k++) {
              const t1 = dir > 0 ? (DIST - x0 + vf * t0) / (vf + VT) : (x0 + vf * t0) / (vf + VT);
              const x1 = x0 + dir * vf * (t1 - t0);
              legs.push({ t0, t1, x0, x1, dir, len: vf * (t1 - t0) });
              t0 = t1; x0 = x1; dir = -dir;
            }
          }
          function flyAt(tt) {
            for (const g of legs) if (tt <= g.t1) return g.x0 + g.dir * vf * (Math.max(tt, g.t0) - g.t0);
            return DIST / 2;
          }
          buildLegs();

          const F = W.figure(fig, { title: '两车之间的苍蝇' });
          const road = new Plot(F.body, {
            xmin: -12, xmax: 112, ymin: -1, ymax: 1, grid: false, axes: false, height: 92,
            draw(p) {
              const c = C();
              const xa = VT * t, xb = DIST - VT * t, xf = flyAt(t);
              p.seg(-12, -0.3, 112, -0.3, { color: c.axis, width: 1.2 });
              for (let k = 0; k <= 10; k++) {
                p.seg(k * 10, -0.3, k * 10, -0.4, { color: c.axis, width: 1 });
                if (k % 5 === 0) p.label(k * 10 + ' km', k * 10, -0.68, { align: 'center', size: 10.5, color: c.muted, num: true });
              }
              p.px(g => {
                const y1 = p.Y(-0.3) - 1, hh = 16;
                const car = (x0, x1, name) => {
                  const a = p.X(x0), b = p.X(x1);
                  g.fillStyle = c.ink2; rrect(g, a, y1 - hh, b - a, hh, 4); g.fill();
                  g.fillStyle = c.panel; g.font = '600 11px ' + Plot.FONTS.SANS; g.textAlign = 'center'; g.textBaseline = 'middle';
                  g.fillText(name, (a + b) / 2, y1 - hh / 2 + .5);
                };
                car(xa - 10, xa, '甲');
                car(xb, xb + 10, '乙');
                // 苍蝇的翅膀
                const X = p.X(xf), Y = p.Y(0.3);
                g.fillStyle = Theme.a('ink2', .28);
                g.beginPath(); g.ellipse(X - 3, Y - 4, 4.5, 2.4, -0.6, 0, Math.PI * 2); g.fill();
                g.beginPath(); g.ellipse(X + 3, Y - 4, 4.5, 2.4, 0.6, 0, Math.PI * 2); g.fill();
              });
              p.dot(xf, 0.3, { color: c.accent, r: 3.6, ring: 1.4 });
              if (p.sx(xb - xa) > 80) p.measure(xa, 0.72, xb, 0.72, '相距 ' + U.fmt(xb - xa, 1) + ' km', { color: c.muted, label: { math: false, size: 11.5 } });
            },
          });
          const st = new Plot(F.body, {
            xmin: -4, xmax: 104, ymin: -0.06, ymax: 1.08, height: 270, xlabel: 'x', ylabel: 't',
            draw(p) {
              const c = C(), xf = flyAt(t);
              p.poly([[0, 0], [DIST, 0], [DIST / 2, 1]], { fill: Theme.a('ink2', .045) });
              p.seg(0, 0, DIST / 2, 1, { color: c.ink2, width: 1.6 });
              p.seg(DIST, 0, DIST / 2, 1, { color: c.ink2, width: 1.6 });
              const faint = { color: Theme.a('accent', .3), width: 1.1, dash: [3, 4] }, bold = { color: c.accent, width: 2.2 };
              legs.forEach((g, i) => {
                if (p.sx(Math.abs(g.x1 - g.x0)) < 0.5) return;
                if (g.t0 >= t) p.seg(g.x0, g.t0, g.x1, g.t1, faint);
                else if (g.t1 <= t) p.seg(g.x0, g.t0, g.x1, g.t1, bold);
                else { p.seg(g.x0, g.t0, xf, t, bold); p.seg(xf, t, g.x1, g.t1, faint); }
                if (i < 16 && p.sx(Math.abs(g.x1 - g.x0)) > 56) {
                  p.label(U.sig(g.len, 3) + ' km', (g.x0 + g.x1) / 2, (g.t0 + g.t1) / 2, { dy: -12, align: 'center', size: 11, color: g.t1 <= t ? c.accent : c.muted, num: true, bg: true });
                }
              });
              if (t > 0 && t < 1) p.seg(VT * t, t, DIST - VT * t, t, { color: Theme.a('ink2', .45), width: 1, dash: [2, 4] });
              p.dot(DIST / 2, 1, { color: c.ink, r: 3 });
              p.dot(xf, t, { color: c.accent, r: 4.5 });
              if (zoom < 1.6) {
                p.label('甲车', 15, 0.3, { dx: -9, align: 'right', size: 12, color: c.ink2 });
                p.label('乙车', DIST - 15, 0.3, { dx: 9, size: 12, color: c.ink2 });
                p.label('相遇', DIST / 2, 1, { dy: -12, align: 'center', size: 11.5, color: c.ink2 });
              }
            },
          });

          let anim = null;
          const play = W.playBtn(on => {
            if (on) {
              if (t >= 1 - 1e-9) t = 0;
              anim = U.loop(dt => { t = Math.min(1, t + dt * 0.18); refresh(); if (t >= 1) { play.playing = false; return false; } });
            } else if (anim) anim.stop();
          }, { small: true, label: '放飞' });
          const stop = () => { if (anim) anim.stop(); play.playing = false; };
          const stepBtn = W.btn('下一段', () => {
            stop();
            const g = legs.find(q => q.t1 > t + 1e-12);
            if (!g) return;
            const from = t, to = g.t1;
            U.tween(520, e => { t = from + (to - from) * e; refresh(); });
          }, { small: true, icon: 'step' });
          const resetBtn = W.btn('重来', () => { stop(); t = 0; refresh(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          const slV = W.slider({ label: '苍蝇速度', min: 55, max: 200, step: 1, value: vf, fmt: v => v + ' km/h', onInput: v => { vf = v; buildLegs(); refresh(); } });
          const slZ = W.slider({ label: '放大顶端', min: 1, max: 625, log: true, value: 1, fmt: v => '×' + U.sig(v, 3), onInput: v => { zoom = v; st.setView(50 - 54 / v, 50 + 54 / v, 1 - 1.06 / v, 1 + 0.08 / v); } });
          F.controls.append(play, stepBtn, resetBtn, slV, slZ);

          const ro = W.readouts(fig);
          const rT = W.readout('时间 $t$', { parent: ro });
          const rG = W.readout('两车相距', { parent: ro });
          const rK = W.readout('飞完的段数', { parent: ro });
          const rD = W.readout('苍蝇共飞了', { parent: ro, color: 'accent' });
          const tbl = W.table(fig, ['段', '这一段 (km)', '累计 (km)', '两车还差 (km)']);

          function refresh() {
            const done = legs.filter(g => g.t1 <= t + 1e-12 && g.len > 1e-6);
            rT.set(U.fmt(t, 4) + ' h');
            rG.set(U.fmt(DIST - 2 * VT * t, 4) + ' km');
            rK.set(t >= 1 - 1e-12 ? '∞' : String(done.length));
            rD.set(revealed ? U.fmt(vf * t, 4) + ' km' : '？');
            let acc = 0;
            const rows = done.map((g, i) => { acc += g.len; return [String(i + 1), U.sig(g.len, 6), revealed ? U.fmt(acc, 6) : '?', U.sig(DIST - 2 * VT * g.t1, 4)]; });
            const show = rows.slice(0, 14).slice(-6);
            tbl.rows(show, show.length - 1);
            const r = (vf - VT) / (vf + VT);
            F.setCaption('下图横轴是位置、纵轴是时间：两条斜线是两列火车，夹在中间的折线是苍蝇。每一段都是上一段的 ' + U.fmt(r, 4) + ' 倍，所以把顶端放大 ' + U.sig(1 / r, 4) + ' 倍，看到的图案和原来一样（只是左右翻了个面）。');
            road.request(); st.request();
          }
          refresh();
        },
      },

      /* ================= 4 讲解：无穷的和 ================= */
      {
        id: 'sum', kind: 'lesson', title: '无穷多个数相加',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '计算器把 $1\\div 3$ 显示成 $0.3333333333$。它其实在说 $\\frac{3}{10}+\\frac{3}{100}+\\frac{3}{1000}+\\cdots$——一串**永远加不完**的数。将来 $\\sin 37^\\circ$ 也要这样算。所以必须先回答：**无穷多个数相加，结果能是一个确定的数吗？**',
          });
          U.paras(text, [
            '直觉常常说："无穷多个正数加起来，一定是无穷大。"我们来看看这件事为什么不对。',
            '右边是一个面积为 $1$ 的正方形。先涂上一半，再涂剩下的一半，再涂剩下的一半……第 $n$ 次涂上的面积是 $\\frac{1}{2^n}$。',
            '无论涂多少次，涂过的部分都不会超出这个正方形；而没涂的部分会**要多小有多小**。',
          ]);
          W.keybox(text, {
            title: '无限逼近',
            tex: 'S_n = 1+\\frac12+\\frac14+\\cdots+\\frac{1}{2^{\\,n-1}} \\;\\longrightarrow\\; 2',
            note: '$S_n$ 与 $2$ 的差距是 $\\frac{1}{2^{n-1}}$，随 $n$ 增大可以任意小。我们说：当 $n$ 趋于无穷时，$S_n$ 的**极限**是 $2$，写作 $\\lim\\limits_{n\\to\\infty}S_n=2$。',
          });
          W.callout(text, {
            kind: 'think', title: '不是所有无穷和都有限',
            text: '$1+\\frac12+\\frac13+\\frac14+\\cdots$ 每一项也越来越小，可它的和会**一直涨下去**，没有尽头（加到第一百万项也才约 $14.4$，但它永远不会停住）。项变小还不够，得变小得**足够快**。',
          });

          let n = ctx.state.n || 1;
          const F = W.figure(fig, { title: '一次涂一半' });
          const sq = new Plot(F.body, {
            xmin: -0.08, xmax: 1.08, ymin: -0.08, ymax: 1.08, equal: true, grid: false, axes: false, height: 320,
            draw(p) {
              const c = C();
              let r = { x: 0, y: 0, w: 1, h: 1 };
              for (let i = 1; i <= n; i++) {
                let piece;
                if (i % 2) { piece = { x: r.x, y: r.y, w: r.w / 2, h: r.h }; r = { x: r.x + r.w / 2, y: r.y, w: r.w / 2, h: r.h }; }
                else { piece = { x: r.x, y: r.y + r.h / 2, w: r.w, h: r.h / 2 }; r = { x: r.x, y: r.y, w: r.w, h: r.h / 2 }; }
                const newest = i === n;
                const shade = newest ? Theme.a('accent', .32) : Theme.a('blue', .10 + .5 * Math.pow(.78, i));
                p.rect(piece.x, piece.y, piece.w, piece.h, { fill: shade, color: c.panel, width: 1.5 });
                if (p.sx(Math.min(piece.w, piece.h)) > 34) p.label('1/' + Math.pow(2, i), piece.x + piece.w / 2, piece.y + piece.h / 2, { align: 'center', size: Math.max(11, 17 - i), color: newest ? c.accent : c.ink2, num: true });
              }
              p.rect(0, 0, 1, 1, { color: c.ink2, width: 1.5 });
            },
          });
          const nl = new Plot(F.body, {
            xmin: -0.12, xmax: 2.2, ymin: -1, ymax: 1, grid: false, axes: false, height: 74,
            draw(p) {
              const c = C();
              p.seg(0, 0, 2.15, 0, { color: c.axis, width: 1.2 });
              for (const x of [0, .5, 1, 1.5, 2]) { p.seg(x, -.12, x, .12, { color: c.axis, width: 1 }); p.label(U.fmt(x), x, -.55, { align: 'center', size: 11.5, color: c.muted, num: true }); }
              const S = 2 - 1 / Math.pow(2, n - 1);
              p.seg(0, 0, S, 0, { color: c.accent, width: 3.5 });
              p.dot(S, 0, { color: c.accent, r: 5 });
              p.label('S', S, .55, { align: 'center', size: 14, color: c.accent, math: true });
              p.seg(2, -.3, 2, .3, { color: c.ink, width: 1.8 });
            },
          });
          const sl = W.slider({
            label: '涂抹次数 $n$', min: 1, max: 24, step: 1, value: n, fmt: v => String(v),
            onInput: v => { n = v; ctx.state.n = n; update(); },
          });
          let anim = null;
          const pb = W.playBtn(on => {
            if (on) {
              if (n >= 24) n = 0;
              let acc = 0;
              anim = U.loop(dt => { acc += dt; if (acc > .45) { acc = 0; n = Math.min(24, n + 1); sl.value = n; update(); if (n >= 24) { pb.playing = false; return false; } } });
            } else if (anim) anim.stop();
          }, { small: true, label: '自动' });
          F.controls.append(pb, sl);
          const ro = W.readouts(fig);
          const rS = W.readout('$S_n$', { parent: ro, color: 'accent' });
          const rG = W.readout('$2-S_n$（还差多少）', { parent: ro });
          const rF = W.readout('涂过的面积', { parent: ro, color: 'blue' });
          function update() {
            const S = 2 - 1 / Math.pow(2, n - 1);
            rS.set(U.fmt(S, 8));
            rG.set(U.sig(2 - S, 4));
            rF.set(U.fmt(1 - 1 / Math.pow(2, n), 8));
            sq.request(); nl.request();
            if (n >= 10) ctx.award('geo-sum');
          }
          update();
        },
      },

      /* ================= 5 证明：不用文字的证明 ================= */
      {
        id: 'noword', kind: 'proof', title: '不用文字的证明',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['上一幕的 $1+\\frac12+\\frac14+\\cdots=2$ 只是一个特例。把每次乘的 $\\frac12$ 换成任意一个数 $r$（叫作**公比**），这样的无穷和叫**几何级数**。它等于多少？']);
          L.h(text, '其一：错位相减');
          W.steps(text, [
            '设 $S=1+r+r^2+r^3+\\cdots$，其中 $-1<r<1$。',
            '两边同乘 $r$，每一项都往后挪了一格：$$rS=r+r^2+r^3+\\cdots$$',
            '上下两式相减。右边除了打头的 $1$，其余各项一对一全部抵消：$$S-rS=1$$',
            '所以 $$S=\\frac{1}{1-r}$$ 取 $r=\\frac12$，得 $S=2$——正是上一幕的结果。',
          ], { onDone: () => ctx.award('lim-x-geo') });
          W.callout(text, {
            kind: 'think', title: '小心一个漏洞',
            text: '这个推导**默认** $S$ 是一个确定的有限数。若 $r=2$，照搬同样的步骤会得出 $1+2+4+8+\\cdots=-1$，显然荒谬。\n\n所以还要确认：$|r|<1$ 时，部分和真的会停在 $\\frac1{1-r}$ 附近。拖动右边第一张图里的 $r$ 验证一下，也试试 $r>1$ 会怎样。',
          });
          L.h(text, '其二：一张图');
          U.paras(text, [
            '再看一个只用眼睛的证明：$$\\frac14+\\frac1{16}+\\frac1{64}+\\cdots=\\frac13$$',
            '把正方形平均分成四块，左下角那块先留着，另外三块拼成一个 L 形：一块涂朱色，另两块涂浅色。然后在左下角的小正方形里，重复同样的事……',
            '每一层的三块一样大，所以**三种颜色永远一样多**；层数越多，它们合起来越接近铺满整个正方形。三份一样多、合起来是 $1$——朱色只能是 $\\frac13$。',
            '而朱色部分恰好就是 $\\frac14+\\frac1{16}+\\frac1{64}+\\cdots$。这与公式也对得上：取 $r=\\frac14$，再减去打头的 $1$，$\\frac{1}{1-\\frac14}-1=\\frac13$。',
          ]);
          W.qed(text);

          /* --- 图一：部分和 --- */
          let r = 0.5;
          const NN = 30;
          const S = n => (Math.abs(1 - r) < 1e-12 ? n : (1 - Math.pow(r, n)) / (1 - r));
          const F1 = W.figure(fig, { title: '部分和 $S_n=1+r+\\cdots+r^{n-1}$' });
          const p1 = new Plot(F1.body, {
            xmin: -1, xmax: NN + 1, ymin: -0.3, ymax: 2.4, height: 210, xlabel: 'n', ylabel: '',
            draw(p) {
              const c = C(), conv = Math.abs(r) < 1;
              const lim = Math.abs(1 - r) > 1e-12 ? 1 / (1 - r) : null;
              if (lim != null && lim > p.v.ymin && lim < p.v.ymax) {
                p.hline(lim, { color: conv ? c.green : Theme.a('accent', .7), dash: [6, 4], width: 1.4 });
                const below = lim > (p.v.ymin + p.v.ymax) / 2;
                p.labelPx((conv ? '1/(1−r) = ' : '公式给出 ') + U.fmt(lim, 4) + (conv ? '' : '（错！）'), p.W - 10, p.Y(lim) + (below ? 13 : -13), { align: 'right', size: 12, color: conv ? c.green : c.accent, bg: true });
              }
              const pts = [];
              for (let n = 1; n <= NN; n++) pts.push([n, S(n)]);
              p.path(pts.map(q => [q[0], U.clamp(q[1], p.v.ymin - 1, p.v.ymax + 1)]), { color: Theme.a('blue', .3), width: 1.2 });
              pts.forEach(q => { if (q[1] >= p.v.ymin && q[1] <= p.v.ymax) p.dot(q[0], q[1], { color: c.blue, r: 3.2, ring: 1.4 }); });
              if (!conv) p.labelPx(r >= 1 ? '部分和越来越大：发散' : '部分和来回摆动，停不下来', 44, 16, { size: 12.5, color: c.accent, bg: true });
            },
          });
          const slR = W.slider({ label: '公比 $r$', min: -1.2, max: 1.2, step: 0.01, value: r, fmt: v => U.fmt(v, 2), onInput: v => { r = Math.round(v * 100) / 100; update1(); } });
          F1.controls.append(slR);
          const ro1 = W.readouts(F1.controls);
          const r10 = W.readout('$S_{10}$', { parent: ro1 });
          const r30 = W.readout('$S_{30}$', { parent: ro1, color: 'blue' });
          const rL = W.readout('$\\frac{1}{1-r}$', { parent: ro1, color: 'green' });
          const rState = W.readout('结论', { parent: ro1 });
          function update1() {
            let lo, hi;
            if (Math.abs(r) < 1) {
              const T = 1 / (1 - r);
              lo = Math.min(0, 1 + r); hi = Math.max(1, T);
              const pad = (hi - lo) * 0.16; lo -= pad; hi += pad * 1.3;
            } else { lo = -7; hi = 12; }
            p1.setView(-1, NN + 1, lo, hi);
            r10.set(U.fmt(S(10), 6)); r30.set(U.fmt(S(30), 6));
            rL.set(Math.abs(1 - r) < 1e-12 ? '—' : U.fmt(1 / (1 - r), 6));
            rL.classList.toggle('c-green', Math.abs(r) < 1); rL.classList.toggle('c-accent', Math.abs(r) >= 1);
            rState.set(Math.abs(r) < 1 ? '<span class="hl-green">收敛</span>' : '<span class="hl-accent">发散</span>');
          }
          update1();

          /* --- 图二：嵌套的 L 形 --- */
          let k = 3;
          const F2 = W.figure(fig, { title: '$\\frac14+\\frac1{16}+\\frac1{64}+\\cdots$' });
          const p2 = new Plot(F2.body, {
            xmin: -0.05, xmax: 1.05, ymin: -0.05, ymax: 1.05, equal: true, grid: false, axes: false, height: 260,
            draw(p) {
              const c = C();
              for (let i = 1; i <= k; i++) {
                const h = Math.pow(0.5, i), fresh = i === k;
                p.rect(0, h, h, h, { fill: Theme.a('blue', fresh ? .26 : .16), color: c.panel, width: 1.2 });
                p.rect(h, 0, h, h, { fill: Theme.a('gold', fresh ? .32 : .2), color: c.panel, width: 1.2 });
                p.rect(h, h, h, h, { fill: Theme.a('accent', fresh ? .66 : .48), color: c.panel, width: 1.2 });
                if (p.sx(h) > 34) p.label('1/' + Math.pow(4, i), h * 1.5, h * 1.5, { align: 'center', size: Math.max(10.5, 16 - 1.6 * i), color: c.ink, num: true });
              }
              const rest = Math.pow(0.5, k);
              p.rect(0, 0, rest, rest, { color: Theme.a('ink2', .5), width: 1, dash: [3, 3] });
              p.rect(0, 0, 1, 1, { color: c.ink2, width: 1.5 });
            },
          });
          const slK = W.slider({ label: '层数 $k$', min: 1, max: 10, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; update2(); } });
          let anim = null;
          const pb = W.playBtn(on => {
            if (on) {
              if (k >= 10) k = 0;
              let acc = 0;
              anim = U.loop(dt => { acc += dt; if (acc > .6) { acc = 0; k = Math.min(10, k + 1); slK.value = k; update2(); if (k >= 10) { pb.playing = false; return false; } } });
            } else if (anim) anim.stop();
          }, { small: true, label: '自动' });
          F2.controls.append(pb, slK);
          const ro2 = W.readouts(F2.controls);
          const rA = W.readout('朱色面积', { parent: ro2, color: 'accent' });
          const rB = W.readout('离 $\\frac13$ 还差', { parent: ro2 });
          const rC = W.readout('三色合计', { parent: ro2 });
          function update2() {
            const q = Math.pow(4, -k);
            rA.set(U.fmt((1 - q) / 3, 9)); rB.set(sci(q / 3, 3)); rC.set(U.fmt(1 - q, 9));
            p2.request();
          }
          update2();
        },
      },

      /* ================= 6 趣题：0.999… ================= */
      {
        id: 'nines', kind: 'puzzle', title: '0.999… 等于 1 吗？',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['一个在网上吵了很多年的老问题：$0.999\\ldots$（小数点后的 $9$ 无穷无尽地写下去）和 $1$，哪个大？']);
          W.quiz(text, {
            q: '先投一票：你的直觉是——',
            options: ['$0.999\\ldots$ 比 $1$ 小一点点', '$0.999\\ldots$ 就等于 $1$', '说不清：它一直在靠近 $1$，却"永远到不了"'],
            answer: 1,
            explain: '没错。不过"为什么"比答案本身更有意思，往下看。',
            wrongExplain: '很多人都这么想——这不丢人，它确实反直觉。往下看看那"一点点"到底有多大。',
          });
          U.paras(text, [
            '先弄清 $0.999\\ldots$ **是什么意思**。它不是"一个正在越写越长的数"，而是一个无穷级数的和：',
            '$$0.999\\ldots=\\frac{9}{10}+\\frac{9}{100}+\\frac{9}{1000}+\\cdots$$',
            '这是首项 $\\frac9{10}$、公比 $\\frac1{10}$ 的几何级数。套用上一幕的公式：$$\\frac{9}{10}\\times\\frac{1}{1-\\frac1{10}}=\\frac{9}{10}\\times\\frac{10}{9}=1$$',
            '"永远到不了 $1$"的，是**部分和** $0.9,\\ 0.99,\\ 0.999,\\ \\ldots$——它们每一个确实都比 $1$ 小。而 $0.999\\ldots$ 指的是它们的**极限**，这个极限就是 $1$。',
            '右边的放大镜：每放大 10 倍，就有一个新的部分和从左边冒出来，离 $1$ 的距离在屏幕上看起来一模一样。可 $0.999\\ldots$ 比**每一个**部分和都大——它和 $1$ 之间，连 $10^{-n}$ 那么宽的缝都容不下，不管 $n$ 多大。',
            '不服气？试着找一个数，夹在 $0.999\\ldots$ 和 $1$ **中间**：',
          ]);

          const nineStr = j => (j === 0 ? '0' : j <= 9 ? '0.' + '9'.repeat(j) : '0.9…9（' + j + ' 个 9）');
          const nineTex = j => (j <= 8 ? '0.' + '9'.repeat(j) : '0.99\\cdots9');
          function judge(raw) {
            const s = String(raw).trim().replace(/[，,。．]/g, '.').replace(/\s+/g, '').replace(/^\+/, '');
            if (!s) return null;
            if (/\.{2,}|…/.test(s)) return '无限循环的 9，那就是 $0.999\\ldots$ 本身啦——要找的是夹在它和 $1$ 中间的**另一个**数。';
            const m = /^(\d*)(?:\.(\d*))?$/.exec(s);
            let ip, fr;
            if (m && (m[1] || m[2])) { ip = m[1].replace(/^0+/, ''); fr = (m[2] || '').replace(/0+$/, ''); }
            else {
              const v = U.parseNum(raw);
              if (!isFinite(v)) return null;
              if (v < 0) return '负数？它比 $0.999\\ldots$ 小多了。';
              if (v >= 1) return v === 1 ? '这就是 $1$ 本身，不在"中间"。' : '它比 $1$ 还大，不在"中间"。';
              ip = ''; fr = v.toFixed(20).split('.')[1].replace(/0+$/, '');
            }
            if (ip) return ip === '1' && !fr ? '这就是 $1$ 本身，不在"中间"。' : '它不比 $1$ 小——在 $1$ 的右边呢。';
            if (!fr) return '$0$？差得远呢。';
            const k = fr.search(/[^9]/);
            if (k < 0) {
              const n = fr.length;
              return '你写的是 $' + nineTex(n) + '$（' + n + ' 个 9），这只是一个部分和，比 $0.999\\ldots$ 还小 $10^{-' + n + '}$。有限个 9，永远不够。';
            }
            return '从小数点后第 ' + (k + 1) + ' 位起，你的数就不再是 9 了，所以它比 $' + nineTex(k + 1) + '$（' + (k + 1) + ' 个 9）还小，自然也比 $0.999\\ldots$ 小。';
          }
          const game = el('div', { class: 'lim-x-game' });
          const row = el('div', { class: 'num-input' });
          const inp = el('input', { type: 'text', inputmode: 'decimal', placeholder: '例如 0.99999', autocomplete: 'off', spellcheck: 'false' });
          const go = W.btn('检验', null, { small: true });
          row.append(el('span', { class: 'ni-label', html: U.md('$0.999\\ldots<$') }), inp, el('span', { class: 'ni-label', html: U.md('$<1$') }), go);
          const fb = el('div');
          game.append(row, fb);
          text.appendChild(game);
          let tries = 0;
          function check() {
            const msg = judge(inp.value);
            if (msg == null) { fb.className = 'quiz-fb no'; fb.innerHTML = '<b>？</b>请输入一个具体的数（可以写小数或分数）。'; return; }
            tries++;
            fb.className = 'quiz-fb no';
            fb.innerHTML = '<b>不在中间</b>' + U.md(msg) + (tries >= 3 ? U.md('　（已经试了 ' + tries + ' 次。这样的数根本不存在——下面说为什么。）') : '');
          }
          go.addEventListener('click', check);
          inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') check(); });

          W.callout(text, {
            kind: 'key', title: '放不下任何数',
            text: '两个**不同**的数之间，总能放下别的数（比如它们的平均数）。$0.999\\ldots$ 和 $1$ 之间什么也放不下，所以它们是**同一个数**，只是写法不同——就像 $\\frac12$ 和 $0.5$。',
          });

          /* --- 图：数轴放大镜。横坐标用"离 1 的距离 × 放大倍数"，避免浮点误差 --- */
          let z = 0;
          const F = W.figure(fig, { title: '数轴放大镜：贴近 $1$ 的左边' });
          const p = new Plot(F.body, {
            xmin: -1.34, xmax: 0.3, ymin: -1, ymax: 1, grid: false, axes: false, height: 170,
            draw(p) {
              const c = C();
              p.seg(-1.34, 0, 0.3, 0, { color: c.axis, width: 1.4 });
              for (let j = 0; j <= 40; j++) {
                const u = -Math.pow(10, z - j);
                if (u < -1.34) continue;
                if (p.X(0) - p.X(u) < 2) break;
                const gap = p.X(-Math.pow(10, z - j - 1)) - p.X(u);
                const col = j ? c.accent : c.ink2;
                p.seg(u, -0.1, u, 0.1, { color: col, width: 1.2 });
                p.dot(u, 0, { color: col, r: gap > 12 ? 3.4 : 2.2, ring: 1 });
                if (gap > 58) p.label(nineStr(j), u, 0.42, { align: 'center', size: 12, color: col, num: true });
              }
              p.dot(0, 0, { color: c.ink, r: 5 });
              p.label('1 = 0.999…', 0, -0.4, { align: 'center', size: 12.5, color: c.ink, num: true });
              p.measure(-1, -0.74, 0, -0.74, '这一段宽 ' + sci(Math.pow(10, -z)), { color: c.muted, label: { math: false, size: 11.5 } });
            },
          });
          const slZ = W.slider({ label: '放大', min: 0, max: 12, step: 0.01, value: 0, fmt: v => '×' + sci(Math.pow(10, v)), onInput: v => { z = v; stop(); upd(); } });
          let anim = null;
          const pb = W.playBtn(on => {
            if (on) {
              if (z >= 11.99) z = 0;
              anim = U.loop(dt => { z = Math.min(12, z + dt * 1.2); slZ.value = z; upd(); if (z >= 12) { pb.playing = false; return false; } });
            } else if (anim) anim.stop();
          }, { small: true, label: '一路放大' });
          function stop() { if (anim) anim.stop(); pb.playing = false; }
          F.controls.append(pb, slZ);
          F.setCaption('朱色的点是部分和 $0.9,\\ 0.99,\\ 0.999,\\ldots$；黑点是 $1$。无论放大多少倍，部分和都在 $1$ 的左边排着队，而 $0.999\\ldots$ 就是那个黑点。');
          const ro = W.readouts(fig);
          const rS = W.readout('画面里的部分和', { parent: ro, color: 'accent' });
          const rG = W.readout('它离 $1$ 还差', { parent: ro });
          const rZ = W.readout('$0.999\\ldots$ 离 $1$ 还差', { parent: ro });
          rZ.set('0');
          function upd() {
            const j = Math.floor(z + 1e-9) + 1;
            rS.set(nineStr(j)); rG.set(sci(Math.pow(10, -j)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 讲解：有洞的函数 ================= */
      {
        id: 'hole', kind: 'lesson', title: '有洞的函数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '下一章要算"此刻的速度"：路程 ÷ 时间。可"此刻"这一瞬间，走过的路程是 $0$，用的时间也是 $0$——$\\frac00$。这种**在那一点上没有意义**的式子，我们却偏偏需要知道它**附近**的样子。这就是函数的极限要回答的问题。',
          });
          U.paras(text, [
            '数列可以无限逼近一个数，函数也可以。看这个函数：',
            '$$f(x)=\\frac{x^2-1}{x-1}$$',
            '在 $x=1$ 处，分子分母都是 $0$，$\\frac00$ 没有意义——函数在这里**没有定义**，图像上留下一个小洞。',
            '可是在 $x=1$ 的**附近**，它好得很。拖动图上的圆点，让 $x$ 慢慢靠近 $1$，看看 $f(x)$ 在往哪里去。',
          ]);
          const more = el('div');
          text.appendChild(more);

          const f = x => (x * x - 1) / (x - 1);
          let x = ctx.state.x != null ? ctx.state.x : 2.4;
          const F = W.figure(fig, { title: '$y=\\frac{x^2-1}{x-1}$' });
          const p = new Plot(F.body, {
            xmin: -1.2, xmax: 3.4, ymin: -0.6, ymax: 4.2, height: 340,
            draw(p) {
              const c = C();
              p.fn(t => t + 1, { color: c.blue });
              p.seg(x, 0, x, f(x), { color: c.accent, width: 1.2, dash: [4, 4] });
              p.seg(0, f(x), x, f(x), { color: c.accent, width: 1.2, dash: [4, 4] });
              p.hole(1, 2, { color: c.blue, r: 5.5 });
              p.label('无定义', 1, 2, { dx: 10, dy: 16, size: 11.5, color: c.muted });
              p.dot(x, 0, { color: c.accent, r: 3.5 });
            },
          });
          p.handle({
            get: () => [x, f(x)],
            set: nx => {
              nx = U.clamp(nx, -1, 3.2);
              if (Math.abs(nx - 1) < 0.002) nx = 1 + (nx >= 1 ? 0.002 : -0.002);
              x = nx; ctx.state.x = x; update();
            },
          });
          const ro = W.readouts(fig);
          const rx = W.readout('$x$', { parent: ro });
          const rf = W.readout('$f(x)$', { parent: ro, color: 'accent' });
          const rd = W.readout('$x$ 离 $1$ 多远', { parent: ro });
          const rg = W.readout('$f(x)$ 离 $2$ 多远', { parent: ro });

          let seq = null;
          function approach(side) {
            if (seq) seq.stop();
            const targets = [0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002].map(d => 1 + side * d);
            let i = 0;
            const go = () => {
              if (i >= targets.length) return;
              const from = x, to = targets[i++];
              seq = U.tween(380, e => { x = from + (to - from) * e; update(); }, () => U.timeout(go, 120));
            };
            go();
          }
          F.controls.append(
            W.btn('从左边靠近 1', () => approach(-1), { small: true, icon: 'right' }),
            W.btn('从右边靠近 1', () => approach(1), { small: true, icon: 'left' }));

          const tbl = W.table(fig, ['$x$', '0.9', '0.99', '0.999', '1', '1.001', '1.01', '1.1']);
          tbl.rows([['$f(x)$'.replace(/\$/g, ''), '1.9', '1.99', '1.999', '<span class="hl-accent">无定义</span>', '2.001', '2.01', '2.1']]);
          tbl.el.querySelector('td').innerHTML = U.tex('f(x)');

          let told = !!ctx.has('lim-def');
          function update() {
            rx.set(U.fmt(x, 4)); rf.set(U.fmt(f(x), 4));
            rd.set(U.fmt(Math.abs(x - 1), 4)); rg.set(U.fmt(Math.abs(f(x) - 2), 4));
            p.request();
            if (!told && Math.abs(x - 1) < 0.02) { told = true; reveal(); ctx.award('lim-def'); }
          }
          function reveal() {
            more.innerHTML = '';
            U.paras(more, [
              '无论从左边还是右边，$x$ 越靠近 $1$，$f(x)$ 就越靠近 $2$；而且想让它离 $2$ 多近，只要让 $x$ 离 $1$ 足够近就行。',
            ]);
            W.keybox(more, {
              title: '极限', tex: '\\lim_{x\\to 1}\\frac{x^2-1}{x-1}=2',
              note: '读作"当 $x$ 趋于 $1$ 时，$f(x)$ 的极限是 $2$"。',
            });
            W.callout(more, {
              kind: 'key', title: '最重要的一句话',
              text: '极限只关心 $x$ **靠近** $a$ 时函数的样子，**不关心** $x$ 恰好等于 $a$ 时发生了什么——那一点甚至可以没有定义。\n\n这正是"此刻的速度"需要的："间隔为零"没有意义，但"间隔趋于零"有。',
            });
          }
          if (told) reveal();
          update();
        },
      },

      /* ================= 8 挑战：窗口与带子 ================= */
      {
        id: 'band', kind: 'challenge', title: '窗口与带子', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '计算器说 $\\sin 37^\\circ\\approx 0.6018150231$，等于在承诺：**误差小于 $10^{-10}$**。"无限靠近"如果只是一句口号，就兑现不了这种承诺。下面的游戏把它变成可以检验的事：你要多准，我就能做到多准。',
          });
          U.paras(text, [
            '"想让 $f(x)$ 离极限多近都行"——这句话可以变成一个游戏。',
            '函数 $f(x)=\\dfrac{x^3-1}{x-1}$ 在 $x=1$ 处也有个洞，它的极限是 $3$。',
            '金色的**带子**是目标：$f(x)$ 必须落在 $3$ 上下 $\\varepsilon$ 之内。你要在 $x=1$ 两侧开一扇蓝色的**窗口**，让窗口里的整段曲线都待在带子中。',
            '窗口太宽，曲线会跑出带子；太窄当然没问题，但不够漂亮。**拖动圆点，找到尽可能宽的窗口**（达到最宽的八成即可）。',
          ]);
          const status = el('div');
          text.appendChild(status);

          const g = x => x * x + x + 1;              // 与 (x^3-1)/(x-1) 在 x≠1 处相同
          const EPS = [0.5, 0.1, 0.02];
          const dmax = e => (-3 + Math.sqrt(9 + 4 * e)) / 2;
          let round = 0, delta = dmax(EPS[0]) * 2.2, fails = 0, finished = false;
          const results = [];

          const viewFor = r => { const e = EPS[r], d = dmax(e); return [1 - 3.4 * d, 1 + 3.4 * d, 3 - 2.6 * e, 3 + 2.6 * e]; };
          const F = W.figure(fig, { title: '$y=\\frac{x^3-1}{x-1}$ 在 $x=1$ 附近' });
          const v0 = viewFor(0);
          const p = new Plot(F.body, {
            xmin: v0[0], xmax: v0[1], ymin: v0[2], ymax: v0[3], height: 360, axes: false,
            draw(p) {
              const c = C(), e = EPS[Math.min(round, 2)];
              const v = p.v;
              p.rect(v.xmin - 1, 3 - e, v.xmax - v.xmin + 2, 2 * e, { fill: Theme.a('gold', .16) });
              p.hline(3 + e, { color: c.gold, dash: [5, 4], width: 1.2 });
              p.hline(3 - e, { color: c.gold, dash: [5, 4], width: 1.2 });
              p.hline(3, { color: Theme.a('gold', .5), dash: [2, 5], width: 1 });
              p.labelPx('3 + ε', 8, p.Y(3 + e) - 10, { size: 12, color: c.gold, num: true });
              p.labelPx('3 − ε', 8, p.Y(3 - e) + 11, { size: 12, color: c.gold, num: true });
              p.rect(1 - delta, v.ymin - 1, 2 * delta, v.ymax - v.ymin + 2, { fill: Theme.a('blue', .09) });
              p.vline(1 - delta, { color: c.blue, dash: [5, 4], width: 1.2 });
              p.vline(1 + delta, { color: c.blue, dash: [5, 4], width: 1.2 });
              p.vline(1, { color: Theme.a('blue', .4), dash: [2, 5], width: 1 });
              p.fn(g, { color: Theme.a('blue', .45), width: 2 });
              // 窗口内的曲线：在带内绿色，出带红色
              const N = 160;
              for (let i = 0; i < N; i++) {
                const xa = 1 - delta + 2 * delta * i / N, xb = 1 - delta + 2 * delta * (i + 1) / N;
                const inside = Math.abs(g((xa + xb) / 2) - 3) < e;
                p.seg(xa, g(xa), xb, g(xb), { color: inside ? c.green : c.accent, width: 3.2 });
              }
              p.hole(1, 3, { color: c.ink2 });
              p.labelPx('δ = ' + U.sig(delta, 3), p.X(1 + delta) + 20, p.H - 36, { size: 12.5, color: c.blue, num: true, bg: true });
              p.labelPx('ε = ' + e, p.W - 10, 16, { size: 13, color: c.gold, num: true, align: 'right', bg: true });
            },
          });
          const hy = () => p.v.ymin + (p.v.ymax - p.v.ymin) * 0.1;
          p.handle({ get: () => [1 + delta, hy()], set: x => { delta = U.clamp(x - 1, dmax(EPS[round] || .02) * .05, dmax(EPS[round] || .02) * 3.3); live(); }, color: 'blue' });
          p.handle({ get: () => [1 - delta, hy()], set: x => { delta = U.clamp(1 - x, dmax(EPS[round] || .02) * .05, dmax(EPS[round] || .02) * 3.3); live(); }, color: 'blue' });

          const submit = W.btn('就这么宽！', () => check(), { kind: 'primary', small: true, icon: 'check' });
          const info = el('div', { class: 'score-line' });
          F.controls.append(submit, info);
          const tbl = W.table(fig, ['回合', '带子 $\\varepsilon$', '你的窗口 $\\delta$', '$\\delta\\,/\\,\\varepsilon$']);

          function valid() { return g(1 + delta) - 3 < EPS[round] && 3 - g(1 - delta) < EPS[round]; }
          function live() {
            if (finished) return;
            info.innerHTML = '第 <b>' + (round + 1) + '</b> / 3 回合　·　' + (valid() ? '<span class="hl-green">窗口内全部在带子里</span>' : '<span class="hl-accent">有一段跑出了带子</span>');
            p.request();
          }
          function check() {
            if (finished) return;
            const e = EPS[round], dm = dmax(e);
            status.innerHTML = '';
            if (!valid()) { fails++; W.callout(status, { kind: 'think', title: '跑出去了', text: '窗口边缘处的曲线已经离开了带子。把窗口收窄一些。' }); return; }
            if (delta < dm * 0.8) { fails++; W.callout(status, { kind: 'think', title: '还能更宽', text: '这个窗口确实可行，但它太保守了。试着把窗口拉宽，直到曲线**刚好**碰到带子的边缘。' }); return; }
            results.push([round + 1, e, U.sig(delta, 3), U.fmt(delta / e, 3)]);
            tbl.rows(results);
            round++;
            if (round >= 3) return finish();
            W.callout(status, { kind: 'good', title: '漂亮', text: '带子变窄了——画面也会跟着放大。再来一次。' });
            const from = [p.v.xmin, p.v.xmax, p.v.ymin, p.v.ymax], to = viewFor(round);
            delta = dmax(EPS[round]) * 2.2;
            U.tween(700, k => p.setView(...from.map((a, i) => a + (to[i] - a) * k)));
            live();
          }
          function finish() {
            finished = true;
            submit.disabled = true;
            const stars = fails <= 1 ? 3 : fails <= 3 ? 2 : 1;
            ctx.stars(stars);
            ctx.complete();
            info.innerHTML = '';
            info.appendChild(W.starsRow(stars));
            info.appendChild(el('span', { text: '失误 ' + fails + ' 次' }));
            status.innerHTML = '';
            W.callout(status, {
              kind: 'key', title: '这就是极限的含义',
              text: '无论带子收得多窄，你**总能**找到一扇窗口，让窗口里的 $f(x)$ 全部落进带子。这就是"$\\lim\\limits_{x\\to1}f(x)=3$"最精确的意思。\n\n再看表格最后一列：$\\delta/\\varepsilon$ 总是接近 $\\frac13$。为什么偏偏是 $\\frac13$？它和曲线在 $x=1$ 处有多**陡**有关——到第三章你就会知道答案。',
            });
            status.appendChild(W.btn('再玩一次', () => { round = 0; fails = 0; finished = false; results.length = 0; tbl.rows([]); submit.disabled = false; delta = dmax(EPS[0]) * 2.2; p.setView(...viewFor(0)); status.innerHTML = ''; live(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          }
          live();
        },
      },

      /* ================= 9 高观点：ε–δ ================= */
      {
        id: 'epsdelta', kind: 'deep', title: 'ε–δ：把窗口游戏写成一句话',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['上一幕的游戏不只是游戏。19 世纪，柯西和魏尔斯特拉斯正是用它，把"无限靠近"这种含糊的说法，翻译成了一句不含"无限"二字的话：']);
          W.keybox(text, {
            title: '极限的 ε–δ 定义',
            tex: '\\lim_{x\\to a}f(x)=L',
            note: '意思是：对**任意** $\\varepsilon>0$，都**存在** $\\delta>0$，使得只要 $0<|x-a|<\\delta$，就有 $|f(x)-L|<\\varepsilon$。',
          });
          L.ul(text, [
            '"对任意 $\\varepsilon>0$"——对手可以随便给一条带子，多窄都行；',
            '"都存在 $\\delta>0$"——你总能开出一扇窗口；',
            '"$0<|x-a|<\\delta$"——窗口里的 $x$，但不包括 $a$ 本身，那里可以是个洞；',
            '"$|f(x)-L|<\\varepsilon$"——这些 $x$ 对应的函数值，全都落在带子里。',
          ]);
          U.paras(text, [
            '右边替你做了一件事：给定 $\\varepsilon$，自动算出**最宽**的可行窗口。注意 $\\delta$ 往往由**更陡**的那一侧决定——窗口必须左右一样宽。',
            '换成"跳跃"试试：有人声称那里的极限是 $1$。可无论带子取多窄，左边的函数值都在 $-1$ 附近，一扇可行的窗口也开不出来——定义斩钉截铁地说：**不是 1**。',
          ]);
          L.h(text, '顺带一提：实数里没有"洞"');
          U.paras(text, [
            '极限要有地方"落脚"。看这串数：$1.4,\\ 1.41,\\ 1.414,\\ 1.4142,\\ \\ldots$ 它们都是有限小数，也就是**分数**（有理数），一个比一个更逼近 $\\sqrt2$。',
            '可 $\\sqrt2$ 本身不是分数——古希腊人就证明了：没有哪个分数的平方恰好等于 $2$。右下的表格里，$a_n^2$ 离 $2$ 越来越近，却总差那么一点。',
            '如果数轴上只有分数，这串数就"无处落脚"：在 $\\sqrt2$ 的位置有一个洞。**实数**把所有这样的洞都补上了——任何一串越挤越紧的数，都有一个实数作为它的极限。这叫实数的**完备性**，整个微积分就建立在它上面。',
          ]);

          const FN = {
            sq: { label: '$x^2$', cap: '$f(x)=x^2$，$a=1$，$L=1$', f: x => x * x, a: 1, L: 1, hmax: 4 },
            sinc: { label: '$\\frac{\\sin x}{x}$', cap: '$f(x)=\\frac{\\sin x}{x}$，$a=0$，$L=1$（在 $0$ 处无定义）', f: x => Math.sin(x) / x, a: 0, L: 1, hmax: 4, hole: true },
            jump: { label: '跳跃', cap: '左边 $f(x)=\\frac x3-1$，右边 $f(x)=\\frac x3+1$；有人声称 $\\lim\\limits_{x\\to0}f(x)=1$', f: x => (x < 0 ? x / 3 - 1 : x / 3 + 1), a: 0, L: 1, hmax: 4, hole: true, jump: true },
          };
          let key = 'sq', eps = 0.3, res = { dl: 0, dr: 0, d: 0 };
          /** 每一侧最远能走多远而不出带子；δ 取两者中较小的 */
          function solve() {
            const F = FN[key];
            const side = s => {
              const bad = h => !(Math.abs(F.f(F.a + s * h) - F.L) < eps);
              let h = 1e-7;
              if (bad(h)) return 0;
              while (h < F.hmax) {
                const h2 = h * 1.12;
                if (bad(h2)) {
                  let lo = h, hi = h2;
                  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (bad(m)) hi = m; else lo = m; }
                  return lo;
                }
                h = h2;
              }
              return F.hmax;
            };
            const dl = side(-1), dr = side(1);
            res = { dl, dr, d: Math.min(dl, dr) };
          }
          solve();
          const view = () => {
            const F = FN[key], X = res.d > 0 ? res.d * 2.7 : eps * 3.2;
            return [F.a - X, F.a + X, F.L - 2.5 * eps, F.L + 2.5 * eps];
          };

          const F1 = W.figure(fig, { title: '给定带子 $\\varepsilon$，最宽的窗口 $\\delta$' });
          const v0 = view();
          const p = new Plot(F1.body, {
            xmin: v0[0], xmax: v0[1], ymin: v0[2], ymax: v0[3], height: 300, axes: false,
            draw(p) {
              const c = C(), F = FN[key], v = p.v, e = eps, d = res.d;
              p.rect(v.xmin - 1, F.L - e, v.xmax - v.xmin + 2, 2 * e, { fill: Theme.a('gold', .15) });
              p.hline(F.L + e, { color: c.gold, dash: [5, 4], width: 1.2 });
              p.hline(F.L - e, { color: c.gold, dash: [5, 4], width: 1.2 });
              p.hline(F.L, { color: Theme.a('gold', .5), dash: [2, 5], width: 1 });
              p.labelPx('L + ε', 8, p.Y(F.L + e) - 10, { size: 12, color: c.gold, num: true });
              p.labelPx('L − ε', 8, p.Y(F.L - e) + 11, { size: 12, color: c.gold, num: true });
              if (d > 0) {
                p.rect(F.a - d, v.ymin - 1, 2 * d, v.ymax - v.ymin + 2, { fill: Theme.a('blue', .08) });
                p.vline(F.a - d, { color: c.blue, dash: [5, 4], width: 1.2 });
                p.vline(F.a + d, { color: c.blue, dash: [5, 4], width: 1.2 });
              }
              p.vline(F.a, { color: Theme.a('blue', .35), dash: [2, 5], width: 1 });
              const faint = { color: Theme.a('blue', .45), width: 2 };
              if (F.jump) { p.fn(F.f, Object.assign({ to: -1e-9 }, faint)); p.fn(F.f, Object.assign({ from: 1e-9 }, faint)); }
              else p.fn(F.f, Object.assign({ res: 1 }, faint));
              if (d > 0) p.fn(F.f, { from: F.a - d, to: F.a + d, color: c.green, width: 3.2 });
              // 两侧曲线离开带子的地方：较近的那一侧"卡住"了窗口
              [[-1, res.dl], [1, res.dr]].forEach(([s, h]) => {
                if (!(h > 0) || h >= F.hmax) return;
                const x = F.a + s * h, tight = h <= res.d + 1e-12;
                p.dot(x, F.f(x), { color: tight ? c.accent : Theme.a('accent', .45), r: tight ? 4.6 : 3.4 });
                if (tight) p.label('卡住窗口的一侧', x, F.f(x), { dx: s > 0 ? 10 : -10, dy: F.f(x) > F.L ? -14 : 14, align: s > 0 ? 'left' : 'right', size: 11.5, color: c.accent, bg: true });
              });
              if (F.hole) p.hole(F.a, F.L, { color: c.ink2 });
              else p.dot(F.a, F.L, { color: c.ink2, r: 3 });
              if (d > 0) p.labelPx('δ = ' + U.sig(d, 3), p.X(F.a + d) + 8, p.H - 18, { size: 12.5, color: c.blue, num: true, bg: true });
              p.labelPx('ε = ' + U.sig(e, 3), p.W - 10, 16, { size: 13, color: c.gold, num: true, align: 'right', bg: true });
              if (F.jump) {
                p.labelPx('左侧的 f(x) 都在 −1 附近，远在带子下方 ↓', 10, p.H - 18, { size: 12, color: c.accent, bg: true });
                p.labelPx('一扇窗口也开不出来', p.X(F.a), 42, { size: 13, color: c.accent, align: 'center', bg: true });
              }
            },
          });
          const seg = W.seg(Object.keys(FN).map(k => ({ label: FN[k].label, value: k })), { value: key, onChange: v => { key = v; update(); } });
          const sl = W.slider({ label: '带子 $\\varepsilon$', min: 0.001, max: 1, log: true, value: eps, color: 'gold', fmt: v => U.sig(v, 2), onInput: v => { eps = v; stop(); update(); } });
          let anim = null;
          const shrink = W.playBtn(on => {
            if (on) {
              if (eps <= 0.0011) eps = 1;
              anim = U.loop(dt => { eps = Math.max(0.001, eps * Math.pow(10, -dt * 0.6)); sl.value = eps; update(); if (eps <= 0.001) { shrink.playing = false; return false; } });
            } else if (anim) anim.stop();
          }, { small: true, label: '让 ε 一路缩小' });
          function stop() { if (anim) anim.stop(); shrink.playing = false; }
          F1.controls.append(seg, shrink, sl);
          const ro = W.readouts(fig);
          const rE = W.readout('$\\varepsilon$', { parent: ro, color: 'gold' });
          const rLft = W.readout('左侧最远', { parent: ro });
          const rRgt = W.readout('右侧最远', { parent: ro });
          const rD = W.readout('最大 $\\delta$', { parent: ro, color: 'blue', big: true });
          const rQ = W.readout('$\\delta/\\varepsilon$', { parent: ro });
          function update() {
            solve();
            p.setView(...view());
            const F = FN[key];
            const side = h => (h >= F.hmax ? '∞' : h > 0 ? U.sig(h, 4) : '<span class="hl-accent">0</span>');
            rE.set(U.sig(eps, 3)); rLft.set(side(res.dl)); rRgt.set(side(res.dr));
            rD.set(res.d > 0 ? U.sig(res.d, 4) : '<span class="hl-accent">不存在</span>');
            rQ.set(res.d > 0 ? U.fmt(res.d / eps, 3) : '—');
            F1.setCaption(F.cap);
            if (eps < 0.01 && res.d > 0) ctx.award('lim-x-eps');
          }
          update();

          /* --- 图二：有理数逼近 √2（用 BigInt 精确计算） --- */
          const tenP = k => 10n ** BigInt(k);
          function isqrt(N) {
            let x = BigInt(Math.floor(Math.sqrt(Number(N))));
            while (x * x > N) x -= 1n;
            while ((x + 1n) * (x + 1n) <= N) x += 1n;
            return x;
          }
          const dec = (m, k) => { const s = m.toString().padStart(k + 1, '0'); return s.slice(0, s.length - k) + '.' + s.slice(s.length - k); };
          const sciBig = (d, k) => { const s = d.toString(); return s[0] + (s.length > 1 ? '.' + s.slice(1, 3) : '') + '×10' + sup(s.length - 1 - k); };
          let nd = 4;
          const F2 = W.figure(fig, { title: '有理数逼近 $\\sqrt2$' });
          const tb = W.table(F2.body, ['$n$', '$a_n$', '$a_n^2$', '$2-a_n^2$']);
          tb.el.style.padding = '4px 8px 6px';
          const sl2 = W.slider({ label: '小数位数 $n$', min: 1, max: 12, step: 1, value: nd, fmt: v => String(v), onInput: v => { nd = v; upd2(); } });
          F2.controls.append(sl2);
          F2.setCaption('每个 $a_n$ 都是分数（例如 $1.414=\\frac{1414}{1000}$），平方都比 $2$ 小，但越来越近。它们逼近的 $\\sqrt2$ 却不是分数。');
          function upd2() {
            const rows = [];
            for (let k = Math.max(1, nd - 4); k <= nd; k++) {
              const m = isqrt(2n * tenP(2 * k));
              const sq = dec(m * m, 2 * k);
              rows.push([String(k), dec(m, k), sq.length > 16 ? sq.slice(0, 16) + '…' : sq, sciBig(2n * tenP(2 * k) - m * m, 2 * k)]);
            }
            tb.rows(rows, rows.length - 1);
          }
          upd2();
        },
      },

      /* ================= 10 讲解：左右 ================= */
      {
        id: 'sides', kind: 'lesson', title: '左边、右边',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '$x$ 可以从**左边**靠近 $a$，也可以从**右边**靠近。只有两边去往**同一个数**，极限才存在。',
            '右边有四个函数，它们都在 $x=0$ 处出了点状况。拖动两个圆点，让它们一左一右逼近 $0$，看看会发生什么。',
          ]);
          const verdict = el('div');
          text.appendChild(verdict);

          const FUN = {
            ok: { f: x => 0.5 * x * x + 0.6, tex: 'f(x)=\\tfrac12x^2+0.6', say: '两侧都靠近 $0.6$。极限存在：$\\lim\\limits_{x\\to0}f(x)=0.6$。', tag: ['极限存在', 'green'] },
            jump: { f: x => (x < 0 ? x / 3 - 1 : x / 3 + 1), tex: 'f(x)=\\begin{cases}x/3-1,&x<0\\\\x/3+1,&x>0\\end{cases}', say: '左边靠近 $-1$，右边靠近 $1$——两边意见不合，极限**不存在**。这叫"跳跃"。', tag: ['左右不同', 'accent'], jump: true },
            blow: { f: x => 1 / x, tex: 'f(x)=\\dfrac1x', say: '左边冲向 $-\\infty$，右边冲向 $+\\infty$。函数值没有靠近任何一个数，极限**不存在**。', tag: ['趋于无穷', 'accent'] },
            wave: { f: x => Math.sin(1 / x), tex: 'f(x)=\\sin\\dfrac1x', say: '越靠近 $0$，曲线摆动得越疯狂，在 $-1$ 与 $1$ 之间来回无穷多次，永远不会安定下来。极限**不存在**。', tag: ['振荡', 'accent'] },
          };
          let key = 'ok', dl = 1.6, dr = 1.6;
          const F = W.figure(fig, { title: '从两侧逼近 $x=0$' });
          const p = new Plot(F.body, {
            xmin: -3, xmax: 3, ymin: -2.6, ymax: 2.6, height: 360,
            draw(p) {
              const c = C(), fn = FUN[key];
              if (key === 'wave') p.fn(fn.f, { color: c.blue, res: .35, width: 1.6 });
              else if (key === 'jump') { p.fn(fn.f, { color: c.blue, to: -1e-9 }); p.fn(fn.f, { color: c.blue, from: 1e-9 }); p.hole(0, -1); p.hole(0, 1); }
              else p.fn(fn.f, { color: c.blue });
              for (const [x, col] of [[-dl, c.violet], [dr, c.green]]) {
                const y = fn.f(x);
                const yc = U.clamp(y, p.v.ymin, p.v.ymax);
                p.seg(x, 0, x, yc, { color: col, dash: [4, 4], width: 1.3 });
                if (y >= p.v.ymin && y <= p.v.ymax) p.dot(x, y, { color: col, r: 4.5 });
                else p.arrow(x, U.clamp(y, p.v.ymin, p.v.ymax) - Math.sign(y) * .5, x, yc - Math.sign(y) * .08, { color: col, width: 2 });
              }
            },
          });
          p.handle({ get: () => [-dl, 0], set: x => { dl = U.clamp(-x, 0.002, 2.9); update(); }, color: 'violet' });
          p.handle({ get: () => [dr, 0], set: x => { dr = U.clamp(x, 0.002, 2.9); update(); }, color: 'green' });
          const both = W.slider({ label: '两侧一起靠近', min: 0.002, max: 2, log: true, value: 1.6, fmt: v => '±' + U.sig(v, 2), color: 'ink-2', onInput: v => { dl = dr = v; update(); } });
          const seg = W.seg([{ label: '正常', value: 'ok' }, { label: '跳跃', value: 'jump' }, { label: '爆炸', value: 'blow' }, { label: '振荡', value: 'wave' }], { value: key, onChange: v => { key = v; update(); } });
          F.controls.append(seg, both);
          const ro = W.readouts(fig);
          const rl = W.readout('左侧 $f(-d)$', { parent: ro, color: 'violet' });
          const rr = W.readout('右侧 $f(d)$', { parent: ro, color: 'green' });
          const rt = W.readout('函数', { parent: ro });
          function update() {
            const fn = FUN[key];
            rl.set(U.fmt(fn.f(-dl), 4)); rr.set(U.fmt(fn.f(dr), 4));
            rt.set(U.tex(fn.tex));
            verdict.innerHTML = '';
            if (Math.max(dl, dr) < 0.06) {
              const box = el('div', { class: 'result' }, el('div', { class: 'r-head' }, el('span', { class: 'r-title', html: U.tex(fn.tex) }), W.tag(fn.tag[0], fn.tag[1])), el('div', { html: U.md(fn.say) }));
              verdict.appendChild(box);
              ctx.state['seen_' + key] = true; ctx.save();
            } else {
              verdict.appendChild(el('p', { class: 'muted small', html: U.md('（把两个圆点都拖到离 $0$ 很近的地方，结论会出现在这里。）') }));
            }
            p.request();
          }
          update();
        },
      },

      /* ================= 11 讲解：sin x / x ================= */
      {
        id: 'sinx', kind: 'lesson', title: '一个重要的极限',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, {
            text: '终极问题绕不开 $\\sin$。到第五章求 $\\sin$ 的导数时，会撞上 $\\frac{\\sin h}{h}$ 在 $h\\to0$ 时的样子——$\\frac00$ 又出现了。现在先把它弄清楚。',
          });
          U.paras(text, [
            '有一个极限，后面会反复用到：',
            '$$\\lim_{x\\to 0}\\frac{\\sin x}{x}=1$$',
            '这里的 $x$ 用**弧度**度量：在半径为 $1$ 的圆上，角 $x$ 对着的**弧长**恰好就是 $x$。而 $\\sin x$ 是那段竖直的线段。',
            '当角很大时，弧（朱色）明显比竖线（蓝色）长。把角调小，并打开"**跟随放大**"——你会看到，弧和竖线越来越难以分辨。',
          ]);
          W.callout(text, {
            kind: 'note', title: '夹在中间',
            text: '从图上可以看出：竖线 < 弧 < 切线，也就是 $\\sin x < x < \\tan x$。两边同除以 $\\sin x$ 再取倒数，得到 $$\\cos x<\\frac{\\sin x}{x}<1.$$ 当 $x\\to0$ 时 $\\cos x\\to1$，夹在中间的 $\\frac{\\sin x}{x}$ 也只能去往 $1$。',
          });

          let x = 1.0, zoom = false, showTan = true;
          const F = W.figure(fig, { title: '单位圆上的小角' });
          const BASE = [-0.22, 1.42, -0.22, 1.32];
          const p = new Plot(F.body, {
            xmin: BASE[0], xmax: BASE[1], ymin: BASE[2], ymax: BASE[3], equal: true, height: 360, xlabel: '', ylabel: '',
            draw(p) {
              const c = C();
              p.arc(0, 0, 1, 0, Math.PI / 2, { color: c.axis, width: 1.3 });
              p.seg(0, 0, Math.cos(x), Math.sin(x), { color: c.ink2, width: 1.3 });
              p.seg(0, 0, 1, 0, { color: c.ink2, width: 1.3 });
              if (showTan) {
                p.seg(1, 0, 1, Math.tan(x), { color: c.violet, width: 2.4 });
                p.seg(Math.cos(x), Math.sin(x), 1, Math.tan(x), { color: Theme.a('violet', .5), width: 1.1, dash: [3, 3] });
              }
              p.arc(0, 0, 1, 0, x, { color: c.accent, width: 3.2 });
              p.seg(Math.cos(x), 0, Math.cos(x), Math.sin(x), { color: c.blue, width: 3 });
              p.dot(Math.cos(x), Math.sin(x), { color: c.ink, r: 3.5 });
              const s = p.sx(1) * x;
              if (s > 26) {
                p.label('x', Math.cos(x / 2) * 1.0, Math.sin(x / 2), { dx: 12, color: c.accent, math: true, size: 16 });
                p.label('sin x', Math.cos(x), Math.sin(x) / 2, { dx: -8, align: 'right', color: c.blue, math: true, size: 15, bg: true });
                if (showTan) p.label('tan x', 1, Math.min(Math.tan(x), p.v.ymax - .05) * .8, { dx: 8, color: c.violet, math: true, size: 15, bg: true });
              }
            },
          });
          const sl = W.slider({ label: '角 $x$（弧度）', min: 0.004, max: 1.2, log: true, value: x, fmt: v => U.sig(v, 3), onInput: v => { x = v; update(); } });
          const zb = el('label', { class: 'toggle' }, el('input', { type: 'checkbox' }), el('span', { class: 'tg' }), el('span', { class: 'small', text: '跟随放大' }));
          zb.querySelector('input').addEventListener('change', e => { zoom = e.target.checked; update(); });
          const tb = el('label', { class: 'toggle' }, el('input', { type: 'checkbox', checked: true }), el('span', { class: 'tg' }), el('span', { class: 'small', text: '显示切线段' }));
          tb.querySelector('input').addEventListener('change', e => { showTan = e.target.checked; p.request(); });
          F.controls.append(sl, zb, tb);
          const ro = W.readouts(fig);
          const r1 = W.readout('弧长 $x$', { parent: ro, color: 'accent' });
          const r2 = W.readout('$\\sin x$', { parent: ro, color: 'blue' });
          const r3 = W.readout('$\\dfrac{\\sin x}{x}$', { parent: ro, big: true });

          const F2 = W.figure(fig, { title: '$y=\\frac{\\sin x}{x}$ 的图像' });
          const q = new Plot(F2.body, {
            xmin: -9, xmax: 9, ymin: -0.5, ymax: 1.3, height: 170,
            draw(q) {
              const c = C();
              q.fn(t => Math.sin(t) / t, { color: c.blue, width: 2 });
              q.hole(0, 1, { color: c.blue });
              q.dot(x, Math.sin(x) / x, { color: c.accent, r: 4.5 });
              q.dot(-x, Math.sin(x) / x, { color: Theme.a('accent', .5), r: 3.5 });
            },
          });
          function update() {
            r1.set(U.fmt(x, 5)); r2.set(U.fmt(Math.sin(x), 5)); r3.set(U.fmt(Math.sin(x) / x, 6));
            if (zoom) {
              const w = Math.tan(x);
              const box = [1 - 1.25 * w, 1 + 0.45 * w, -0.28 * w, 1.25 * w];
              if (box[1] - box[0] < BASE[1] - BASE[0]) p.setView(...box); else p.setView(...BASE);
            } else p.setView(...BASE);
            p.request(); q.request();
            if (x < 0.05) ctx.award('sinx-x');
          }
          update();
        },
      },

      /* ================= 12 应用：复利与 e（先讲 e 从哪里来） ================= */
      {
        id: 'compound', kind: 'world', tag: '经济学', title: '复利与 e',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const bal = (n, k) => Math.exp(k * Math.log1p(1 / n));   // (1+1/n)^k，用 log1p 保证 n 很大时也准
          W.why(text, {
            text: '计算器上有一个 $\\e^x$ 键。$\\e$ 这个数不是谁随手规定的——它是从一个实实在在的金钱问题里冒出来的，而且只有用"极限"才抓得住它。',
          });
          U.paras(text, [
            '把钱存进银行，每到"结息"的日子，利息就加进本金。从此利息也开始生利息——这叫**复利**。',
            '设想一家慷慨得离谱的银行：存 1 元，年利率 100%。一年结息一次，年底连本带利是 $1\\times(1+1)=2$ 元。',
            '改成半年结一次：每次付一半的利率，即 50%。年底是 $\\left(1+\\frac12\\right)^2=2.25$ 元——多出的 2 毛 5，是上半年的利息在下半年生出来的。',
            '按季度、按月、按天……结息越勤，钱越多。一直勤下去，钱会不会多到无穷？',
          ]);
          W.keybox(text, { title: '一年结息 n 次', tex: '\\left(1+\\frac1n\\right)^n', note: '每次的利率是 $\\frac1n$，一年乘 $n$ 次。' });
          U.paras(text, ['拖动右边的滑块。余额确实在涨，但涨得越来越慢，最后停在 $2.71828\\ldots$ 附近——1683 年，数学家雅各布·伯努利研究的正是这个复利问题，他算出这个数在 $2$ 和 $3$ 之间；后来欧拉用字母 $\\e$ 记它。令 $x=\\frac1n$，就有 $\\left(1+\\frac1n\\right)^n=(1+x)^{1/x}$——下一幕的数值侦探会再见到它。']);
          const PRE = [['每年', 1], ['每半年', 2], ['每季度', 4], ['每月', 12], ['每天', 365], ['每小时', 8760], ['每分钟', 525600], ['每秒', 31536000]];
          const tb = W.table(text, ['结息方式', '$n$', '年底余额（元）']);
          tb.rows(PRE.map(([s, n]) => [s, fmtInt(n), U.fmt(bal(n, n), 8)]).concat([['无穷多次（极限）', '∞', U.fmt(Math.E, 8)]]), PRE.length);
          W.callout(text, {
            kind: 'world', title: '连续复利',
            text: '把 $n$ 推向无穷，相当于"每时每刻都在结息"，叫作**连续复利**：1 元一年后变成 $\\e$ 元，$t$ 年后变成 $\\e^t$ 元（右上图的紫色曲线）。金融里给债券、期权定价时，常用的正是这种算法。',
          });
          U.paras(text, ['现实里的利率可没这么夸张。年利率 5% 时，一年一结得 1.05 元；就算连续复利，也只有 $\\e^{0.05}\\approx' + U.fmt(Math.exp(0.05), 5) + '$ 元，多出 ' + U.fmt(Math.exp(0.05) - 1.05, 5) + ' 元而已。但"结息越勤，越接近 $\\e$ 的某次方"，道理完全一样。']);

          let n = 1;
          const F = W.figure(fig, { title: '一年里的余额（元）' });
          const p = new Plot(F.body, {
            xmin: -0.06, xmax: 1.24, ymin: 0.7, ymax: 3.35, height: 270, xlabel: '', ylabel: '', ystep: 0.5,
            draw(p) {
              const c = C();
              p.hline(Math.E, { color: c.gold, dash: [5, 4], width: 1.2 });
              p.labelPx('e ≈ 2.71828', p.W - 10, p.Y(Math.E) - 11, { size: 12, color: c.gold, num: true, align: 'right' });
              p.fn(Math.exp, { from: 0, to: 1, color: c.violet, width: 1.8 });
              if (n <= 300) {
                const pts = [[0, 1]];
                for (let k = 0; k < n; k++) { const t1 = (k + 1) / n; pts.push([t1, bal(n, k)]); pts.push([t1, bal(n, k + 1)]); }
                p.path(pts, { color: c.blue, width: 2.2 });
              } else p.fn(t => bal(n, Math.floor(t * n + 1e-9)), { from: 0, to: 1, color: c.blue, width: 2.2, res: 1 });
              const end = bal(n, n);
              p.dot(1, end, { color: c.blue, r: 4.5 });
              p.label(U.fmt(end, 5), 1, end, { dx: 9, size: 12, color: c.blue, num: true, bg: true });
              p.labelPx('— 一年结 ' + fmtInt(n) + ' 次', p.X(0) + 10, 16, { size: 12, color: c.blue });
              p.labelPx('— 连续复利 eᵗ', p.X(0) + 10, 34, { size: 12, color: c.violet });
              p.labelPx('t（年）', p.W - 10, p.H - 12, { size: 11.5, color: c.muted, align: 'right' });
            },
          });
          const SEGP = PRE.slice(0, 6).map(q => q[1]);
          const seg = W.seg(PRE.slice(0, 6).map(([s, v]) => ({ label: s, value: v })), { value: 1, onChange: v => { n = v; sl.value = v; update(); } });
          const sl = W.slider({ label: '一年结息 $n$ 次', min: 1, max: 100000, log: true, value: 1, fmt: v => fmtInt(v), onInput: v => { n = Math.max(1, Math.round(v)); update(); } });
          F.controls.append(seg, sl);
          const F2 = W.figure(fig, { title: '$n$ 越大，越接近 $\\e$' });
          const q = new Plot(F2.body, {
            xmin: -0.3, xmax: 5.35, ymin: 1.88, ymax: 2.84, height: 170, xlabel: '', ylabel: '', xstep: 1, ystep: 0.2,
            xfmt: v => ['1', '10', '100', '1000', '10⁴', '10⁵'][Math.round(v)] || '',
            draw(q) {
              const c = C();
              q.hline(Math.E, { color: c.gold, dash: [5, 4], width: 1.2 });
              q.fn(x => { const m = Math.pow(10, x); return Math.exp(m * Math.log1p(1 / m)); }, { from: 0, to: 5.3, color: c.blue, width: 2 });
              q.dot(Math.log10(n), bal(n, n), { color: c.accent, r: 5 });
              q.labelPx('横轴：n（每格放大 10 倍）', q.W - 8, q.H - 30, { size: 11.5, color: c.muted, align: 'right' });
            },
          });
          const ro = W.readouts(fig);
          const rN = W.readout('$n$', { parent: ro });
          const rB = W.readout('年底余额 $\\left(1+\\frac1n\\right)^n$', { parent: ro, color: 'blue', big: true });
          const rG = W.readout('离 $\\e$ 还差', { parent: ro, color: 'gold' });
          function update() {
            seg.value = SEGP.includes(n) ? n : null;
            const b = bal(n, n);
            rN.set(fmtInt(n)); rB.set(U.fmt(b, 8)); rG.set(sci(Math.E - b, 3));
            p.request(); q.request();
          }
          update();
        },
      },

      /* ================= 13 挑战：数值侦探 ================= */
      {
        id: 'detective', kind: 'challenge', title: '数值侦探', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body, { even: true });
          U.paras(text, [
            '有些极限一眼看不出来。这时可以当一回**侦探**：用计算器把 $x$ 代入离目标很近的数，看函数值往哪儿聚。',
            '一共五道题。每题先用右边的"**探测器**"采集线索，再选出答案。**只有一次作答机会**。',
          ]);
          const qbox = el('div');
          text.appendChild(qbox);

          const near0 = [-0.1, -0.01, -0.001, 0.001, 0.01, 0.1];
          const Q = [
            { tex: '\\lim_{x\\to 2}\\dfrac{x^2-4}{x-2}', f: x => (x * x - 4) / (x - 2), probes: [1.9, 1.99, 1.999, 2.001, 2.01, 2.1], options: ['$0$', '$2$', '$4$', '不存在'], answer: 2, explain: '其实 $\\frac{x^2-4}{x-2}=x+2$（$x\\neq2$），所以极限是 $4$。' },
            { tex: '\\lim_{x\\to 0}\\dfrac{\\sqrt{1+x}-1}{x}', f: x => (Math.sqrt(1 + x) - 1) / x, probes: near0, options: ['$0$', '$\\tfrac12$', '$1$', '$2$'], answer: 1, explain: '数值聚向 $0.5$。（分子分母同乘 $\\sqrt{1+x}+1$，化成 $\\frac{1}{\\sqrt{1+x}+1}$，就能看出答案。）' },
            { tex: '\\lim_{x\\to 0}\\,(1+x)^{1/x}', f: x => Math.pow(1 + x, 1 / x), probes: near0, options: ['$1$（因为 $1$ 的任何次方都是 $1$）', '$2$', '约 $2.718$', '$+\\infty$'], answer: 2, explain: '底数趋于 $1$、指数趋于无穷，两股力量拉扯，最后停在 $2.71828\\ldots$——这个数叫作 $\\e$，后面还会见到它。', card: 'e-limit' },
            { tex: '\\lim_{x\\to 0}\\dfrac{|x|}{x}', f: x => Math.abs(x) / x, probes: near0, options: ['$-1$', '$0$', '$1$', '不存在'], answer: 3, explain: '左边恒为 $-1$，右边恒为 $1$，左右不一致，极限不存在。' },
            { tex: '\\lim_{x\\to \\infty}\\dfrac{x^2+3x}{2x^2+1}', f: x => (x * x + 3 * x) / (2 * x * x + 1), probes: [10, 100, 1000, 1e4, 1e6], options: ['$0$', '$\\tfrac12$', '$\\tfrac32$', '$+\\infty$'], answer: 1, explain: '$x\\to\\infty$ 指 $x$ 无限增大。$x$ 很大时，分子约为 $x^2$、分母约为 $2x^2$，比值靠近 $\\frac12$。' },
          ];
          let qi = 0, correct = 0;
          const probed = [];

          const F = W.figure(fig, { title: '探测器' });
          const head = el('div', { style: { padding: '14px 16px 4px', textAlign: 'center', fontSize: '20px' } });
          const btns = el('div', { class: 'btn-row', style: { padding: '8px 16px' } });
          const custom = el('div', { style: { padding: '0 16px 6px' } });
          F.body.append(head, btns, custom);
          const tbl = W.table(F.body, ['$x$', '$f(x)$']);
          tbl.el.style.padding = '0 8px 10px';
          const prog = el('div', { class: 'score-line' });
          F.controls.appendChild(prog);

          function probe(x) {
            const y = Q[qi].f(x);
            if (!probed.some(r => r[0] === x)) probed.push([x, y]);
            probed.sort((a, b) => a[0] - b[0]);
            tbl.rows(probed.map(r => [U.sig(r[0], 6), isFinite(r[1]) ? U.fmt(r[1], 7) : '—']));
          }
          function load() {
            const q = Q[qi];
            probed.length = 0; tbl.rows([]);
            head.innerHTML = U.tex(q.tex, true);
            btns.innerHTML = '';
            q.probes.forEach(x => btns.appendChild(W.btn('x = ' + U.sig(x, 6), () => probe(x), { small: true })));
            custom.innerHTML = '';
            const inp = el('input', { type: 'text', placeholder: '自己输入一个 x', style: { width: '150px', padding: '6px 10px', border: '1px solid var(--rule)', borderRadius: '8px', background: 'var(--panel)', color: 'var(--ink)', font: '14px var(--mono)' } });
            inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { const v = U.parseNum(inp.value); if (isFinite(v)) probe(v); inp.value = ''; } });
            custom.append(inp, el('span', { class: 'small muted', text: '　回车代入' }));
            prog.innerHTML = '第 <b>' + (qi + 1) + '</b> / ' + Q.length + ' 题　·　答对 ' + correct;
            qbox.innerHTML = '';
            qbox.appendChild(el('div', { class: 'quiz-q', style: { marginTop: '1em' }, html: '第 ' + (qi + 1) + ' 题　' + U.tex(q.tex) + ' 等于？' }));
            W.quiz(qbox, {
              options: q.options, answer: q.answer, explain: q.explain,
              onResult: ok => {
                if (ok) correct++;
                if (q.card) ctx.award(q.card);
                prog.innerHTML = '第 <b>' + (qi + 1) + '</b> / ' + Q.length + ' 题　·　答对 ' + correct;
                const nb = W.btn(qi < Q.length - 1 ? '下一题' : '查看结果', () => { qi++; if (qi < Q.length) load(); else done(); }, { kind: 'primary', small: true, icon: 'right' });
                nb.style.marginTop = '12px';
                qbox.appendChild(nb);
              },
            });
          }
          function done() {
            const stars = correct >= 5 ? 3 : correct >= 4 ? 2 : correct >= 2 ? 1 : 0;
            if (stars) ctx.stars(stars);
            ctx.complete();
            ctx.award('e-limit');
            qbox.innerHTML = '';
            const r = el('div', { class: 'result' }, el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '侦探报告' }), W.starsRow(stars)),
              el('p', { html: '五题答对 <b>' + correct + '</b> 题。' + (correct === 5 ? '无懈可击。' : '数值线索有时会骗人——但只要多取几个点、两侧都看看，它通常会说实话。') }));
            r.appendChild(W.btn('再挑战一次', () => { qi = 0; correct = 0; load(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
            qbox.appendChild(r);
            prog.innerHTML = '完成';
          }
          load();
        },
      },

      /* ================= 14 高观点：雪花曲线 ================= */
      {
        id: 'koch', kind: 'deep', title: '雪花曲线：无穷长的边，有限的面积',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '从一个等边三角形出发。把每条边三等分，在中间那一段上向外长出一个小等边三角形，再擦掉那段底边。',
            '然后对新图形的**每一条**边做同样的事……无限地做下去，得到的曲线叫**科赫雪花**（瑞典数学家科赫，1904 年）。',
            '**周长**：每做一次，每条边变成 4 段、每段是原来的 $\\frac13$，周长就乘以 $\\frac43$。$n$ 次之后，周长是原来的 $\\left(\\frac43\\right)^n$ 倍——**趋于无穷**。',
            '**面积**：第 $n$ 次新长出 $3\\cdot4^{n-1}$ 个小三角形，每个的面积是原三角形的 $\\frac{1}{9^n}$。全部加起来：',
            '$$\\frac{A}{A_0}=1+\\frac13\\Big(1+\\frac49+\\big(\\tfrac49\\big)^2+\\cdots\\Big)$$',
            '$$=1+\\frac13\\times\\frac{1}{1-\\frac49}=1+\\frac13\\times\\frac95=\\frac85$$',
            '又是一个几何级数！公比 $\\frac49<1$，所以面积停在原三角形的 $\\frac85$ 倍。难怪整片雪花始终装得进右图那个虚线圆。',
          ]);
          W.callout(text, {
            kind: 'deep', title: '分形',
            text: '科赫雪花的边上处处是尖角。把它放大，看到的总是和整体一样的花样（拖动"放大"滑块试试）——这种"自相似"的图形叫**分形**。它的"维数"是 $\\frac{\\ln4}{\\ln3}\\approx' + U.fmt(Math.log(4) / Math.log(3), 3) + '$，介于线（1 维）与面（2 维）之间。',
          });
          U.paras(text, ['数学家曼德博曾问：英国的海岸线有多长？答案出人意料：尺子越短，量出来越长。海岸线就像雪花的边一样曲折——在极限下，"长度"这个说法本身就失效了。']);

          const S60 = Math.sqrt(3) / 2, R0 = 1 / Math.sqrt(3), NMAX = 7;
          const levels = [];
          (function build() {
            let pts = [0, 1, 2].map(k => { const a = Math.PI / 2 - k * 2 * Math.PI / 3; return [R0 * Math.cos(a), R0 * Math.sin(a)]; });
            levels[0] = { pts, tris: [] };
            for (let lv = 1; lv <= NMAX; lv++) {
              const np = [], tris = [], m = pts.length;
              for (let i = 0; i < m; i++) {
                const P = pts[i], Q = pts[(i + 1) % m];
                const vx = (Q[0] - P[0]) / 3, vy = (Q[1] - P[1]) / 3;
                const A = [P[0] + vx, P[1] + vy], B = [P[0] + 2 * vx, P[1] + 2 * vy];
                const T = [A[0] + vx * 0.5 - vy * S60, A[1] + vx * S60 + vy * 0.5];   // 顺时针走，向左转 60° 就是朝外
                np.push(P, A, T, B);
                tris.push([A, T, B]);
              }
              pts = np;
              levels[lv] = { pts, tris };
            }
          })();

          let n = 2, zoom = 1;
          const F = W.figure(fig, { title: '科赫雪花' });
          const p = new Plot(F.body, {
            xmin: -0.7, xmax: 0.7, ymin: -0.62, ymax: 0.66, equal: true, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), lv = levels[Math.min(n, NMAX)];
              p.circle(0, 0, R0, { color: Theme.a('ink2', .35), width: 1, dash: [4, 5] });
              p.poly(lv.pts, { fill: Theme.a('blue', .13), color: c.blue, width: 1.3 });
              if (n >= 1 && n <= NMAX) {
                p.px(g => {
                  g.beginPath();
                  for (const [A, T, B] of lv.tris) { g.moveTo(p.X(A[0]), p.Y(A[1])); g.lineTo(p.X(T[0]), p.Y(T[1])); g.lineTo(p.X(B[0]), p.Y(B[1])); g.closePath(); }
                  g.fillStyle = Theme.a('accent', .3); g.fill();
                });
              }
              if (n > 0) p.poly(levels[0].pts, { color: Theme.a('ink2', .3), width: 1, dash: [2, 4] });
              if (n > NMAX) p.labelPx('（第 ' + NMAX + ' 次以后的新细节已小于一个像素）', 10, p.H - 14, { size: 11.5, color: c.muted });
              else if (n >= 1) p.labelPx('朱色：第 ' + n + ' 次新长出的三角形', 10, p.H - 14, { size: 11.5, color: c.accent });
            },
          });
          const slN = W.slider({ label: '次数 $n$', min: 0, max: 10, step: 1, value: n, fmt: v => String(v), onInput: v => { n = v; update(); } });
          const slZ = W.slider({ label: '放大（对准顶点）', min: 1, max: 81, log: true, value: 1, fmt: v => '×' + U.sig(v, 2), onInput: v => {
            zoom = v;
            const cy = R0 - (R0 - 0.02) / v, hw = 0.7 / v, hh = 0.64 / v;
            p.setView(-hw, hw, cy - hh, cy + hh);
          } });
          let anim = null;
          const pb = W.playBtn(on => {
            if (on) {
              if (n >= NMAX) { n = 0; slN.value = 0; update(); }
              let acc = 0;
              anim = U.loop(dt => { acc += dt; if (acc > .9) { acc = 0; n = Math.min(NMAX, n + 1); slN.value = n; update(); if (n >= NMAX) { pb.playing = false; return false; } } });
            } else if (anim) anim.stop();
          }, { small: true, label: '生长' });
          F.controls.append(pb, slN, slZ);

          const F2 = W.figure(fig, { title: '周长与面积（以原三角形为 1）' });
          const q = new Plot(F2.body, {
            xmin: -0.7, xmax: 10.7, ymin: -1.1, ymax: 6.5, height: 180, xlabel: 'n', ylabel: '', xstep: 1, ystep: 1,
            draw(q) {
              const c = C();
              q.hline(1.6, { color: Theme.a('blue', .6), dash: [4, 4], width: 1.1 });
              q.labelPx('8/5', q.X(0) + 8, q.Y(1.6) - 10, { size: 11.5, color: c.blue, num: true });
              for (let k = 0; k <= 10; k++) {
                const P = Math.pow(4 / 3, k), A = 1 + 0.6 * (1 - Math.pow(4 / 9, k)), on = k === n;
                const ca = on ? c.accent : Theme.a('accent', .45), cb = on ? c.blue : Theme.a('blue', .45);
                if (P < q.v.ymax) q.dot(k, P, { color: ca, r: on ? 5 : 3.2, ring: 1.2 });
                else q.arrow(k, q.v.ymax - 0.9, k, q.v.ymax - 0.12, { color: ca, width: 1.6, head: 7 });
                q.dot(k, A, { color: cb, r: on ? 5 : 3.2, ring: 1.2 });
              }
              q.labelPx('● 周长 → ∞', q.W - 150, q.H - 42, { size: 12, color: c.accent });
              q.labelPx('● 面积 → 8/5', q.W - 76, q.H - 42, { size: 12, color: c.blue });
            },
          });
          const ro = W.readouts(fig);
          const rN = W.readout('次数 $n$', { parent: ro });
          const rE = W.readout('边数 $3\\cdot4^n$', { parent: ro });
          const rP = W.readout('周长（倍）', { parent: ro, color: 'accent' });
          const rA = W.readout('面积（倍）', { parent: ro, color: 'blue' });
          function update() {
            rN.set(String(n)); rE.set(fmtInt(3 * Math.pow(4, n)));
            rP.set(U.fmt(Math.pow(4 / 3, n), 4));
            rA.set(U.fmt(1 + 0.6 * (1 - Math.pow(4 / 9, n)), 6));
            p.request(); q.request();
          }
          update();
        },
      },

      /* ================= 15 收获 ================= */
      {
        id: 'bridge', kind: 'reward', title: '里程碑：确定的终点',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到阿基米德：他的多边形永远加倍不完，可夹住 $\\pi$ 的区间要多窄有多窄——$\\pi$ 就是那个唯一被夹住的数。',
              '这就是极限给我们的东西：**一个永远做不完的过程，可以有一个确定的终点**；而且"离终点还差多少"可以被精确地检验。',
              '对终极问题来说，这意味着：只要能造出一个逼近 $\\sin 37^\\circ$ 的过程，计算器就可以在误差足够小时停下来——它给出的每一位都算数。',
            ],
            notes: [
              '无穷多个正数相加，结果**可以是有限的**：$1+\\frac12+\\frac14+\\cdots=2$。',
              '$\\lim\\limits_{x\\to a}f(x)=L$：$x$ 无限靠近 $a$（$x\\ne a$）时，$f(x)$ 无限靠近 $L$。',
              '极限不关心 $x=a$ 那一点本身，那里甚至可以没有定义；左右两侧必须去往同一个数。',
              '两个要记住的极限：$\\lim\\limits_{x\\to0}\\frac{\\sin x}{x}=1$，$\\lim\\limits_{x\\to0}(1+x)^{1/x}=\\e$。',
            ],
            next: '用极限去解决一个看起来无解的问题：一瞬间不走任何路程，"此刻的速度"凭什么存在？',
          });
        },
      },
    ],
  });
})();
