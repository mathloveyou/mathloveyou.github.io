/* =========================================================
   序章 · 一个按键 —— 终极问题
   幕：1 按下 sin 37°（叙事） 2 算得准吗？（探索，关卡） 3 路线图（叙事）
   终极问题：芯片只会加减乘除。按下 sin 37° 的一瞬间，0.6018150231… 是怎么算出来的？
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;

  Book.card({
    id: 'arrow-q', chapter: 'prologue', name: '终极问题',
    formula: '\\sin 37^\\circ = \\;?',
    desc: '一块只会加减乘除的芯片，凭什么算出它？到第八章，你会亲手算到小数点后 10 位。',
  });

  /** 计算器的显示屏与按键（深色画板里） */
  function calcKeys(lit) {
    const keys = el('div', { class: 'calc-keys' });
    ['+', '−', '×', '÷'].forEach(k => keys.appendChild(el('span', { class: 'ck on', text: k })));
    ['√', 'eˣ', 'ln', 'sin', 'cos', 'π'].forEach(k => keys.appendChild(el('span', { class: 'ck' + ((lit || []).includes(k) ? ' lit' : ' off'), title: (lit || []).includes(k) ? '' : '本书会教你怎样只用加减乘除算出它', text: k })));
    return keys;
  }
  Book.calcKeys = calcKeys;

  Book.chapter({
    id: 'prologue',
    title: '一个按键',
    subtitle: '终极问题：计算器怎样算出 sin 37°',
    question: '芯片只会加、减、乘、除。按下 **sin 37°** 的一瞬间，$0.6018150231\\ldots$ 是怎么算出来的？',
    blurb: '手机里的芯片只会加减乘除。按下 sin 37° 的一瞬间，它是怎么得到 0.6018150231… 的？',
    outro: '这道题要走完整本书才能彻底解决。第一步，先弄清楚：**无穷多步**的过程，怎样给出一个确定的数。',
    scenes: [
      /* ---------------- 1 ---------------- */
      {
        id: 'book', kind: 'story', title: '按下 sin 37°',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '打开手机里的计算器，输入 $37$，按下 sin。屏幕上立刻出现：$0.6018150231520483$。',
            '这件事其实很奇怪。计算器芯片的最底层只会做几件事：**加、减、乘、除**，再加上比较大小。它没有量角器，也不会画圆。',
            '它也没有存一张完整的正弦表——要把每一个角度的正弦都存到 16 位，那张表大得装不下。',
            '几何课上说，$\\sin 37^\\circ$ 是单位圆上转过 $37^\\circ$ 后那个点的**高度**。可那是一张图，不是一道算术题。',
          ]);
          W.callout(text, {
            kind: 'key', title: '终极问题',
            text: '只用加、减、乘、除，怎样算出 $\\sin 37^\\circ$？',
          });
          U.paras(text, [
            '这个问题不是凭空想出来的。几百年来，天文学家和航海家都离不开精确的正弦表——推算星星的位置、确定船在海上的经纬，全靠它；而编表的人只能一个数一个数地手算。',
            '走完这本书，你会亲手用加减乘除把 $\\sin 37^\\circ$ 算到小数点后 10 位——用的正是今天计算器背后的那套数学。',
          ]);

          let deg = 37;
          const F = W.figure(fig, { title: '计算器里发生了什么', legend: [['gold', '角 $\\theta$'], ['blue', '高度 $\\sin\\theta$']] });
          const disp = el('div', { class: 'calc-disp' }, el('span', { class: 'cd-expr' }), el('span', { class: 'cd-val' }));
          F.body.appendChild(disp);
          const p = new Plot(F.body, {
            xmin: -1.5, xmax: 1.5, ymin: -0.35, ymax: 1.18, equal: true, grid: false, axes: false, height: 250,
            draw(p) {
              const c = Theme.c, th = deg * Math.PI / 180;
              const x = Math.cos(th), y = Math.sin(th);
              p.seg(-1.3, 0, 1.3, 0, { color: c.axis, width: 1, glow: false });
              p.seg(0, -0.3, 0, 1.12, { color: c.axis, width: 1, glow: false });
              p.arc(0, 0, 1, -0.25, Math.PI + 0.25, { color: c.ink2, width: 1.3, alpha: .8 });
              p.arc(0, 0, 0.24, 0, th, { color: c.gold, width: 2 });
              p.tex('th', '\\cx{\\theta}', 0.36 * Math.cos(th / 2), 0.36 * Math.sin(th / 2), { size: 15 });
              p.seg(0, 0, x, y, { color: c.ink2, width: 1.6 });
              p.seg(x, 0, x, y, { color: c.blue, width: 3 });
              p.seg(0, y, x, y, { color: c.blue, width: 1, dash: [3, 4], alpha: .7 });
              p.tex('s', '\\cf{\\sin\\theta}', x, y / 2, { dx: 12, ax: 0, size: 15 });
              p.dot(x, y, { color: c.blue, r: 5.5 });
              p.labelPx('1', p.X(1), p.Y(0) + 12, { size: 12, num: true, align: 'center', base: 'top', color: c.muted });
            },
          });
          F.body.appendChild(calcKeys([]));
          const sl = W.slider({ label: '角度 $\\theta$', min: 0, max: 90, step: 1, value: deg, color: 'gold', fmt: v => v + '°', onInput: v => { deg = v; refresh(); p.request(); } });
          F.controls.append(sl);
          F.setCaption('亮着的四个键是芯片真正会做的事。其余的按键，这本书会一个一个"点亮"。');
          function refresh() {
            disp.firstChild.textContent = 'sin ' + deg + '°';
            disp.lastChild.textContent = deg === 90 ? '1' : deg === 0 ? '0' : Math.sin(deg * Math.PI / 180).toPrecision(16).replace(/0+$/, '');
          }
          refresh();
        },
      },

      /* ---------------- 2 ---------------- */
      {
        id: 'arrow', kind: 'play', title: '算得准吗？', gate: true,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '先做一个小实验。计算器的屏幕只有十几位，它算出来的数，有多少是"精确"的？',
          ]);
          const after = el('div');
          W.quiz(text, {
            q: '下面哪一个数，能用**有限次**加减乘除，一位不差地写成小数？',
            options: ['$1\\div 8$', '$1\\div 3$', '$\\sqrt 2$', '$\\sin 37^\\circ$'],
            answer: 0, retry: true,
            hint: '想一想：哪个数的小数会在某一位"写完"？',
            explain: '$1\\div 8=0.125$，三位就写完了。$1\\div 3=0.333\\ldots$ 永远写不完；$\\sqrt2$ 和 $\\sin 37^\\circ$ 更是无限不循环的小数。',
            onResult: () => {
              ctx.complete();
              const tmp = el('div');
              U.paras(tmp, [
                '所以计算器给出的几乎全是**近似值**。真正的问题变成：能不能**想要多准就多准**？又怎样知道自己已经准到了哪一位？',
                '右边是一种最朴素的办法：只用乘法和比大小，一位一位地"试"出 $\\sqrt2$。按"**再算一位**"试试。',
                '它确实能算到任意多位——可每多一位，就要再试最多 10 次乘法。第三章会有快得多的办法：每走一步，正确的位数翻一倍。',
              ]);
              const els = Array.from(tmp.children);
              if (!ctx.more(els)) els.forEach(e => after.appendChild(e));
            },
          });
          text.appendChild(after);

          // 一位一位地试：用整数（BigInt）保证比较是精确的
          let k = 0;                 // 已经确定的小数位数
          let N = 1n;                // 近似值 = N / 10^k
          let mults = 0;
          let view = { a: 1, b: 2 }; // 当前放大的区间
          let anim = null;
          const pow10 = n => 10n ** BigInt(n);
          const asStr = (M, d) => { const s = M.toString().padStart(d + 1, '0'); return d ? s.slice(0, -d) + '.' + s.slice(-d) : s; };
          let tests = [];
          function testDigits() {
            tests = [];
            for (let d = 0; d <= 9; d++) {
              const M = N * 10n + BigInt(d);
              const sq = M * M, lim = 2n * pow10(2 * (k + 1));
              tests.push({ d, M, ok: sq <= lim, sq });
            }
          }
          testDigits();
          const F = W.figure(fig, { title: '一位一位地试出 $\\sqrt2$', legend: [['blue', '平方 ≤ 2'], ['accent', '平方 > 2'], ['gold', '$\\sqrt2$ 真正的位置', 'dot']] });
          const p = new Plot(F.body, {
            xmin: 0.9, xmax: 2.1, ymin: -1, ymax: 1, grid: false, axes: false, height: 170,
            draw(p) {
              const c = Theme.c;
              const step = Math.pow(10, -(k + 1));
              const a = Number(N) / Math.pow(10, k);
              p.seg(p.v.xmin - 1, 0, p.v.xmax + 1, 0, { color: c.axis, width: 1.2, glow: false });
              tests.forEach(t => {
                const x = a + t.d * step;
                p.seg(x, -0.18, x, 0.18, { color: t.ok ? c.blue : c.accent, width: 2, alpha: .9 });
                p.label(String(t.d), x, 0.18, { dy: -12, align: 'center', size: 12, num: true, color: t.ok ? c.blue : c.accent });
              });
              p.seg(a + 10 * step, -0.12, a + 10 * step, 0.12, { color: c.axis, width: 1, glow: false });
              p.labelPx(asStr(N, k), p.X(a), p.Y(-0.5), { size: 13, mono: true, align: 'center', color: c.ink2 });
              p.labelPx(asStr(N + 1n, k), p.X(a + 10 * step), p.Y(-0.5), { size: 13, mono: true, align: 'center', color: c.ink2 });
              const r2 = Math.SQRT2;
              if (r2 > p.v.xmin && r2 < p.v.xmax) {
                p.px(g => {
                  const X = p.X(r2), Y = p.Y(0);
                  g.fillStyle = c.gold; g.beginPath(); g.moveTo(X, Y + 26); g.lineTo(X - 6, Y + 36); g.lineTo(X + 6, Y + 36); g.closePath(); g.fill();
                });
              }
            },
          });
          const tb = W.table(F.body, ['试', '平方', '与 2 比较']);
          const row = el('div', { class: 'btn-row' });
          const more = W.btn('再算一位', () => step(), { small: true, kind: 'accent', icon: 'step' });
          const reset = W.btn('重来', () => { k = 0; N = 1n; mults = 0; testDigits(); setView(true); refresh(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          row.append(more, reset);
          F.controls.append(row);
          const ro = W.readouts(fig);
          const rv = W.readout('目前的近似值', { parent: ro, color: 'blue' });
          const rk = W.readout('确定的位数', { parent: ro });
          const rm = W.readout('一共做了几次乘法', { parent: ro, color: 'accent' });
          function setView(instant) {
            const a = Number(N) / Math.pow(10, k), w = Math.pow(10, -k);
            const to = { a: a - w * 0.08, b: a + w * 1.08 };
            if (anim) anim.stop();
            if (instant) { view = to; p.setView(to.a, to.b, -1, 1); return; }
            const from = Object.assign({}, view);
            anim = U.tween(800, e => {
              const la = U.lerp(Math.log(from.b - from.a), Math.log(to.b - to.a), e);
              const wdt = Math.exp(la), cc = U.lerp((from.a + from.b) / 2, (to.a + to.b) / 2, e);
              view = { a: cc - wdt / 2, b: cc + wdt / 2 };
              p.setView(view.a, view.b, -1, 1);
            });
          }
          function step() {
            if (k >= 9) { ctx.toast('够了：已经 9 位。剩下的交给第三章的牛顿法。'); return; }
            const best = tests.filter(t => t.ok).pop();
            mults += tests.findIndex(t => !t.ok) < 0 ? 10 : tests.findIndex(t => !t.ok) + 1;
            N = best.M; k++;
            testDigits();
            setView(false);
            refresh();
          }
          function refresh() {
            const ok = tests.filter(t => t.ok).pop(), bad = tests.find(t => !t.ok);
            const rows = [];
            if (ok) rows.push([asStr(ok.M, k + 1), asStr(ok.sq, 2 * (k + 1)), '≤ 2 ✓']);
            if (bad) rows.push([asStr(bad.M, k + 1), asStr(bad.sq, 2 * (k + 1)), '> 2 ✗']);
            tb.rows(rows, 0);
            rv.set(asStr(N, k) + '…');
            rk.set(String(k));
            rm.set(String(mults));
            p.request();
          }
          setView(true);
          refresh();
        },
      },

      /* ---------------- 3 ---------------- */
      {
        id: 'journey', kind: 'story', title: '路线图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '这道题背后藏着一个更大的问题：**变化**。角度多转一点点，正弦就跟着变一点点——它变化得有多快？',
            '只要知道"此刻变化得多快"，就能从一个已知的值出发，一步步推算出别的值。研究这件事的学问叫作**微积分**，牛顿和莱布尼茨在 17 世纪各自发明了它。',
            '右边是我们的路线：八章，每一章解决终极问题的一块拼图；有几章还会顺手"点亮"计算器上的一个按键。',
            '你只需要初中数学和一点点函数的知识。剩下的，我们边走边学。',
          ]);
          const take = el('div', { class: 'btn-row' }, W.btn('收下「终极问题」卡', () => { ctx.award('arrow-q'); }, { kind: 'primary', small: true, icon: 'cards' }));
          text.appendChild(take);
          Book.quest(fig, { upTo: 'prologue', title: '八块拼图' });
        },
      },
    ],
  });
})();
