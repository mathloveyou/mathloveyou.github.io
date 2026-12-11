/* =========================================================
   《纵横》卷三 · 第二章 压下去（投影）
   ---------------------------------------------------------
   幕表：
    1 monge      story     蒙日的两张图（两个互相垂直的画面，放倒到一张纸上）
    2 toline     lesson    压到一条直线上                                → 卡 c2-line
    3 toplane    lesson    压到一个平面上（三维，可拖动旋转）              → 卡 c2-perp
    ＋ film      长镜头    压下去（js/v3/films/f2-proj.js，插在 toplane 之后）
    5 matrixP    lesson    投影是一个矩阵（P² = P、Pᵀ = P、特征值 1 和 0）  → 卡 c2-P
    6 sun        world     冬天为什么冷（天文 · 气候：朗伯 1760，照度 ∝ n·s）
    7 gray       world     彩色变黑白（图像处理：BT.601 亮度，同亮度平面）
    8 drawing    world     三视图（工程制图：把一个坐标置零；长对正、高平齐、宽相等）
    9 twice      puzzle    分别投影，再加起来？
   10 nearest    deep      为什么投影就是最近点（勾股定理；600 维里验算）
   11 genome     lesson    把 600 维的人压到一张纸上（回到终极问题）
   12 quiz       challenge 投影练习（3 星）
   13 milestone  reward    里程碑：误差垂直于子空间
   色彩：数据点、被投影的向量 b 金；投影 p、Px 紫；误差 e 朱；直线、平面、子空间蓝；次要灰。
   三维的小工具（平面片、直角记号、灰色坐标轴）放在 window.Proj2，长镜头 f2-proj.js 也用。
   规格见 zongheng/SPEC-v3.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const D2R = Math.PI / 180;
  const more = (ctx, text, els) => { els = [].concat(els); if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const fx = (v, d = 2) => U.fmt(v, d, { fixed: true });
  const unit = v => { const n = Math.hypot(...v) || 1; return v.map(x => x / n); };
  const tiny = v => (Math.abs(v) < 5e-4 ? '0' : fx(v, 3));

  Book.card({ id: 'c2-line', chapter: 'proj', name: '投影到直线', formula: '\\cb{\\vec p}=\\dfrac{\\ck{\\vec a}\\cdot\\cx{\\vec b}}{\\ck{\\vec a}\\cdot\\ck{\\vec a}}\\,\\ck{\\vec a}', desc: '直线上离 $\\vec b$ 最近的点。倍数 $t=\\frac{\\vec a\\cdot\\vec b}{\\vec a\\cdot\\vec a}$ 由"误差 $\\vec b-t\\vec a$ 垂直于 $\\vec a$"解出；$\\vec a$ 是单位向量时 $t=\\vec a\\cdot\\vec b$。' });
  Book.card({ id: 'c2-perp', chapter: 'proj', name: '误差垂直于子空间', formula: 'A^{\\mathsf T}\\ct{\\vec e}=\\vec 0\\iff A^{\\mathsf T}A\\,\\hat x=A^{\\mathsf T}\\cx{\\vec b}', desc: '投影的唯一条件：误差 $\\vec e=\\vec b-A\\hat x$ 和子空间里每个向量都垂直——只要和 $A$ 的每一列垂直。勾股定理保证，这就是最近的点。' });
  Book.card({ id: 'c2-P', chapter: 'proj', name: '投影矩阵', formula: 'P=A(A^{\\mathsf T}A)^{-1}A^{\\mathsf T},\\ \\ P^2=P', desc: '投影是一个线性变换。投影两次等于投影一次；$P^{\\mathsf T}=P$；特征值只有 1（子空间里的方向）和 0（垂直的方向）。一条直线时 $P=\\frac{\\vec a\\vec a^{\\mathsf T}}{\\vec a^{\\mathsf T}\\vec a}$。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z3-proj')) {
    document.head.appendChild(el('style', { id: 'css-z3-proj', text: [
      '.z3p-mat { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14.5px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z3p-mat .katex { font-size: 1em; }',
      '.z3p-mat .katex-display { margin: 0; }',
      '.z3p-q .num-input { margin: .2em 0 .4em; }',
      '.z3p-q .quiz-opt .katex { font-size: .98em; }',
      '@media (max-width: 960px) { .z3p-mat { font-size: 13px; } }',
    ].join('\n') }));
  }
  const strip = F => { const e = el('div', { class: 'z3p-mat' }); F.el.insertBefore(e, F.controls); return e; };

  /* =========================================================
     三维小工具（长镜头也用：window.Proj2）
     ========================================================= */
  /** 平面片 o + s·u + t·v（s∈[s0,s1]，t∈[t0,t1]），带几条淡格线；返回参数化函数 */
  function sheet(p, cam, o, u, v, ext, col, opt = {}) {
    const [s0, s1, t0, t1] = ext;
    const P = (s, t) => LA.add(o, LA.add(LA.scale(u, s), LA.scale(v, t)));
    p.group(opt.alpha != null ? opt.alpha : 1, () => {
      LA.poly3(p, cam, [P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)], { fill: col, fillAlpha: opt.fillAlpha != null ? opt.fillAlpha : 0.13, color: col, width: 1.2, alpha: 0.7, glow: false });
      const n = opt.lines || 4;
      for (let k = 1; k < n; k++) {
        const s = s0 + (s1 - s0) * k / n, t = t0 + (t1 - t0) * k / n;
        LA.line3(p, cam, [P(s, t0), P(s, t1)], { color: col, width: 1, alpha: 0.2, glow: false });
        LA.line3(p, cam, [P(s0, t), P(s1, t)], { color: col, width: 1, alpha: 0.2, glow: false });
      }
    });
    return P;
  }
  /** 直角记号：在 at 处沿单位向量 d1、d2 各走 k */
  function corner3(p, cam, at, d1, d2, k, o = {}) {
    const a = LA.add(at, LA.scale(d1, k)), b = LA.add(a, LA.scale(d2, k)), c = LA.add(at, LA.scale(d2, k));
    LA.line3(p, cam, [a, b, c], Object.assign({ color: Theme.c.ink2, width: 1.2, alpha: 0.85, glow: false }, o));
  }
  function corner2(p, at, d1, d2, k, o = {}) {
    const a = [at[0] + d1[0] * k, at[1] + d1[1] * k], b = [a[0] + d2[0] * k, a[1] + d2[1] * k], c = [at[0] + d2[0] * k, at[1] + d2[1] * k];
    p.path([a, b, c], Object.assign({ color: Theme.c.ink2, width: 1.2, alpha: 0.85, glow: false }, o));
  }
  /** 灰色的坐标轴（本卷里绿、朱、蓝另有含义，坐标轴不上色） */
  function axesM(p, cam, L, o = {}) {
    const c = C(), al = o.alpha != null ? o.alpha : 0.45, labs = o.labels || ['x', 'y', 'z'];
    [[L, 0, 0], [0, L, 0], [0, 0, L]].forEach((e, i) => {
      LA.line3(p, cam, [[0, 0, 0], e], { color: c.axis, width: 1, alpha: al, glow: false });
      const q = cam.P(e[0] * 1.08, e[1] * 1.08, e[2] * 1.08);
      p.labelPx(labs[i], q[0], q[1], { size: 12.5, color: c.muted, align: 'center', math: !o.labels });
    });
  }
  /** 绕单位轴 k 转 t 弧度 */
  function rotAxis(k, t) {
    const [x, y, z] = k, c = Math.cos(t), s = Math.sin(t), q = 1 - c;
    return [[c + x * x * q, x * y * q - z * s, x * z * q + y * s], [y * x * q + z * s, c + y * y * q, y * z * q - x * s], [z * x * q - y * s, z * y * q + x * s, c + z * z * q]];
  }
  window.Proj2 = { sheet, corner3, corner2, axesM, rotAxis, unit };

  /** 柔和的分类色（国家标签；颜色只是标签） */
  const softColor = (i, n) => 'hsl(' + Math.round((i * 360 / n + 18) % 360) + ', 52%, 66%)';

  Book.chapter({
    id: "proj",
    title: "压下去",
    subtitle: "投影",
    blurb: "离一条直线、一个平面最近的点：误差和它垂直。",
    question: "一个三维的物体要画到纸上，一个 20 万维的人要画到二维的图上。**怎样\"压\"得最不失真？**",
    outro: "投影就是让误差垂直于子空间。投影也是一个矩阵：$P=A(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}$。",
    scenes: [
      /* ================= 1 叙事：蒙日的两张图 ================= */
      {
        id: 'monge', kind: 'story', title: '蒙日的两张图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '怎样把一个立体的东西画到平平的纸上，还要让工匠照着图一分不差地把它做出来？透视画看着逼真，可近大远小，量不出真实的尺寸。',
            '1765 年，不到二十岁的蒙日（Gaspard Monge）到法国梅济耶尔的皇家工兵学校当绘图员。在一项要塞设计里，他用一种作图法代替冗长的计算，又快又准；这套方法随后被列为军事机密，多年不许外传。',
            '办法是：从两个互相垂直的方向看物体，把它**正投影**到两个互相垂直的画面上——一个水平（俯视），一个竖直（正视）。"正"的意思是：投影线都**垂直于画面**。',
            '再把竖直的画面绕两个画面的交线（"地线"）放倒，两张视图就落在同一张纸上，上下对齐。点的高低在正视图里量，前后在俯视图里量：三个坐标一个不丢。拖动右图的滑块试试。',
            '法国大革命之后，1795 年初，蒙日在巴黎新办的师范学校第一次公开讲授"画法几何"，又在刚成立的综合理工学院教这门课；讲义 1799 年出版。今天工程图纸上的三视图，就从这里来。',
            '每一张视图都丢掉了一个方向：俯视图看不出高低，正视图看不出前后。**投影，就是压掉一些方向、只留下另一些。** 这一章要问：怎样压，才最不失真？',
            '终极问题里也要压：每个人是 20 万维空间里的一个点。我们想把这一大团点压到一张二维的纸上，还要从中看出欧洲的样子。',
          ]);

          const view = { yaw: -0.62, pitch: 0.36 };
          let fold = 0, tw = null;
          const TRI = [[0.9, -1.85, 0.5], [3.0, -1.2, 0.95], [1.6, -0.45, 2.05]];
          const F = W.figure(fig, { title: '两个互相垂直的画面', legend: [['gold', '物体'], ['violet', '投影'], ['accent', '投影线'], ['blue', '画面']] });
          const p = new Plot(F.body, {
            height: 360, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), th = fold * Math.PI / 2, sn = Math.sin(th), cs = Math.cos(th);
              const cam = LA.camFit(p, view, { fit: 2.45, center: [1.9, -0.15, 0.7 * (1 - fold)] });
              const rotV = q => [q[0], q[2] * sn, q[2] * cs];
              sheet(p, cam, [-0.3, -2.7, 0], [4.4, 0, 0], [0, 2.7, 0], [0, 1, 0, 1], c.blue, { fillAlpha: 0.1 });
              sheet(p, cam, [-0.3, 0, 0], [4.4, 0, 0], [0, 2.8 * sn, 2.8 * cs], [0, 1, 0, 1], c.blue, { fillAlpha: 0.1 });
              LA.line3(p, cam, [[-0.5, 0, 0], [4.3, 0, 0]], { color: c.ink, width: 2, alpha: 0.8, glow: false });
              const gl = cam.P(4.3, 0, 0);
              p.labelPx('地线', gl[0] + 6, gl[1], { size: 12, color: c.ink2 });
              const top = TRI.map(q => [q[0], q[1], 0]), front = TRI.map(q => rotV([q[0], 0, q[2]]));
              // 投影线：垂直于画面（放倒以后淡出）；放倒以后，同一点的两个投影连成一条垂直于地线的线
              TRI.forEach((q, i) => {
                if (fold < 0.98) {
                  LA.line3(p, cam, [q, top[i]], { color: c.accent, width: 1.3, dash: [4, 4], alpha: 0.85 * (1 - fold), glow: false });
                  LA.line3(p, cam, [q, [q[0], 0, q[2]]], { color: c.accent, width: 1.3, dash: [4, 4], alpha: 0.85 * (1 - fold), glow: false });
                }
                if (fold > 0.02) LA.line3(p, cam, [top[i], front[i]], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.7 * fold, glow: false });
              });
              LA.poly3(p, cam, top, { fill: c.violet, fillAlpha: 0.22, color: c.violet, width: 2 });
              LA.poly3(p, cam, front, { fill: c.violet, fillAlpha: 0.22, color: c.violet, width: 2 });
              p.group(1 - 0.75 * fold, () => {
                LA.poly3(p, cam, TRI, { fill: c.gold, fillAlpha: 0.3, color: c.gold, width: 2.2 });
                TRI.forEach(q => LA.dot3(p, cam, q[0], q[1], q[2], { color: c.gold, r: 3.6, ring: 0 }));
              });
              const ctr = A => A.reduce((s, q) => LA.add(s, q), [0, 0, 0]).map(v => v / A.length);
              const tc = cam.P(...ctr(top)), fc = cam.P(...ctr(front));
              p.labelPx('俯视图', tc[0], tc[1] + 4, { size: 12, color: c.violet, align: 'center', bg: true });
              p.labelPx('正视图', fc[0], fc[1] - 4, { size: 12, color: c.violet, align: 'center', bg: true });
              const hv = cam.P(-0.3, -2.7, 0), vv = cam.P(...rotV([-0.3, 0, 2.8]));
              p.labelPx('水平画面', hv[0] + 6, hv[1] - 10, { size: 11.5, color: c.blue });
              p.labelPx('竖直画面', vv[0] + 6, vv[1] + 12, { size: 11.5, color: c.blue });
              p.labelPx('拖动旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view, { minPitch: -0.1, maxPitch: 1.5 });
          const sl = W.slider({ label: '放倒竖直画面', min: 0, max: 1, step: 0.01, value: fold, fmt: v => Math.round(v * 90) + '°', onInput: v => { if (tw) { tw.stop(); tw = null; } fold = v; p.request(); } });
          const go = (f1, v1) => {
            if (tw) tw.stop();
            const f0 = fold, y0 = view.yaw, p0 = view.pitch;
            tw = U.tween(1300, e => { fold = U.lerp(f0, f1, e); view.yaw = U.lerp(y0, v1.yaw, e); view.pitch = U.lerp(p0, v1.pitch, e); sl.value = fold; p.request(); }, () => { tw = null; }, U.smoother);
          };
          F.controls.append(sl,
            W.btn('放倒，从正上方看', () => go(1, { yaw: 0, pitch: 1.5 }), { small: true, kind: 'primary', icon: 'eye' }),
            W.btn('复原', () => go(0, { yaw: -0.62, pitch: 0.36 }), { small: true, kind: 'quiet', icon: 'refresh' }));
          F.setCaption('投影线（朱）都垂直于画面。放倒之后，同一个点的两个投影落在同一条垂直于地线的线上——上下"对正"。');
        },
      },

      /* ================= 2 讲解：压到一条直线上 ================= */
      {
        id: 'toline', kind: 'lesson', title: '压到一条直线上',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '把一个点"压"到一条直线上，有无数种压法：竖着压、斜着压……每一种都要丢掉一部分。**怎样压最不失真？**——让丢掉的那部分尽可能短。' });
          U.paras(text, [
            '直线是{k|蓝色}向量 $\\ck{\\vec a}$ 的所有倍数 $t\\vec a$。要在上面找一点 $\\cb{\\vec p}=t\\vec a$，离{x|金色}的 $\\cx{\\vec b}$ 最近；丢掉的部分 $\\ct{\\vec e}=\\vec b-\\vec p$ 叫**误差**。',
            '先用手找：拖动直线上的白色小点 $\\vec q$，看虚线 $|\\vec b-\\vec q|$ 和下面那条曲线。曲线的最低点在哪里？',
            '最低点处，{t|误差}和直线成**直角**。斜着压，误差总要长一些：斜边比直角边长。',
            '垂直就是内积为 0（第一章）：$\\vec a\\cdot(\\vec b-t\\vec a)=0$，也就是 $\\vec a\\cdot\\vec b-t\\,\\vec a\\cdot\\vec a=0$。一个一次方程，立刻解出 $t$：',
          ]);
          W.keybox(text, { title: '投影到直线', tex: '\\cb{\\vec p}=t\\,\\ck{\\vec a},\\qquad t=\\frac{\\ck{\\vec a}\\cdot\\cx{\\vec b}}{\\ck{\\vec a}\\cdot\\ck{\\vec a}}', note: '$\\vec a$ 是单位向量时分母是 1：倍数就是内积 $\\vec a\\cdot\\vec b$。' });
          U.paras(text, [
            '拖动 $\\ck{\\vec a}$ 的箭头改变长短：$t$ 跟着变，$\\cb{\\vec p}$ 却纹丝不动——投影只认直线，不认用哪支箭头代表它。',
            '这也给第一章的"影子"一个精确的说法：$\\vec a\\cdot\\vec b$ 等于 $|\\vec a|$ 乘以 $\\vec b$ 在这条直线上投影的长度（方向相反时带负号）。',
          ]);

          let a = [3, 1], b = [1.4, 2.9], s = 4.2, found = false;
          const geo = () => {
            const Ln = Math.hypot(a[0], a[1]), u = [a[0] / Ln, a[1] / Ln];
            const t = LA.dot(a, b) / LA.dot(a, a), pp = LA.scale(a, t), e = LA.sub(b, pp);
            const q = LA.scale(u, s), sp = LA.dot(u, b);
            return { u, t, pp, e, q, sp, d: Math.hypot(b[0] - q[0], b[1] - q[1]) };
          };
          const F = W.figure(fig, { title: '离直线最近的点', legend: [['gold', '$\\vec b$'], ['blue', '$\\vec a$ · 直线'], ['violet', '$\\vec p$'], ['accent', '$\\vec e$']] });
          const p = new Plot(F.body, {
            xmin: -1.4, xmax: 5.4, ymin: -1.1, ymax: 3.7, equal: true, height: 280,
            draw(p) {
              const c = C(), g = geo();
              p.seg(-g.u[0] * 14, -g.u[1] * 14, g.u[0] * 14, g.u[1] * 14, { color: c.blue, width: 1.6, alpha: 0.5, glow: false });
              p.seg(b[0], b[1], g.q[0], g.q[1], { color: c.ink2, width: 1.4, dash: [5, 4], alpha: 0.75 });
              p.vec(0, 0, g.pp[0], g.pp[1], { color: c.violet, width: 4.4 });
              p.vec(0, 0, a[0], a[1], { color: c.blue, width: 2 });
              if (Math.hypot(...g.e) > 0.15) corner2(p, g.pp, unit(g.e), g.t > 0 ? [-g.u[0], -g.u[1]] : g.u, 0.2);
              p.seg(g.pp[0], g.pp[1], b[0], b[1], { color: c.accent, width: 2.6 });
              p.vec(0, 0, b[0], b[1], { color: c.gold, width: 2.8 });
              p.label('b', b[0], b[1], { dx: 10, dy: -12, math: true, size: 16, color: c.gold, bg: true });
              p.label('a', a[0], a[1], { dx: 6, dy: 15, math: true, size: 16, color: c.blue, bg: true });
              p.label('p', g.pp[0], g.pp[1], { dx: -14, dy: -12, math: true, size: 16, color: c.violet, bg: true });
              const m = LA.scale(LA.add(g.pp, b), 0.5);
              p.label('e', m[0], m[1], { dx: 10, math: true, size: 16, color: c.accent, bg: true });
              p.label('q', g.q[0], g.q[1], { dy: 19, math: true, size: 14, color: c.ink, bg: true, align: 'center' });
            },
          });
          const setS = x => { const g = geo(); s = U.clamp(x, -1.5, 6); if (Math.abs(s - g.sp) < 0.08) s = g.sp; upd(); };
          p.handle({ get: () => a, set: (x, y) => { if (Math.hypot(x, y) < 0.6) return; a = [U.clamp(x, -1.3, 5.3), U.clamp(y, -1, 3.6)]; upd(); }, color: 'blue' });
          p.handle({ get: () => b, set: (x, y) => { b = [U.clamp(x, -1.2, 5.2), U.clamp(y, -0.9, 3.5)]; upd(); }, color: 'gold' });
          p.handle({ get: () => geo().q, set: (x, y) => { const g = geo(); setS(x * g.u[0] + y * g.u[1]); }, color: 'ink', r: 6.5 });
          const p2 = new Plot(F.body, {
            xmin: -1.5, xmax: 6, ymin: 0, ymax: 6, height: 118, grid: false, ticks: false, xlabel: '', ylabel: '',
            draw(p) {
              const c = C(), g = geo(), le = Math.hypot(...g.e);
              p.fn(x => Math.hypot(b[0] - x * g.u[0], b[1] - x * g.u[1]), { color: c.ink2, width: 2 });
              p.seg(g.sp, 0, g.sp, le, { color: c.accent, width: 2.2 });
              p.dot(g.sp, le, { color: c.violet, r: 4.5 });
              p.seg(s, 0, s, g.d, { color: c.ink2, width: 1, dash: [3, 3], alpha: 0.7 });
              p.labelPx('|b − q|，横轴是 q 在直线上的位置', 8, 12, { size: 11, color: c.muted });
            },
          });
          p2.handle({ get: () => [s, geo().d], set: x => setS(x), color: 'ink', r: 6 });
          F.controls.append(W.btn('让 $\\vec q$ 跳到最近处', () => { setS(geo().sp); }, { small: true, kind: 'primary', icon: 'step' }));
          F.setCaption('拖动 $\\vec b$、$\\vec a$ 的箭头和白点 $\\vec q$（上下两张图都能拖）。下图曲线的最低点（紫）就是垂足 $\\vec p$。');
          const ro = W.readouts(fig);
          const rT = W.readout('倍数 $t$', { parent: ro, color: 'violet' });
          const rD = W.readout('$|\\vec b-\\vec q|$', { parent: ro });
          const rE = W.readout('$|\\vec e|$（最短）', { parent: ro, color: 'accent' });
          const rO = W.readout('$\\vec e\\cdot\\vec a$', { parent: ro, color: 'accent' });
          function upd() {
            const g = geo(), le = Math.hypot(...g.e);
            rT.set(fx(g.t, 3)); rD.set(fx(g.d, 3)); rE.set(fx(le, 3)); rO.set(tiny(LA.dot(g.e, a)));
            const f = x => Math.hypot(b[0] - x * g.u[0], b[1] - x * g.u[1]);
            p2.setView(-1.5, 6, 0, Math.max(f(-1.5), f(6), 1) * 1.08);
            p.request();
            if (!found && Math.abs(s - g.sp) < 1e-9) { found = true; ctx.award('c2-line'); }
          }
          upd();
        },
      },

      /* ================= 3 讲解：压到一个平面上 ================= */
      {
        id: 'toplane', kind: 'lesson', title: '压到一个平面上',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '两支箭头 $\\ck{\\vec a_1},\\ck{\\vec a_2}$ 张成一个平面（卷一第二章）。空间里的一点 $\\cx{\\vec b}$ 怎样压到这个平面上？平面里有两个方向，上一幕的一个内积不够用了。' });
          U.paras(text, [
            '平面里的点都能写成 $\\cb{\\vec p}=\\hat x_1\\vec a_1+\\hat x_2\\vec a_2$。把 $\\vec a_1,\\vec a_2$ 排成矩阵 $A$ 的两列，就是 $\\cb{\\vec p}=A\\hat x$：要找的是两个数 $\\hat x_1,\\hat x_2$。',
            '道理和直线一样：最近的时候，误差 $\\ct{\\vec e}=\\vec b-A\\hat x$ 垂直于整个平面——和平面里的**每一个**向量都垂直。',
            '每一个？其实只要和两条"棱" $\\vec a_1$、$\\vec a_2$ 垂直就够了：平面里的向量都是 $c_1\\vec a_1+c_2\\vec a_2$，和 $\\vec e$ 的内积拆成两项，两项都是 0。',
            '拖动画面换个角度看：朱色的误差总和平面成直角，读数 $\\vec e\\cdot\\vec a_1$、$\\vec e\\cdot\\vec a_2$ 一直是 0。把这两个条件写成方程，一步步来：',
          ]);
          W.steps(text, [
            '两个垂直条件：$\\ck{\\vec a_1}\\cdot(\\cx{\\vec b}-A\\hat x)=0$，$\\ck{\\vec a_2}\\cdot(\\cx{\\vec b}-A\\hat x)=0$。',
            '$A^{\\mathsf T}$ 的两行正是 $\\vec a_1$、$\\vec a_2$，两个内积可以一起写：$A^{\\mathsf T}(\\vec b-A\\hat x)=\\vec 0$。',
            '展开、移项：$A^{\\mathsf T}A\\,\\hat x=A^{\\mathsf T}\\vec b$。$A^{\\mathsf T}A$ 是 2×2 的矩阵：两个方程、两个未知数，消元就能解（卷一第六章）。',
            '只有一列时，$A^{\\mathsf T}A=\\vec a\\cdot\\vec a$、$A^{\\mathsf T}\\vec b=\\vec a\\cdot\\vec b$，正好回到上一幕的 $t=\\frac{\\vec a\\cdot\\vec b}{\\vec a\\cdot\\vec a}$。',
          ], { onDone: () => ctx.award('c2-perp') });
          W.keybox(text, { title: '误差垂直于子空间', tex: 'A^{\\mathsf T}\\ct{\\vec e}=\\vec 0\\iff A^{\\mathsf T}A\\,\\hat x=A^{\\mathsf T}\\cx{\\vec b}', note: '子空间有几维都一样：$A$ 有几列，就有几个垂直条件、几个方程。第三章会叫它"法方程"。' });

          const view = { yaw: -0.5, pitch: 0.3 };
          let tilt = 18, bz = 2.1;
          const A1 = [2.2, 0.35, 0], B0 = [1.1, 1.3];
          const geo = () => {
            const t = tilt * D2R, a1 = A1, a2 = [-0.5, 1.9 * Math.cos(t), 1.9 * Math.sin(t)], b = [B0[0], B0[1], bz];
            const r = LA.lsq(LA.T([a1, a2]), b);
            return { a1, a2, b, x: r.x, pp: r.p, e: r.e };
          };
          const F = W.figure(fig, { title: '投影到平面上', legend: [['gold', '$\\vec b$'], ['blue', '$\\vec a_1,\\vec a_2$ · 平面'], ['violet', '$\\vec p=A\\hat x$'], ['accent', '$\\vec e$']] });
          const p = new Plot(F.body, {
            height: 340, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), g = geo();
              const cam = LA.camFit(p, view, { fit: 2.3, center: [0.8, 0.9, 0.8] });
              axesM(p, cam, 2.3);
              sheet(p, cam, [0, 0, 0], g.a1, g.a2, [-0.45, 1.5, -0.45, 1.5], c.blue, { fillAlpha: 0.14 });
              const m1 = LA.scale(g.a1, g.x[0]);
              LA.line3(p, cam, [[0, 0, 0], m1, g.pp], { color: c.violet, width: 1.3, dash: [5, 4], alpha: 0.8, glow: false });
              LA.arrow3(p, cam, [0, 0, 0], g.a1, { color: c.blue, width: 2.4, label: 'a₁', labelOpts: { math: true } });
              LA.arrow3(p, cam, [0, 0, 0], g.a2, { color: c.blue, width: 2.4, label: 'a₂', labelOpts: { math: true } });
              LA.arrow3(p, cam, [0, 0, 0], g.pp, { color: c.violet, width: 3.4 });
              const le = Math.hypot(...g.e);
              if (le > 0.12) { const eu = unit(g.e); corner3(p, cam, g.pp, eu, unit(g.a1), 0.2); corner3(p, cam, g.pp, eu, unit(g.a2), 0.2); }
              LA.line3(p, cam, [g.pp, g.b], { color: c.accent, width: 2.6 });
              LA.arrow3(p, cam, [0, 0, 0], g.b, { color: c.gold, width: 2.8, label: 'b', labelOpts: { math: true } });
              const pq = cam.P(...g.pp), mq = cam.P(...LA.scale(LA.add(g.pp, g.b), 0.5));
              p.labelPx('p', pq[0] + 10, pq[1] + 12, { size: 15, color: c.violet, math: true, bg: true });
              p.labelPx('e', mq[0] + 10, mq[1], { size: 15, color: c.accent, math: true, bg: true });
              p.labelPx('拖动旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view, { minPitch: -0.5 });
          F.controls.append(
            W.slider({ label: '平面倾斜', min: -50, max: 50, step: 1, value: tilt, fmt: v => Math.round(v) + '°', onInput: v => { tilt = v; upd(); } }),
            W.slider({ label: '$\\vec b$ 的高度', min: -1, max: 3, step: 0.05, value: bz, color: 'gold', onInput: v => { bz = v; upd(); } }));
          F.setCaption('灰色是 $x$、$y$、$z$ 轴。紫色虚线：先走 $\\hat x_1$ 份 $\\vec a_1$，再走 $\\hat x_2$ 份 $\\vec a_2$，到达 $\\vec p$。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$\\vec e\\cdot\\vec a_1$', { parent: ro, color: 'accent' });
          const r2 = W.readout('$\\vec e\\cdot\\vec a_2$', { parent: ro, color: 'accent' });
          const rE = W.readout('$|\\vec e|$', { parent: ro, color: 'accent' });
          const rX = W.readout('$(\\hat x_1,\\hat x_2)$', { parent: ro, color: 'violet' });
          function upd() {
            const g = geo();
            r1.set(tiny(LA.dot(g.e, g.a1))); r2.set(tiny(LA.dot(g.e, g.a2))); rE.set(fx(Math.hypot(...g.e), 3));
            rX.set('(' + fx(g.x[0], 2) + ', ' + fx(g.x[1], 2) + ')');
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：投影是一个矩阵 ================= */
      {
        id: 'matrixP', kind: 'lesson', title: '投影是一个矩阵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '投影把每个向量送到另一个向量，而且是"线性"的：$\\vec b$ 加倍，$\\vec p$ 也加倍；两个向量相加再投影，等于各自投影再相加。线性变换一定是一个矩阵（卷一第三章）。**投影是哪个矩阵？它有什么脾气？**' });
          U.paras(text, [
            '把内积 $\\vec a\\cdot\\vec b$ 写成"行乘列" $\\vec a^{\\mathsf T}\\vec b$：$\\cb{\\vec p}=\\vec a\\,\\dfrac{\\vec a^{\\mathsf T}\\cx{\\vec b}}{\\vec a^{\\mathsf T}\\vec a}=\\dfrac{\\vec a\\vec a^{\\mathsf T}}{\\vec a^{\\mathsf T}\\vec a}\\,\\cx{\\vec b}$。前面这一块就是矩阵。方向角为 $\\theta$ 时，$\\vec a=(\\cos\\theta,\\sin\\theta)$：',
            '$$P=\\begin{bmatrix}\\cos^2\\theta&\\cos\\theta\\sin\\theta\\\\\\cos\\theta\\sin\\theta&\\sin^2\\theta\\end{bmatrix}.$$',
            '右图把整张网格交给 $P$：拉动"压下去"，蓝色网格一点点压扁到直线上（拉到 100% 就是 $P$ 本身）。面积压没了，$\\det P=0$。',
            '按"再投影一次"：什么也没变。已经在直线上的点，投影就是它自己——**投影两次等于投影一次**，$P^2=P$。再看矩阵：左下角等于右上角，$P^{\\mathsf T}=P$。',
            '用卷二的眼光看：拖动{x|金色}的 $\\vec x$。沿着直线时 $P\\vec x=\\vec x$，特征值是 1；垂直于直线时 $P\\vec x=\\vec 0$，特征值是 0。只有这两种：要么原样留下，要么整个压没。',
          ]);
          W.keybox(text, { title: '投影矩阵', tex: 'P=A(A^{\\mathsf T}A)^{-1}A^{\\mathsf T},\\qquad P^2=P,\\quad P^{\\mathsf T}=P', note: '由上一幕的 $\\hat x=(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}\\vec b$，得 $\\vec p=A\\hat x=P\\vec b$。验算 $P^2$：中间相邻的 $A^{\\mathsf T}A$ 和 $(A^{\\mathsf T}A)^{-1}$ 乘成 $I$，剩下的还是 $P$。' });
          W.callout(text, { kind: 'deep', title: '另一半', text: '$I-P$ 也是投影矩阵：它把 $\\vec b$ 送到误差 $\\vec e=\\vec b-P\\vec b$，也就是投影到与子空间垂直的方向上。$\\vec b=P\\vec b+(I-P)\\vec b$——每个向量都拆成互相垂直的两半。' });

          let th = 30, k = 0.55, x = [1.0, 1.9], flash = 0, squared = false;
          const dirs = () => { const u = [Math.cos(th * D2R), Math.sin(th * D2R)]; return { u, w: [-u[1], u[0]] }; };
          const Pm = () => { const { u } = dirs(); return [[u[0] * u[0], u[0] * u[1]], [u[0] * u[1], u[1] * u[1]]]; };
          const F = W.figure(fig, { title: '网格被压到一条直线上', legend: [['blue', '直线'], ['gold', '$\\vec x$'], ['violet', '$P\\vec x$'], ['accent', '$\\vec x-P\\vec x$']] });
          const p = new Plot(F.body, {
            xmin: -3.2, xmax: 3.2, ymin: -2.3, ymax: 2.6, equal: true, height: 290, grid: false, axes: false,
            draw(p) {
              const c = C(), P = Pm(), M = LA.lerpM(LA.eye(2), P, k), { u, w } = dirs();
              LA.grid(p, LA.eye(2), { color: c.ink2, alpha: 0.08, range: 7, axes: false });
              LA.grid(p, M, { color: c.blue, alpha: 0.32, range: 7 });
              p.seg(-w[0] * 9, -w[1] * 9, w[0] * 9, w[1] * 9, { color: c.muted, width: 1, dash: [3, 5], alpha: 0.7 });
              p.seg(-u[0] * 9, -u[1] * 9, u[0] * 9, u[1] * 9, { color: c.blue, width: 2.4 });
              const Px = LA.mv(P, x);
              p.seg(x[0], x[1], Px[0], Px[1], { color: c.accent, width: 1.6, dash: [5, 4] });
              p.vec(0, 0, Px[0], Px[1], { color: c.violet, width: 3.6 });
              p.vec(0, 0, x[0], x[1], { color: c.gold, width: 2.2 });
              p.label('x', x[0], x[1], { dx: 10, dy: -12, math: true, size: 16, color: c.gold, bg: true });
              if (Math.hypot(Px[0] - x[0], Px[1] - x[1]) > 0.3 && Math.hypot(...Px) > 0.3) p.label('Px', Px[0], Px[1], { dx: 10, dy: 14, math: true, size: 15, color: c.violet, bg: true });
              if (flash > 0) p.circle(Px[0], Px[1], 0.18 + 0.35 * (1 - flash), { color: c.violet, width: 2, alpha: flash });
              p.labelPx('λ = 1 的方向', p.X(u[0] * 2.7), p.Y(u[1] * 2.7) - 12, { size: 11.5, color: c.blue, align: 'center', bg: true });
              p.labelPx('λ = 0 的方向', p.X(w[0] * 1.9), p.Y(w[1] * 1.9), { size: 11.5, color: c.muted, align: 'center', bg: true });
            },
          });
          p.handle({
            get: () => x, color: 'gold',
            set: (X, Y) => {
              let v = [U.clamp(X, -3, 3), U.clamp(Y, -2.2, 2.5)];
              const Lv = Math.hypot(...v), { u, w } = dirs();
              if (Lv > 0.3) {
                const cu = (v[0] * u[0] + v[1] * u[1]) / Lv, cw = (v[0] * w[0] + v[1] * w[1]) / Lv;
                if (Math.abs(cw) < 0.05) v = LA.scale(u, Math.sign(cu) * Lv);
                else if (Math.abs(cu) < 0.05) v = LA.scale(w, Math.sign(cw) * Lv);
              }
              x = v; upd();
            },
          });
          const mat = strip(F);
          const sT = W.slider({ label: '直线方向 $\\theta$', min: 0, max: 180, step: 1, value: th, fmt: v => Math.round(v) + '°', onInput: v => { th = v; squared = false; upd(); } });
          const sK = W.slider({ label: '压下去', min: 0, max: 1, step: 0.01, value: k, fmt: v => Math.round(v * 100) + '%', onInput: v => { k = v; upd(); } });
          const bTw = W.btn('再投影一次', () => {
            if (k < 1) { k = 1; sK.value = 1; }
            squared = true; upd();
            U.tween(900, e => { flash = 1 - e; p.request(); }, () => { flash = 0; p.request(); });
            ctx.toast('什么也没变：$P(P\\vec x)=P\\vec x$');
            ctx.award('c2-P');
          }, { small: true, kind: 'primary', icon: 'refresh' });
          F.controls.append(sT, sK, bTw);
          const ro = W.readouts(fig);
          const rD = W.readout('$\\det P$', { parent: ro });
          const rT = W.readout('$\\operatorname{tr}P$', { parent: ro });
          const rX = W.readout('$\\vec x$ 是特征向量吗', { parent: ro, color: 'gold' });
          function upd() {
            const P = Pm(), P2 = LA.mul(P, P);
            mat.innerHTML = U.tex('P=' + LA.texMat(P, { dec: 3 }) + (squared ? '\\qquad P^2=' + LA.texMat(P2, { dec: 3 }) + '=P' : ''), true);
            rD.set(tiny(LA.det(P))); rT.set(fx(P[0][0] + P[1][1], 3));
            const Lv = Math.hypot(...x), { u, w } = dirs();
            const cu = Lv > 1e-9 ? (x[0] * u[0] + x[1] * u[1]) / Lv : 1, cw = Lv > 1e-9 ? (x[0] * w[0] + x[1] * w[1]) / Lv : 0;
            rX.set(Math.abs(cw) < 1e-6 ? '是：λ = 1' : Math.abs(cu) < 1e-6 ? '是：λ = 0' : '不是');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用：冬天为什么冷 ================= */
      {
        id: 'sun', kind: 'world', tag: '天文 · 气候', title: '冬天为什么冷',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '北京的夏至正午，太阳高挂在南边的天上，离头顶不到 17°；冬至正午，它只升到离地平线约 27° 的地方。冬天冷，最主要的原因是阳光**斜射**。',
            '一束截面 1 平方米的阳光，直射时照亮 1 平方米地面；斜着来，就铺开在更大的一片地上，每平方米分到的能量变少。1760 年，朗伯（Johann Heinrich Lambert）在《光度学》里写下这条规律：照度与入射角（光线与地面法线的夹角）的余弦成正比。',
            '用向量说：地面朝上的单位法向量是 $\\ck{\\vec n}$，指向太阳的单位向量是 $\\cx{\\vec s}$。每平方米得到的能量正比于 $$\\ck{\\vec n}\\cdot\\cx{\\vec s}=\\cos(\\text{入射角})=\\sin h,$$ 也就是 $\\vec s$ 在法向量方向上的**投影长度**（$h$ 是太阳高度角）。',
            '拖动纬度和日期：纬度越高、越接近冬至，$h$ 越小，紫色的投影越短，地上被照亮的那一段越长。',
            '不是因为离太阳远。地球每年 1 月初离太阳最近（近日点）——北半球的冬天，恰好是一年里离太阳最近的时候。',
            '冬天的白天也短，两件事叠在一起。在北极圈里，冬至前后太阳整天不出地平线（极夜）：把纬度拖到 67° 以上试试。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '一个内积，就是一次投影。计算机图形学给物体表面打光也用它（"朗伯漫反射"）：表面的亮度正比于 $\\vec n\\cdot\\vec l$，$\\vec l$ 是指向光源的单位向量。' });

          let lat = 39.9, day = 172;
          const decl = N => -23.44 * Math.cos(2 * Math.PI * (N + 10) / 365);
          const noon = (phi, N) => { const d = decl(N); return { d, h: 90 - Math.abs(phi - d), south: phi >= d }; };
          const dateStr = N => { const t = new Date(2025, 0, Math.round(N)); return (t.getMonth() + 1) + ' 月 ' + t.getDate() + ' 日'; };
          const F = W.figure(fig, { title: '正午的阳光（侧面看，示意）', legend: [['gold', '阳光 $\\vec s$'], ['blue', '法向量 $\\vec n$'], ['violet', '投影 $\\vec n\\cdot\\vec s$']] });
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 3.4, ymin: -0.75, ymax: 3.3, equal: true, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), g = noon(lat, day), sg = g.south ? -1 : 1;
              for (let xx = Math.floor(p.v.xmin * 4) / 4; xx < p.v.xmax + 0.3; xx += 0.25) p.seg(xx, 0, xx - 0.16, -0.16, { color: c.ink2, width: 1, alpha: 0.3, glow: false });
              p.seg(p.v.xmin - 1, 0, p.v.xmax + 1, 0, { color: c.ink2, width: 1.6, glow: false });
              p.labelPx('南', 12, p.Y(0) + 26, { size: 12, color: c.muted });
              p.labelPx('北', p.W - 12, p.Y(0) + 26, { size: 12, color: c.muted, align: 'right' });
              p.vec(0, 0, 0, 1.55, { color: c.blue, width: 2.4 });
              p.label('n', 0, 1.55, { dx: 10, dy: -4, math: true, size: 16, color: c.blue, bg: true });
              if (g.h <= 0.05) { p.label('正午太阳也在地平线以下（极夜）', 0, 2.4, { align: 'center', size: 14, color: c.muted }); return; }
              const h = g.h * D2R, s = [sg * Math.cos(h), Math.sin(h)];
              const wB = 1.1, Lf = wB / Math.sin(h), T = 9;
              const g1 = [-Lf / 2, 0], g2 = [Lf / 2, 0];
              p.poly([g1, g2, [g2[0] + s[0] * T, s[1] * T], [g1[0] + s[0] * T, s[1] * T]], { fill: Theme.a('gold', 0.1), stroke: false });
              for (let i = 0; i <= 4; i++) {
                const x0 = -Lf / 2 + Lf * i / 4;
                p.arrow(x0 + s[0] * 3.4, s[1] * 3.4, x0 + s[0] * 0.04, s[1] * 0.04, { color: c.gold, width: i % 4 ? 1 : 1.5, alpha: i % 4 ? 0.35 : 0.7, head: 7, glow: false });
              }
              const m = [s[0] * 2.55, s[1] * 2.55], nr = [-s[1], s[0]];
              p.seg(m[0] - nr[0] * wB / 2, m[1] - nr[1] * wB / 2, m[0] + nr[0] * wB / 2, m[1] + nr[1] * wB / 2, { color: c.gold, width: 3 });
              p.label('截面 1 m²', m[0] + nr[0] * wB / 2, m[1] + nr[1] * wB / 2, { dx: sg < 0 ? 6 : -6, dy: -10, size: 12, color: c.gold, bg: true, align: sg < 0 ? 'left' : 'right' });
              p.seg(g1[0], 0, g2[0], 0, { color: c.violet, width: 5, alpha: 0.75 });
              p.label('照亮 ' + fx(1 / Math.sin(h), 2) + ' m²', Math.min(Lf / 2, 2.6) * -sg, 0, { dy: 22, size: 12, color: c.violet, bg: true, align: 'center' });
              p.dot(s[0] * 3.1, s[1] * 3.1, { color: c.gold, r: 9, halo: true });
              p.seg(s[0] * 1.55, s[1] * 1.55, 0, s[1] * 1.55, { color: c.accent, width: 1.4, dash: [4, 4] });
              p.seg(0, 0, 0, s[1] * 1.55, { color: c.violet, width: 5 });
              p.vec(0, 0, s[0] * 1.55, s[1] * 1.55, { color: c.gold, width: 2.8 });
              p.label('s', s[0] * 1.55, s[1] * 1.55, { dx: sg < 0 ? -16 : 8, dy: -10, math: true, size: 16, color: c.gold, bg: true });
              const a0 = sg < 0 ? Math.PI - h : 0, a1 = sg < 0 ? Math.PI : h;
              p.arc(0, 0, 0.55, a0, a1, { color: c.ink2, width: 1.3, glow: false });
              const am = (a0 + a1) / 2;
              p.label('h', Math.cos(am) * 0.78, Math.sin(am) * 0.78, { math: true, size: 14, color: c.ink2, align: 'center' });
            },
          });
          const sL = W.slider({ label: '纬度', min: 0, max: 80, step: 0.1, value: lat, fmt: v => U.fmt(v, 1) + '°N', onInput: v => { lat = v; upd(); } });
          const sD = W.slider({ label: '日期', min: 1, max: 365, step: 1, value: day, fmt: dateStr, onInput: v => { day = Math.round(v); seg.value = -1; upd(); } });
          const seg = W.seg([{ label: '春分', value: 80 }, { label: '夏至', value: 172 }, { label: '冬至', value: 355 }], { value: 172, onChange: v => { day = v; sD.value = v; upd(); } });
          F.controls.append(sL, sD, seg);
          F.setCaption('$h=90^\\circ-|\\varphi-\\delta|$；赤纬 $\\delta\\approx-23.44^\\circ\\cos\\frac{2\\pi(N+10)}{365}$（近似），不计大气折射。');
          const ro = W.readouts(fig);
          const rDl = W.readout('太阳赤纬 $\\delta$', { parent: ro });
          const rH = W.readout('正午高度角 $h$', { parent: ro, color: 'gold' });
          const rI = W.readout('每平方米（直射 = 1）', { parent: ro, color: 'violet' });
          const rR = W.readout('与本地夏至正午相比', { parent: ro, color: 'violet' });
          function upd() {
            const g = noon(lat, day), hs = 90 - Math.abs(lat - 23.44);
            const I = Math.max(0, Math.sin(g.h * D2R)), Is = Math.sin(hs * D2R);
            rDl.set(fx(g.d, 1) + '°');
            rH.set(g.h > 0 ? fx(g.h, 1) + '°' : '地平线下');
            rI.set(fx(I, 3));
            rR.set(Is > 0 ? Math.round(I / Is * 100) + '%' : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用：彩色变黑白 ================= */
      {
        id: 'gray', kind: 'world', tag: '图像处理', title: '彩色变黑白',
        render(body, ctx) {
          const S1 = L.split(body), S2 = L.split(body);
          const Wv = [0.299, 0.587, 0.114], WW = LA.dot(Wv, Wv), BG = [70, 150, 90];
          const Y = c => LA.dot(Wv, c);
          let fg = [225, 45, 50], hidden = false;
          U.paras(S1.text, [
            '彩色照片的每个像素是三个数 $(R,G,B)$：红、绿、蓝三种光各多亮，从 0 到 255。转成黑白，每个像素只能留下一个数：灰度。',
            '不是简单地取平均。人眼对绿光最敏感、对蓝光最迟钝；电视标准 ITU-R BT.601 规定的亮度是 $$Y=0.299R+0.587G+0.114B=\\ck{\\vec w}\\cdot\\cx{\\vec c}.$$ 这组系数来自 1953 年美国的彩色电视制式（NTSC），后来写进 BT.601，许多软件"转成灰度"时仍在用它。',
            '一个内积：灰度就是颜色 $\\cx{\\vec c}$ 在 $\\ck{\\vec w}$ 方向上的投影长度，再乘一个固定的数 $|\\vec w|$。三维压成了一维。',
            '右图的圆点里藏着一个符号。拖三个滑块改它的颜色：能不能让它在彩色图里很显眼，在灰度图里却**消失**？',
          ]);
          // 圆点图案（固定种子），⊥ 形的区域里是"符号"的颜色
          const R = LA.rng(601), DOTS = [];
          for (let tries = 0; tries < 6000 && DOTS.length < 330; tries++) {
            const r = 0.012 + R() * 0.026, x = r + R() * (1 - 2 * r), y = r + R() * (1 - 2 * r);
            if (DOTS.some(d => Math.hypot(d.x - x, d.y - y) < d.r + r + 0.004)) continue;
            DOTS.push({ x, y, r, j: 0.84 + R() * 0.28 });
          }
          const inMask = (x, y) => (x > 0.41 && x < 0.59 && y > 0.3 && y < 0.86) || (x > 0.18 && x < 0.82 && y > 0.14 && y < 0.31);
          DOTS.forEach(d => { d.m = inMask(d.x, d.y); });
          const c255 = v => Math.max(0, Math.min(255, Math.round(v)));
          const F = W.figure(S1.fig, { title: '藏起来的符号' });
          const p = new Plot(F.body, {
            height: 250, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), mg = 10, gap = 14, top = 26;
              const ps = Math.max(40, Math.min((p.W - 2 * mg - gap) / 2, p.H - top - mg));
              const x0 = (p.W - 2 * ps - gap) / 2;
              [0, 1].forEach(k => {
                const X = x0 + k * (ps + gap);
                p.px(g => {
                  g.fillStyle = '#0d0f14'; g.fillRect(X, top, ps, ps);
                  DOTS.forEach(d => {
                    const col = d.m ? fg : BG;
                    if (k === 0) g.fillStyle = 'rgb(' + c255(col[0] * d.j) + ',' + c255(col[1] * d.j) + ',' + c255(col[2] * d.j) + ')';
                    else { const y = c255(Y(col) * d.j); g.fillStyle = 'rgb(' + y + ',' + y + ',' + y + ')'; }
                    g.beginPath(); g.arc(X + d.x * ps, top + (1 - d.y) * ps, d.r * ps, 0, Math.PI * 2); g.fill();
                  });
                });
                p.labelPx(k ? '灰度 Y' : '彩色 (R, G, B)', X + ps / 2, top - 12, { size: 12, color: c.muted, align: 'center' });
              });
            },
          });
          const sl = ['R', 'G', 'B'].map((nm, i) => W.slider({ label: nm, min: 0, max: 255, step: 1, decimals: 0, value: fg[i], color: ['#e0605a', '#5fbf73', '#6b8fe6'][i], onInput: v => { fg[i] = v; upd(); } }));
          const hideBtn = W.btn('替我藏起来', () => {
            // 投影到"与背景同亮度"的平面上（超出 0–255 就截断，再投影几次）
            for (let it = 0; it < 30; it++) { const d = (Y(BG) - Y(fg)) / WW; fg = fg.map((v, i) => U.clamp(v + d * Wv[i], 0, 255)); }
            fg = fg.map(v => Math.round(v));
            sl.forEach((s, i) => { s.value = fg[i]; });
            upd();
          }, { small: true, kind: 'primary', icon: 'eye' });
          F.controls.append(...sl, hideBtn);
          F.setCaption('背景的颜色固定为 (70, 150, 90)。每个圆点的亮度有一点随机起伏，两种颜色起伏得一样。');
          const ro = W.readouts(S1.fig);
          const rF = W.readout('$Y$（符号）', { parent: ro, color: 'gold' });
          const rB = W.readout('$Y$（背景）', { parent: ro });
          const rDY = W.readout('$|\\Delta Y|$', { parent: ro, color: 'accent' });

          U.paras(S2.text, [
            '被压掉的是什么？灰度只看 $\\ck{\\vec w}$ 方向；和 $\\vec w$ 垂直的方向，全被丢掉了。',
            '$Y$ 相同的颜色排成一个**和 $\\vec w$ 垂直的平面**（右图的蓝色切片）。同一个平面上的颜色，投影落在 $\\vec w$ 方向的同一点，灰度图里一模一样。从三维压到一维，丢掉了整整两个方向。',
            '"替我藏起来"做的正是一次投影：把符号的颜色沿 $\\vec w$ 方向推到背景所在的平面上——平面上离它最近的颜色，色相几乎不变。',
          ]);
          W.callout(S2.text, { kind: 'world', title: '这里的线性代数', text: '降维总要丢东西。做黑白印刷、给色弱读者设计图表时，设计师要检查几种颜色的亮度是否拉得开：只靠色相区分的两种颜色，压成一维可能就分不开了。' });
          const view = { yaw: -0.22, pitch: 0.38 };
          function slice(y) {      // 立方体 [0,1]³ 与平面 w·c = y 的截面（凸多边形）
            const V = [...Array(8).keys()].map(k => [k & 1, (k >> 1) & 1, (k >> 2) & 1]), pts = [];
            for (let i = 0; i < 8; i++) for (let bt = 0; bt < 3; bt++) {
              if (i & (1 << bt)) continue;
              const P0 = V[i], P1 = V[i | (1 << bt)], f0 = LA.dot(Wv, P0) - y, f1 = LA.dot(Wv, P1) - y;
              if (f0 * f1 > 0 || f0 === f1) continue;
              const q = LA.add(P0, LA.scale(LA.sub(P1, P0), f0 / (f0 - f1)));
              if (!pts.some(o => Math.hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) < 1e-6)) pts.push(q);
            }
            if (pts.length < 3) return null;
            const ce = pts.reduce((s, q) => LA.add(s, q), [0, 0, 0]).map(v => v / pts.length);
            const e1 = unit(LA.cross(Wv, [0, 0, 1])), e2 = LA.cross(unit(Wv), e1);
            return pts.sort((a, b) => Math.atan2(LA.dot(LA.sub(a, ce), e2), LA.dot(LA.sub(a, ce), e1)) - Math.atan2(LA.dot(LA.sub(b, ce), e2), LA.dot(LA.sub(b, ce), e1)));
          }
          const F2 = W.figure(S2.fig, { title: '颜色立方体', legend: [['blue', '$\\vec w$ · 同亮度平面'], ['violet', '投影'], ['accent', '被丢掉的部分']] });
          const p2 = new Plot(F2.body, {
            height: 330, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 0.82, center: [0.5, 0.5, 0.45] });
              for (let i = 0; i < 8; i++) for (let bt = 0; bt < 3; bt++) {
                if (i & (1 << bt)) continue;
                const j = i | (1 << bt), A = [i & 1, (i >> 1) & 1, (i >> 2) & 1], B = [j & 1, (j >> 1) & 1, (j >> 2) & 1];
                LA.line3(p, cam, [A, B], { color: c.ink2, width: 1, alpha: 0.35, glow: false });
              }
              [['R', [1.1, 0, 0]], ['G', [0, 1.1, 0]], ['B', [0, 0, 1.1]]].forEach(([nm, q]) => { const s = cam.P(...q); p.labelPx(nm, s[0], s[1], { size: 12.5, color: c.muted, align: 'center' }); });
              const bn = BG.map(v => v / 255), fn = fg.map(v => v / 255);
              const sb = slice(Y(bn)), sf = slice(Y(fn));
              if (sb) LA.poly3(p, cam, sb, { fill: c.blue, fillAlpha: 0.18, color: c.blue, width: 1.2, alpha: 0.7, glow: false });
              if (sf && Math.abs(Y(fn) - Y(bn)) > 0.004) LA.poly3(p, cam, sf, { color: c.ink2, width: 1.2, dash: [5, 4], alpha: 0.7, glow: false });
              const kEnd = Math.min(...Wv.map(v => 1 / v));
              LA.line3(p, cam, [[0, 0, 0], LA.scale(Wv, kEnd)], { color: c.blue, width: 2.4 });
              const we = cam.P(...LA.scale(Wv, kEnd));
              p.labelPx('w 方向', we[0] + 8, we[1] - 6, { size: 12, color: c.blue, bg: true });
              [[bn, BG], [fn, fg]].forEach(([q, raw]) => {
                const pr = LA.scale(Wv, LA.dot(Wv, q) / WW);
                LA.line3(p, cam, [q, pr], { color: c.accent, width: 1.6, dash: [4, 4], alpha: 0.9, glow: false });
                LA.dot3(p, cam, pr[0], pr[1], pr[2], { color: c.violet, r: 4.5 });
                LA.dot3(p, cam, q[0], q[1], q[2], { color: 'rgb(' + raw.map(c255).join(',') + ')', r: 7, glow: false });
              });
              p.labelPx('黑 (0,0,0)', cam.P(0, 0, 0)[0], cam.P(0, 0, 0)[1] + 14, { size: 11, color: c.muted, align: 'center' });
              p.labelPx('拖动旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
            },
          });
          LA.orbit(p2, view, { minPitch: -0.6 });
          F2.setCaption('两个圆点是背景色和符号色本身。蓝色切片：与背景同亮度的所有颜色；虚线框：与符号同亮度的颜色。两片重合，灰度就分不开。');
          function upd() {
            const yf = Y(fg), yb = Y(BG), dY = Math.abs(yf - yb);
            rF.set(fx(yf, 1)); rB.set(fx(yb, 1)); rDY.set(fx(dY, 1));
            p.request(); p2.request();
            const far = Math.hypot(fg[0] - BG[0], fg[1] - BG[1], fg[2] - BG[2]);
            if (!hidden && dY < 2.5 && far > 60) {
              hidden = true;
              more(ctx, S1.text, W.callout(null, { kind: 'good', title: '藏起来了', text: '彩色图里一眼就能看见的 ⊥，在灰度图里不见了：两种颜色的 $Y$ 只差 ' + fx(dY, 1) + '。它们在 $\\vec w$ 方向上的投影几乎一样长——相差的部分全在被丢掉的方向里。' }));
            }
          }
          upd();
        },
      },

      /* ================= 8 应用：三视图 ================= */
      {
        id: 'drawing', kind: 'world', tag: '工程制图', title: '三视图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '机械图纸上，一个零件通常画三张图：**主视图**（从前往后看）、**俯视图**（从上往下看）、**左视图**（从左往右看）。三个画面两两垂直——就是蒙日的办法，再多一张。',
            '每张视图都是一次投影。从前往后看，丢掉的是"前后"（$y$），留下 $x$ 和 $z$：$$P_{\\text{主}}=\\begin{bmatrix}1&0&0\\\\0&0&0\\\\0&0&1\\end{bmatrix}.$$ **把一个坐标置零**，就是投影到一个坐标平面上。另外两张分别把 $z$、$x$ 置零。',
            '三个矩阵都满足 $P^2=P$、$P^{\\mathsf T}=P$；加起来是 $2I$——每个坐标恰好出现在两张图里。这就是制图口诀"**长对正、高平齐、宽相等**"：长（$x$）在主视图和俯视图里，上下对正；高（$z$）在主视图和左视图里，左右平齐；宽（$y$）在俯视图和左视图里，彼此相等。',
            '拖动滑块转动零件：零件斜放时，视图里的线段变短了——投影不保长度。只有和画面平行的棱，才按真实长度画出来（看金色的斜棱）。所以画图时总要先把零件"摆正"。',
            '我国国家标准默认"第一角画法"：俯视图画在主视图下方，左视图画在主视图右方。美国等国家多用"第三角画法"，俯视图画在主视图上方。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '同一个物体，三个互相垂直的投影；每一个都丢掉一维，合起来却一维不丢。计算机辅助设计（CAD）软件从三维模型自动生成图纸，做的就是这几次投影。' });

          const PROF = [[0, 0], [4, 0], [4, 0.7], [1.5, 0.7], [0.8, 2.6], [0, 2.6]], DEP = 2.4, CEN = [2, 1.2, 1.3];
          const VERTS = [...PROF.map(([x, z]) => [x, 0, z]), ...PROF.map(([x, z]) => [x, DEP, z])];
          const EDGES = [];
          for (let i = 0; i < 6; i++) EDGES.push([i, (i + 1) % 6], [6 + i, 6 + (i + 1) % 6], [i, 6 + i]);
          const HL = [3, 4];
          let psi = 0, sel = 'front';
          const VIEWS = {
            front: { name: '主', M: [[1, 0, 0], [0, 0, 0], [0, 0, 1]], len: d => Math.hypot(d[0], d[2]) },
            top: { name: '俯', M: [[1, 0, 0], [0, 1, 0], [0, 0, 0]], len: d => Math.hypot(d[0], d[1]) },
            left: { name: '左', M: [[0, 0, 0], [0, 1, 0], [0, 0, 1]], len: d => Math.hypot(d[1], d[2]) },
          };
          const rotV = () => { const c = Math.cos(psi * D2R), s = Math.sin(psi * D2R); return VERTS.map(([x, y, z]) => [CEN[0] + (x - CEN[0]) * c - (y - CEN[1]) * s, CEN[1] + (x - CEN[0]) * s + (y - CEN[1]) * c, z]); };
          const F = W.figure(fig, { title: '一个零件的三视图（第一角画法，示意）', legend: [['violet', '投影'], ['gold', '斜棱']] });
          const p = new Plot(F.body, {
            height: 400, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), V = rotV(), mg = 10;
              const pw = (p.W - 3 * mg) / 2, ph = (p.H - 3 * mg) / 2;
              const sc = Math.min(pw / 5.3, ph / 5.0);
              const cx = [mg + pw / 2, 2 * mg + pw + pw / 2], cy = [mg + ph / 2 + 6, 2 * mg + ph + ph / 2 + 6];
              const map = {
                front: q => [cx[0] + (q[0] - CEN[0]) * sc, cy[0] + (CEN[2] - q[2]) * sc],
                top: q => [cx[0] + (q[0] - CEN[0]) * sc, cy[1] - (q[1] - CEN[1]) * sc],
                left: q => [cx[1] - (q[1] - CEN[1]) * sc, cy[0] + (CEN[2] - q[2]) * sc],
              };
              const segPx = (a, b, o) => p.seg(p.ix(a[0]), p.iy(a[1]), p.ix(b[0]), p.iy(b[1]), o);
              const frames = { front: [0, 0, '主视图（丢掉 y）'], left: [1, 0, '左视图（丢掉 x）'], top: [0, 1, '俯视图（丢掉 z）'], iso: [1, 1, '立体'] };
              Object.entries(frames).forEach(([k, [i, j, nm]]) => {
                const X = mg + i * (pw + mg), Yp = mg + j * (ph + mg), on = k === sel;
                p.px(g => { g.strokeStyle = on ? c.blue : c.ink2; g.globalAlpha = on ? 0.85 : 0.22; g.lineWidth = on ? 1.5 : 1; g.strokeRect(X + 0.5, Yp + 0.5, pw, ph); });
                p.labelPx(nm, X + 8, Yp + 12, { size: 11.5, color: on ? c.blue : c.muted });
              });
              // 长对正、高平齐：辅助线
              const xs = V.map(q => q[0]), zs = [0, 2.6];
              [Math.min(...xs), Math.max(...xs)].forEach(x => { const a = map.front([x, 0, 0]), b = map.top([x, Math.max(...V.map(q => q[1])), 0]); segPx([a[0], a[1]], [b[0], b[1]], { color: c.ink2, width: 1, dash: [2, 4], alpha: 0.35, glow: false }); });
              zs.forEach(z => { const a = map.front([Math.max(...xs), 0, z]), b = map.left([0, Math.max(...V.map(q => q[1])), z]); segPx(a, b, { color: c.ink2, width: 1, dash: [2, 4], alpha: 0.35, glow: false }); });
              ['front', 'top', 'left'].forEach(k => {
                EDGES.forEach(([i, j]) => {
                  const hl = (i === HL[0] && j === HL[1]);
                  segPx(map[k](V[i]), map[k](V[j]), { color: hl ? c.gold : c.violet, width: hl ? 2.6 : 1.5, alpha: hl ? 1 : 0.85 });
                });
              });
              // 立体图
              const cam0 = LA.cam({ yaw: -0.72, pitch: 0.42, scale: sc * 0.78 }), ce = cam0.P(...CEN);
              const cam = LA.cam({ yaw: -0.72, pitch: 0.42, scale: sc * 0.78, cx: cx[1] - ce[0], cy: cy[1] - ce[1] + 8 });
              EDGES.forEach(([i, j]) => { const hl = (i === HL[0] && j === HL[1]); LA.line3(p, cam, [V[i], V[j]], { color: c.gold, width: hl ? 2.8 : 1.5, alpha: hl ? 1 : 0.7 }); });
              [[[CEN[0], -1.9, CEN[2]], [CEN[0], -0.7, CEN[2]], '主'], [[CEN[0], CEN[1], 4.4], [CEN[0], CEN[1], 3.2], '俯'], [[-1.6, CEN[1], CEN[2]], [-0.4, CEN[1], CEN[2]], '左']].forEach(([a, b, nm]) => {
                LA.arrow3(p, cam, a, b, { color: VIEWS[sel].name === nm ? c.blue : c.ink2, width: 1.4, head: 7, glow: false });
                const s = cam.P(...a);
                p.labelPx(nm, s[0], s[1] - 8, { size: 11.5, color: VIEWS[sel].name === nm ? c.blue : c.muted, align: 'center' });
              });
            },
          });
          const mat = strip(F);
          F.controls.append(
            W.slider({ label: '转动零件', min: 0, max: 90, step: 1, value: psi, fmt: v => Math.round(v) + '°', onInput: v => { psi = v; upd(); } }),
            W.seg([{ label: '主视', value: 'front' }, { label: '俯视', value: 'top' }, { label: '左视', value: 'left' }], { value: sel, onChange: v => { sel = v; upd(); } }));
          F.setCaption('示意：被挡住的棱也画成了实线（正式图纸上画成虚线）。零件绕竖直的轴转动。');
          const ro = W.readouts(fig);
          const rTrue = W.readout('斜棱真长', { parent: ro, color: 'gold' });
          const rV = ['front', 'top', 'left'].map(k => W.readout(VIEWS[k].name + '视图里', { parent: ro, color: 'violet' }));
          function upd() {
            const V = rotV(), d = LA.sub(V[HL[1]], V[HL[0]]);
            mat.innerHTML = U.tex('P_{\\text{' + VIEWS[sel].name + '}}=' + LA.texMat(VIEWS[sel].M) + ',\\qquad P_{\\text{主}}+P_{\\text{俯}}+P_{\\text{左}}=2I', true);
            rTrue.set(fx(Math.hypot(...d), 2));
            ['front', 'top', 'left'].forEach((k, i) => rV[i].set(fx(VIEWS[k].len(d), 2)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 趣题：分别投影，再加起来？ ================= */
      {
        id: 'twice', kind: 'puzzle', title: '分别投影，再加起来？',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '两条过原点的直线 $\\ck{\\vec a_1}$、$\\ck{\\vec a_2}$ 张成一个平面。要把 $\\cx{\\vec b}$ 投影到这个平面上，有人想偷个懒：',
            '先把 $\\vec b$ 分别投影到两条直线上，得到 $\\cb{\\vec p_1}$、$\\cb{\\vec p_2}$——每个只要一个内积，不用解方程组；再把它们加起来。',
          ]);
          let phi = 60, answered = false, tw = null;
          const B = [1.5, 1.25, 1.5];
          const view = { yaw: -0.3, pitch: 0.82 };
          const geo = () => {
            const a1 = [1, 0, 0], a2 = [Math.cos(phi * D2R), Math.sin(phi * D2R), 0];
            const pp = [B[0], B[1], 0], p1 = LA.scale(a1, LA.dot(B, a1)), p2 = LA.scale(a2, LA.dot(B, a2));
            return { a1, a2, pp, p1, p2, sum: LA.add(p1, p2) };
          };
          W.quiz(text, {
            q: '$\\cb{\\vec p_1}+\\cb{\\vec p_2}$ 等于 $\\vec b$ 在平面上的投影 $\\vec p$ 吗？',
            options: ['总是相等', '只有两条直线互相垂直时才相等', '总是不相等', '只有 $\\vec b$ 本来就在平面里时才相等'], answer: 1,
            explain: '只有垂直时才相等。', wrongExplain: '答案是：只有两条直线互相垂直时才相等。',
            onResult: () => {
              answered = true; upd();
              const tmp = el('div');
              U.paras(tmp, [
                '右图里，白色虚线箭头是 $\\vec p_1+\\vec p_2$，紫色粗箭头是真正的投影 $\\vec p$。拖动滑块改变两条直线的夹角：只有在 90° 时两者重合。',
                '为什么？$\\vec p$ 的条件是误差垂直于 $\\vec a_1$、$\\vec a_2$。拿 $\\vec b-\\vec p_1-\\vec p_2$ 和 $\\vec a_1$ 做内积：$\\vec b-\\vec p_1$ 那部分是 0（$\\vec p_1$ 本来就是投影），剩下 $-\\vec a_1\\cdot\\vec p_2$。它为 0，当且仅当 $\\vec a_1\\perp\\vec a_2$。',
                '不垂直时，$\\vec a_2$ 的方向里本来就含着一点 $\\vec a_1$ 的成分，两个影子把这一部分**重复算了两次**。',
              ]);
              const els = Array.from(tmp.children);
              els.push(W.callout(null, { kind: 'good', title: '垂直的坐标轴特别好用', text: '方向两两垂直时，投影可以一个方向一个方向地分开算、再加起来，不用解方程组。第四章的施密特正交化，就是先把斜的方向"掰直"。' }));
              more(ctx, text, els);
            },
          });
          const F = W.figure(fig, { title: '两种投影法', legend: [['gold', '$\\vec b$'], ['blue', '两条直线 · 平面'], ['violet', '$\\vec p_1,\\vec p_2,\\vec p$'], ['ink', '$\\vec p_1+\\vec p_2$', 'dash']] });
          const p = new Plot(F.body, {
            height: 340, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), g = geo();
              const cam = LA.camFit(p, view, { fit: 2.1, center: [0.9, 0.8, 0.5] });
              sheet(p, cam, [-1.3, -1.1, 0], [4.3, 0, 0], [0, 3.6, 0], [0, 1, 0, 1], c.blue, { fillAlpha: 0.1, lines: 5 });
              [g.a1, g.a2].forEach((a, i) => {
                LA.line3(p, cam, [LA.scale(a, -1.6), LA.scale(a, 3.4)], { color: c.blue, width: 2, alpha: 0.85 });
                const s = cam.P(...LA.scale(a, 3.5));
                p.labelPx(i ? 'a₂' : 'a₁', s[0] + 4, s[1] - 6, { size: 15, color: c.blue, math: true, bg: true });
              });
              LA.line3(p, cam, [B, g.p1], { color: c.accent, width: 1.2, dash: [4, 4], alpha: 0.55, glow: false });
              LA.line3(p, cam, [B, g.p2], { color: c.accent, width: 1.2, dash: [4, 4], alpha: 0.55, glow: false });
              LA.arrow3(p, cam, [0, 0, 0], g.p1, { color: c.violet, width: 2.2, label: 'p₁', labelOpts: { math: true } });
              LA.arrow3(p, cam, [0, 0, 0], g.p2, { color: c.violet, width: 2.2, label: 'p₂', labelOpts: { math: true } });
              if (answered) {
                LA.line3(p, cam, [g.p1, g.sum], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.5, glow: false });
                LA.line3(p, cam, [g.p2, g.sum], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.5, glow: false });
                LA.arrow3(p, cam, [0, 0, 0], g.pp, { color: c.violet, width: 3.8 });
                LA.line3(p, cam, [g.pp, B], { color: c.accent, width: 2.4 });
                LA.arrow3(p, cam, [0, 0, 0], g.sum, { color: c.ink, width: 1.8, dash: [6, 4], glow: false });
                const s1 = cam.P(...g.sum), s0 = cam.P(...g.pp);
                p.labelPx('p₁+p₂', s1[0] + 8, s1[1] + 12, { size: 13, color: c.ink, bg: true });
                p.labelPx('p', s0[0] - 12, s0[1] + 12, { size: 15, color: c.violet, math: true, bg: true });
              }
              LA.arrow3(p, cam, [0, 0, 0], B, { color: c.gold, width: 2.8, label: 'b', labelOpts: { math: true } });
              p.labelPx('拖动旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view, { minPitch: -0.3 });
          const sA = W.slider({ label: '两条直线的夹角', min: 20, max: 160, step: 1, value: phi, fmt: v => Math.round(v) + '°', onInput: v => { if (tw) { tw.stop(); tw = null; } phi = v; upd(); } });
          F.controls.append(sA, W.btn('转到 90°', () => {
            if (tw) tw.stop();
            const f0 = phi;
            tw = U.tween(900, e => { phi = U.lerp(f0, 90, e); sA.value = phi; upd(); }, () => { tw = null; }, U.smoother);
          }, { small: true, kind: 'quiet' }));
          F.setCaption('朱色虚线：$\\vec b$ 分别垂直地落到两条直线上。先回答左边的问题，再看真正的投影。');
          const ro = W.readouts(fig);
          const rA = W.readout('$\\hat a_1\\cdot\\hat a_2$', { parent: ro, color: 'blue' });
          const rG = W.readout('$|\\vec p_1+\\vec p_2-\\vec p|$', { parent: ro, color: 'accent' });
          function upd() {
            const g = geo();
            rA.set(tiny(LA.dot(g.a1, g.a2)));
            rG.set(answered ? tiny(Math.hypot(...LA.sub(g.sum, g.pp))) : '先猜一猜');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 高观点：为什么投影就是最近点 ================= */
      {
        id: 'nearest', kind: 'deep', title: '为什么投影就是最近点',
        render(body, ctx) {
          const S1 = L.split(body), S2 = L.split(body);
          W.why(S1.text, { title: '凭什么是最近？', text: '前几幕是靠眼睛看出来的：垂足离 $\\vec b$ 最近。可是在 600 维、20 万维的空间里，眼睛帮不上忙。能不能**证明**它？' });
          U.paras(S1.text, [
            '在子空间里（先看一条直线）任取一点 $\\vec q$。$\\cx{\\vec b}$、$\\cb{\\vec p}$、$\\vec q$ 三点围成一个三角形，直角在 $\\vec p$——误差垂直于直线。',
            '勾股定理：$$|\\cx{\\vec b}-\\vec q|^2=|\\ct{\\vec e}|^2+|\\cb{\\vec p}-\\vec q|^2\\ \\ge\\ |\\ct{\\vec e}|^2,$$ 等号只在 $\\vec q=\\vec p$ 时成立。',
            '拖动白点 $\\vec q$（或金点 $\\vec b$）：金框正方形的面积，总等于朱色、紫色两块正方形之和。',
          ]);
          const U1 = unit([1, 0.28]);
          let b = [1.5, 2.3], s = 4.3;
          const geo = () => { const sp = LA.dot(b, U1), pp = LA.scale(U1, sp), e = LA.sub(b, pp), q = LA.scale(U1, s); return { sp, pp, e, q }; };
          const square = (p, A, B, away, col, o = {}) => {
            const d = LA.sub(B, A), Ld = Math.hypot(...d);
            if (Ld < 1e-6) return;
            let n = [-d[1], d[0]];
            const mid = LA.scale(LA.add(A, B), 0.5);
            if (LA.dot(n, LA.sub(away, mid)) > 0) n = [-n[0], -n[1]];
            p.poly([A, B, LA.add(B, n), LA.add(A, n)], { fill: Theme.a(col, o.fa || 0.2), color: Theme.a(col, 0.85), width: o.w || 1.2, glow: false });
          };
          const F = W.figure(S1.fig, { title: '直角三角形上的三块正方形', legend: [['gold', '$|\\vec b-\\vec q|^2$'], ['accent', '$|\\vec e|^2$'], ['violet', '$|\\vec p-\\vec q|^2$']] });
          const p = new Plot(F.body, {
            xmin: -1.4, xmax: 6.6, ymin: -3, ymax: 4.3, equal: true, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), g = geo();
              p.seg(-U1[0] * 14, -U1[1] * 14, U1[0] * 14, U1[1] * 14, { color: c.blue, width: 2, alpha: 0.7 });
              square(p, g.q, b, g.pp, 'gold', { fa: 0.12, w: 1.6 });
              square(p, g.pp, b, g.q, 'accent', { fa: 0.24 });
              square(p, g.q, g.pp, b, 'violet', { fa: 0.24 });
              if (Math.hypot(...g.e) > 0.15 && Math.abs(s - g.sp) > 0.15) corner2(p, g.pp, unit(g.e), unit(LA.sub(g.q, g.pp)), 0.2);
              p.seg(g.pp[0], g.pp[1], b[0], b[1], { color: c.accent, width: 2.6 });
              p.seg(g.q[0], g.q[1], g.pp[0], g.pp[1], { color: c.violet, width: 2.6 });
              p.seg(g.q[0], g.q[1], b[0], b[1], { color: c.gold, width: 2 });
              p.dot(g.pp[0], g.pp[1], { color: c.violet, r: 4.5 });
              p.label('b', b[0], b[1], { dx: 10, dy: -12, math: true, size: 16, color: c.gold, bg: true });
              p.label('p', g.pp[0], g.pp[1], { dx: -6, dy: 16, math: true, size: 16, color: c.violet, bg: true });
              p.label('q', g.q[0], g.q[1], { dx: 6, dy: 17, math: true, size: 15, color: c.ink, bg: true });
            },
          });
          p.handle({ get: () => b, set: (x, y) => { b = [U.clamp(x, -1, 5.5), U.clamp(y, -2.5, 3.6)]; upd(); }, color: 'gold' });
          p.handle({ get: () => geo().q, set: (x, y) => { s = U.clamp(x * U1[0] + y * U1[1], -1.8, 6.8); upd(); }, color: 'ink', r: 6.5 });
          const ro = W.readouts(S1.fig);
          const rH = W.readout('$|\\vec b-\\vec q|^2$', { parent: ro, color: 'gold' });
          const rE = W.readout('$|\\vec e|^2$', { parent: ro, color: 'accent' });
          const rD = W.readout('$|\\vec p-\\vec q|^2$', { parent: ro, color: 'violet' });
          const rS = W.readout('后两者之和', { parent: ro });
          function upd() {
            const g = geo(), H = (b[0] - g.q[0]) ** 2 + (b[1] - g.q[1]) ** 2, E = LA.dot(g.e, g.e), D = (g.pp[0] - g.q[0]) ** 2 + (g.pp[1] - g.q[1]) ** 2;
            rH.set(fx(H, 3)); rE.set(fx(E, 3)); rD.set(fx(D, 3)); rS.set(fx(E + D, 3));
            p.request();
          }
          upd();

          /* ---- 第二节：600 维里验算 ---- */
          U.paras(S2.text, [
            '高维里没有图可画，但勾股定理可以用内积重新证一遍。把 $\\vec b-\\vec q$ 拆成 $\\ct{\\vec e}+(\\cb{\\vec p}-\\vec q)$：$$|\\vec b-\\vec q|^2=|\\vec e|^2+2\\,\\vec e\\cdot(\\vec p-\\vec q)+|\\vec p-\\vec q|^2.$$',
            '$\\vec p$ 和 $\\vec q$ 都在子空间里，它们的差也在；而 $\\vec e$ 垂直于子空间里的每一个向量——中间那一项是 0。所以勾股定理在任何维数、对任何子空间都成立：**投影是子空间里离 $\\vec b$ 最近的点，而且只有它一个**。',
            '右图在 600 维里验算：$\\cx{\\vec b}$ 是示意数据里一个"欧洲人"的基因型（600 个 0、1、2），子空间由另外两个人的基因型张成。随机换几个 $\\vec q$，看两根柱子是否一样长。',
          ]);
          W.callout(S2.text, { kind: 'deep', title: '"二乘"的来历', text: '用距离的**平方**来量误差，勾股定理才能把它干净地拆成两块、中间不留交叉项。下一章的"最小二乘"，名字就来自这里。' });
          const EU = LA.EUROPE(), G = EU.G;
          let who = 0, q = null, tries = 0;
          const Ab = LA.T([G[EU.n - 1], G[Math.floor(EU.n / 2)]]);
          let sol = LA.lsq(Ab, G[who]);
          const RQ = LA.rng(2008);
          const nums = () => {
            const bv = G[who], hyp = LA.sub(bv, q), d = LA.sub(sol.p, q);
            return { H: LA.dot(hyp, hyp), E: LA.dot(sol.e, sol.e), D: LA.dot(d, d), X: LA.dot(sol.e, d) };
          };
          const newQ = () => { tries++; q = LA.mv(Ab, sol.x.map(v => v + LA.gauss(RQ) * 0.75)); };
          newQ();
          const F2 = W.figure(S2.fig, { title: '600 维里的勾股定理（示意数据）', legend: [['gold', '$|\\vec b-\\vec q|^2$'], ['accent', '$|\\vec e|^2$'], ['violet', '$|\\vec p-\\vec q|^2$']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 3, height: 210, grid: false, axes: false,
            draw(p) {
              const c = C(), n = nums(), K = 1 / (n.H * 1.18), pad = 0.03;
              const X = v => pad + v * K;
              p.rect(pad, 1.85, n.H * K, 0.62, { fill: Theme.a('gold', 0.5), color: c.gold, width: 1.2, glow: false });
              p.rect(pad, 0.55, n.E * K, 0.62, { fill: Theme.a('accent', 0.5), color: c.accent, width: 1.2, glow: false });
              p.rect(X(n.E), 0.55, n.D * K, 0.62, { fill: Theme.a('violet', 0.5), color: c.violet, width: 1.2, glow: false });
              p.seg(X(n.H), 0.35, X(n.H), 2.7, { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.7, glow: false });
              p.label('|b − q|² = ' + fx(n.H, 1), pad, 2.62, { dy: -2, size: 12.5, color: c.gold, base: 'bottom' });
              p.label('|e|² = ' + fx(n.E, 1), pad, 0.42, { size: 12.5, color: c.accent, base: 'top' });
              p.label('|p − q|² = ' + fx(n.D, 1), X(n.H), 0.42, { size: 12.5, color: c.violet, base: 'top', align: 'right' });
            },
          });
          F2.controls.append(
            W.btn('随机换一个 $\\vec q$', () => { newQ(); upd2(); }, { small: true, kind: 'primary', icon: 'refresh' }),
            W.btn('换一个人', () => { who = (who + 37) % (EU.n - 2); sol = LA.lsq(Ab, G[who]); newQ(); upd2(); }, { small: true, kind: 'quiet' }));
          const ro2 = W.readouts(S2.fig);
          const rP = W.readout('第几个人', { parent: ro2, color: 'gold' });
          const rSum = W.readout('$|\\vec e|^2+|\\vec p-\\vec q|^2$', { parent: ro2 });
          const rX = W.readout('$\\vec e\\cdot(\\vec p-\\vec q)$', { parent: ro2, color: 'accent' });
          function upd2() {
            const n = nums();
            rP.set((who + 1) + '（' + EU.people[who].cn + '）');
            rSum.set(fx(n.E + n.D, 3) + ' / ' + fx(n.H, 3));
            rX.set(Math.abs(n.X) < 1e-7 ? '≈ 0（' + n.X.toExponential(0).replace('-', '−') + '）' : fx(n.X, 6));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 11 讲解：把 600 维的人压到一张纸上 ================= */
      {
        id: 'genome', kind: 'lesson', title: '把 600 维的人压到一张纸上',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '每个人是一个 600 维（真实数据里约 20 万维）的点。要画在纸上，就得把这团点投影到一个平面上。可是平面有无数个——**哪一个压得最不失真？**' });
          U.paras(text, [
            '先把每个位点都减去全体的平均值，让这团点的中心落在原点（终章细讲为什么）。',
            '取两个互相垂直的单位方向 $\\ck{\\vec u_1},\\ck{\\vec u_2}$ 张成平面。它们垂直，投影可以分开算（上一个趣题）：每个人在纸上的坐标就是两个内积 $(\\vec u_1\\cdot\\cx{\\vec b},\\ \\vec u_2\\cdot\\cx{\\vec b})$。',
            '右图随手选一个平面，把 430 个示意的"欧洲人"压上去，颜色代表国家（只是标签，计算时没有用到）。一团乱。',
            '勾股定理说，每个人的长度平方分成两份：留在平面上的 $|\\cb{\\vec p}|^2$ 和丢掉的 $|\\ct{\\vec e}|^2$。总量是固定的，所以**误差的平方和最小，就是留下的平方和最多**。读数是留下的比例。',
            '按"换一个平面"多试几次。',
          ]);
          const EU = LA.EUROPE(), n = EU.n, m = EU.m;
          const mu = new Float64Array(m);
          EU.G.forEach(r => { for (let l = 0; l < m; l++) mu[l] += r[l] / n; });
          const Z = EU.G.map(r => Float64Array.from(r, (v, l) => v - mu[l]));
          let tot = 0;
          Z.forEach(z => { for (let l = 0; l < m; l++) tot += z[l] * z[l]; });
          const names = [...new Set(EU.people.map(q => q.cn))];
          const cols = EU.people.map(q => softColor(names.indexOf(q.cn), names.length));
          let tries = 0, best = 0, frac = 0, coords = [], told = false, M = 1;
          const dotF = (z, u) => { let s = 0; for (let l = 0; l < m; l++) s += z[l] * u[l]; return s; };
          function plane() {
            tries++;
            const R = LA.rng(4242 + tries * 977);
            const g1 = Array.from({ length: m }, () => LA.gauss(R)), g2 = Array.from({ length: m }, () => LA.gauss(R));
            const Q = LA.gramSchmidt([g1, g2]).Q;
            coords = Z.map(z => [dotF(z, Q[0]), dotF(z, Q[1])]);
            const kept = coords.reduce((s, c) => s + c[0] * c[0] + c[1] * c[1], 0);
            frac = kept / tot; best = Math.max(best, frac);
            M = Math.max(...coords.map(c => Math.max(Math.abs(c[0]), Math.abs(c[1])))) * 1.12;
          }
          plane();
          const F = W.figure(fig, { title: '随手选的一个平面（示意数据）', legend: [['blue', '$\\vec u_1,\\vec u_2$']] });
          const p = new Plot(F.body, {
            xmin: -M, xmax: M, ymin: -M, ymax: M, equal: true, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C();
              p.seg(p.v.xmin, 0, p.v.xmax, 0, { color: c.blue, width: 1, alpha: 0.4, glow: false });
              p.seg(0, p.v.ymin, 0, p.v.ymax, { color: c.blue, width: 1, alpha: 0.4, glow: false });
              p.labelPx('u₁', p.W - 12, p.Y(0) - 10, { size: 13, color: c.blue, align: 'right', math: true });
              p.labelPx('u₂', p.X(0) + 8, 12, { size: 13, color: c.blue, math: true });
              coords.forEach((q, i) => p.dot(q[0], q[1], { color: cols[i], r: 2.7, ring: 0, glow: false, alpha: 0.9 }));
            },
          });
          F.controls.append(W.btn('换一个平面', () => {
            plane(); p.setView(-M, M, -M, M); upd();
            if (tries >= 4 && !told) {
              told = true;
              U.timeout(() => {
                const t0 = performance.now(), r = LA.pca(EU.G, 2), ms = performance.now() - t0, pc = r.explained[0] + r.explained[1];
                more(ctx, text, [
                  W.callout(null, { kind: 'think', title: '最好的平面留下多少？', text: '试了 ' + tries + ' 个平面，最好的一个也只留下 ' + U.fmt(best * 100, 2) + '%。刚才你的浏览器顺手算出了**留下最多**的那个平面（用时约 ' + Math.max(1, Math.round(ms)) + ' 毫秒）：它留下 ' + U.fmt(pc * 100, 1) + '%，是随手选的约 ' + Math.round(pc / best) + ' 倍。' }),
                  el('p', { html: U.md('它长什么样、怎样一步步找到它，是第三章到第八章的事。1901 年，皮尔逊（Karl Pearson）把这个问题叫作找"最贴近空间点系的平面"——终章揭晓答案。') }),
                ]);
              }, 30);
            }
          }, { small: true, kind: 'primary', icon: 'refresh' }));
          F.setCaption('每个点是一个人：两个坐标是他的 600 维基因型（减去平均值后）与 $\\vec u_1$、$\\vec u_2$ 的内积。示意数据，不是真实的论文数据。');
          const ro = W.readouts(fig);
          const rK = W.readout('留下的比例', { parent: ro, color: 'violet' });
          const rL = W.readout('丢掉的比例', { parent: ro, color: 'accent' });
          const rN = W.readout('试过的平面', { parent: ro });
          const rB = W.readout('其中最好的', { parent: ro, color: 'violet' });
          function upd() {
            rK.set(U.fmt(frac * 100, 2) + '%'); rL.set(U.fmt((1 - frac) * 100, 2) + '%');
            rN.set(String(tries)); rB.set(U.fmt(best * 100, 2) + '%');
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 挑战：投影练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '投影练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五道题：投影到直线、投影矩阵、特征值、分开投影、斜射的阳光。',
            '每道题第一次就答对，记一分：五分 ✦✦✦，三到四分 ✦✦，其余 ✦。',
          ]);
          const S3 = Math.sqrt(3);
          const QS = [
            { kind: 'num', fig: { mode: 'line', a: [1, 2], b: [4, 3] }, ans: 2, ansTex: '2',
              q: '$\\ck{\\vec a}=(1,2)$，$\\cx{\\vec b}=(4,3)$。把 $\\vec b$ 投影到 $\\vec a$ 所在的直线上：$\\cb{\\vec p}=t\\vec a$。倍数 $t$ 是多少？',
              hint: '$t=\\dfrac{\\vec a\\cdot\\vec b}{\\vec a\\cdot\\vec a}$。',
              sol: '$\\vec a\\cdot\\vec b=4+6=10$，$\\vec a\\cdot\\vec a=1+4=5$，$t=2$，$\\vec p=(2,4)$。误差 $\\vec e=(2,-1)$，验算 $\\vec e\\cdot\\vec a=2-2=0$。' },
            { kind: 'num', fig: { mode: 'line', a: [1, 1], b: [2, 0] }, ans: 0.5, ansTex: '\\tfrac12',
              q: '投影到直线 $\\ck{\\vec a}=(1,1)$ 上的矩阵是 $P=\\dfrac{\\vec a\\vec a^{\\mathsf T}}{\\vec a^{\\mathsf T}\\vec a}$。它左上角的数是多少？',
              hint: '$\\vec a\\vec a^{\\mathsf T}=\\begin{bmatrix}1&1\\\\1&1\\end{bmatrix}$，$\\vec a^{\\mathsf T}\\vec a=2$。',
              sol: '$P=\\tfrac12\\begin{bmatrix}1&1\\\\1&1\\end{bmatrix}$，四个数都是 $\\tfrac12$。右图：$\\vec b=(2,0)$ 被送到 $P\\vec b=(1,1)$。' },
            { kind: 'mc', fig: { mode: 'eig', a: [2, 1] },
              q: '投影矩阵 $P$ 的特征值可能是哪些？', opts: ['只有 $0$ 和 $1$', '任何实数', '只有 $1$', '$-1$、$0$ 和 $1$'], answer: 0,
              explain: '设 $P\\vec v=\\lambda\\vec v$，再投影一次：$P^2\\vec v=\\lambda^2\\vec v$；而 $P^2=P$，所以 $\\lambda^2=\\lambda$，$\\lambda$ 只能是 0 或 1。子空间里的方向是 1，垂直的方向是 0（右图）。' },
            { kind: 'mc', fig: { mode: 'two', a1: [1, 0], a2: [1, 1], b: [1, 2] },
              q: '平面上两条直线 $\\vec a_1=(1,0)$、$\\vec a_2=(1,1)$。把 $\\vec b=(1,2)$ 分别投影到两条直线上，再把两个投影相加，结果——',
              opts: ['等于 $\\vec b$：两条直线张成了整个平面', '不等于 $\\vec b$：两条直线不垂直', '等于 $\\vec 0$', '等于 $\\vec b$ 在 $\\vec a_1$ 上的投影'], answer: 1,
              explain: '$\\vec p_1=(1,0)$，$\\vec p_2=\\tfrac32(1,1)$，相加得 $(2.5,1.5)\\ne\\vec b$。两条直线张成整个平面，真正的投影就是 $\\vec b$ 自己；只有方向互相垂直时，才能分开投影再相加。' },
            { kind: 'num', fig: { mode: 'line', a: [0, 2.6], b: [-2.6 * S3 / 2, 1.3], la: 'n', lb: 's' }, ans: 0.5, tol: 0.005, ansTex: '\\tfrac12',
              q: '正午太阳的高度角是 $30^\\circ$。地面每平方米得到的阳光，是太阳直射时的多少倍？',
              hint: '指向太阳的单位向量 $\\vec s$ 在地面法向量 $\\vec n$ 上的投影长度：$\\vec n\\cdot\\vec s$。',
              sol: '$\\vec n\\cdot\\vec s=\\cos60^\\circ=\\sin30^\\circ=\\tfrac12$：同一束光铺开在两倍的面积上。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '', legend: [['gold', '$\\vec b$'], ['blue', '直线'], ['violet', '投影'], ['accent', '误差']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -2.8, xmax: 4.8, ymin: -1.4, ymax: 4.4, equal: true, height: 360,
            draw(p) {
              const c = C(), f = QS[qi].fig;
              const fullLine = (a, col, o = {}) => { const u = unit(a); p.seg(-u[0] * 14, -u[1] * 14, u[0] * 14, u[1] * 14, Object.assign({ color: col, width: 1.8, alpha: 0.7, glow: false }, o)); };
              if (f.mode === 'line') {
                fullLine(f.a, c.blue);
                p.vec(0, 0, f.a[0], f.a[1], { color: c.blue, width: 2.4 });
                p.label(f.la || 'a', f.a[0], f.a[1], { dx: 8, dy: -10, math: true, size: 16, color: c.blue, bg: true });
                if (shown) {
                  const r = LA.projLine(f.b, f.a);
                  p.vec(0, 0, r.p[0], r.p[1], { color: c.violet, width: 4 });
                  if (Math.hypot(...r.e) > 0.15) corner2(p, r.p, unit(r.e), unit(LA.scale(r.p, -1)), 0.2);
                  p.seg(r.p[0], r.p[1], f.b[0], f.b[1], { color: c.accent, width: 2.4 });
                  p.label('p', r.p[0], r.p[1], { dx: 10, dy: 12, math: true, size: 16, color: c.violet, bg: true });
                }
                p.vec(0, 0, f.b[0], f.b[1], { color: c.gold, width: 2.8 });
                p.label(f.lb || 'b', f.b[0], f.b[1], { dx: 10, dy: -12, math: true, size: 16, color: c.gold, bg: true });
              } else if (f.mode === 'eig') {
                fullLine(f.a, c.blue, { width: 2.4, alpha: 0.9 });
                const u = unit(f.a), w = [-u[1], u[0]];
                fullLine(w, c.muted, { dash: [4, 5], width: 1.2 });
                if (shown) {
                  p.vec(0, 0, u[0] * 2.4, u[1] * 2.4, { color: c.violet, width: 3.4 });
                  p.label('P v = v（λ = 1）', u[0] * 2.4, u[1] * 2.4, { dx: 8, dy: -12, size: 13, color: c.violet, bg: true });
                  p.vec(0, 0, w[0] * 1.8, w[1] * 1.8, { color: c.gold, width: 2.4 });
                  p.dot(0, 0, { color: c.violet, r: 5 });
                  p.label('P v = 0（λ = 0）', w[0] * 1.8, w[1] * 1.8, { dx: 8, dy: -12, size: 13, color: c.gold, bg: true });
                }
              } else {
                fullLine(f.a1, c.blue); fullLine(f.a2, c.blue);
                const r1 = LA.projLine(f.b, f.a1), r2 = LA.projLine(f.b, f.a2);
                p.seg(f.b[0], f.b[1], r1.p[0], r1.p[1], { color: c.accent, width: 1.2, dash: [4, 4], alpha: 0.7 });
                p.seg(f.b[0], f.b[1], r2.p[0], r2.p[1], { color: c.accent, width: 1.2, dash: [4, 4], alpha: 0.7 });
                p.vec(0, 0, r1.p[0], r1.p[1], { color: c.violet, width: 2.6 });
                p.vec(0, 0, r2.p[0], r2.p[1], { color: c.violet, width: 2.6 });
                p.label('p₁', r1.p[0], r1.p[1], { dx: 6, dy: 14, size: 14, color: c.violet, bg: true, math: true });
                p.label('p₂', r2.p[0], r2.p[1], { dx: 8, dy: -2, size: 14, color: c.violet, bg: true, math: true });
                if (shown) {
                  const sm = LA.add(r1.p, r2.p);
                  p.vec(0, 0, sm[0], sm[1], { color: c.ink, width: 1.8, dash: [6, 4], glow: false });
                  p.label('p₁+p₂', sm[0], sm[1], { dx: 8, dy: -10, size: 13, color: c.ink, bg: true });
                }
                p.vec(0, 0, f.b[0], f.b[1], { color: c.gold, width: 2.8 });
                p.label('b', f.b[0], f.b[1], { dx: 10, dy: -12, math: true, size: 16, color: c.gold, bg: true });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; shown = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'z3p-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol != null ? qq.tol : 1e-6, placeholder: '可以写分数，如 1/2',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 $' + qq.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.opts, answer: qq.answer, explain: qq.explain, onResult: ok => finish(i, ok) });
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
          function go(i) { load(i); more(ctx, text, ask(i)); }
          function result() {
            const stars = score >= 5 ? 3 : score >= 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '五题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '投影的几件事，已经用得很顺手了。' : '记住一句话就够：误差垂直于子空间。投影到直线 $t=\\frac{\\vec a\\cdot\\vec b}{\\vec a\\cdot\\vec a}$，投影两次等于一次。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 13 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：误差垂直于子空间',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '把一个立体画到纸上，把一个高维的人压到平面上——"压得最不失真"有了精确的意思：**让误差最短**。最短的时候，误差垂直于子空间。',
              '这一个条件推出了整章：投影到直线，$t=\\frac{\\vec a\\cdot\\vec b}{\\vec a\\cdot\\vec a}$；投影到 $A$ 的列空间，$A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$；投影本身是矩阵 $P=A(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}$，投影两次等于一次。勾股定理保证它就是最近的点，在任何维数里都是。',
              '回到基因地图。给定一个平面，怎样把每个人压上去，已经会了；勾股定理还告诉我们，**误差的平方和最小，就是留下的最多**。还没解决的是：哪一个平面？先在二维里转一转：',
            ],
            extra(text) {
              const R = LA.rng(1901), PTS = [];
              for (let i = 0; i < 44; i++) { const a = LA.gauss(R) * 1.5, b = LA.gauss(R) * 0.45, t = 0.55; PTS.push([a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t)]); }
              const mx = PTS.reduce((s, q) => s + q[0], 0) / PTS.length, my = PTS.reduce((s, q) => s + q[1], 0) / PTS.length;
              PTS.forEach(q => { q[0] -= mx; q[1] -= my; });
              let sxx = 0, sxy = 0, syy = 0;
              PTS.forEach(([x, y]) => { sxx += x * x; sxy += x * y; syy += y * y; });
              const BEST = 0.5 * Math.atan2(2 * sxy, sxx - syy) / D2R, TOT = sxx + syy;
              let ang = -35, tw = null;
              const F = W.figure(text, { title: '哪一条直线最贴近这团点？', legend: [['gold', '数据'], ['blue', '直线'], ['accent', '误差']] });
              const p = new Plot(F.body, {
                xmin: -4, xmax: 4, ymin: -2.3, ymax: 2.3, equal: true, height: 210, grid: false, axes: false,
                draw(p) {
                  const c = C(), u = [Math.cos(ang * D2R), Math.sin(ang * D2R)];
                  p.seg(-u[0] * 9, -u[1] * 9, u[0] * 9, u[1] * 9, { color: c.blue, width: 2.2 });
                  PTS.forEach(q => {
                    const t = q[0] * u[0] + q[1] * u[1];
                    p.seg(q[0], q[1], t * u[0], t * u[1], { color: c.accent, width: 1.2, alpha: 0.75, glow: false });
                    p.dot(t * u[0], t * u[1], { color: c.violet, r: 2.2, ring: 0, glow: false });
                    p.dot(q[0], q[1], { color: c.gold, r: 3.2, ring: 0 });
                  });
                },
              });
              const sl = W.slider({ label: '直线的方向', min: -90, max: 90, step: 1, value: ang, fmt: v => Math.round(v) + '°', onInput: v => { if (tw) { tw.stop(); tw = null; } ang = v; upd(); } });
              F.controls.append(sl, W.btn('转到最贴近', () => {
                if (tw) tw.stop();
                const a0 = ang;
                tw = U.tween(1000, e => { ang = U.lerp(a0, BEST, e); sl.value = ang; upd(); }, () => { tw = null; }, U.smoother);
              }, { small: true, kind: 'quiet' }));
              function upd() {
                const u = [Math.cos(ang * D2R), Math.sin(ang * D2R)];
                const kept = PTS.reduce((s, q) => s + (q[0] * u[0] + q[1] * u[1]) ** 2, 0);
                F.setCaption('留下 $\\sum|\\vec p|^2=' + fx(kept, 2) + '$，丢掉 $\\sum|\\vec e|^2=' + fx(TOT - kept, 2) + '$，合计总是 $' + fx(TOT, 2) + '$。');
                p.request();
              }
              upd();
            },
            notes: [
              '**投影到直线**：$\\cb{\\vec p}=\\frac{\\vec a\\cdot\\vec b}{\\vec a\\cdot\\vec a}\\vec a$，误差 $\\ct{\\vec e}=\\vec b-\\vec p$ 垂直于 $\\vec a$。',
              '**投影到子空间**：误差垂直于 $A$ 的每一列，$A^{\\mathsf T}(\\vec b-A\\hat x)=\\vec 0$，即 $A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$。',
              '**投影矩阵** $P=A(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}$：$P^2=P$，$P^{\\mathsf T}=P$，特征值只有 1 和 0；$I-P$ 投影到垂直的方向。',
              '**最近点**：$|\\vec b-\\vec q|^2=|\\vec e|^2+|\\vec p-\\vec q|^2$，任何维数都成立。',
              '**只有垂直时才能分开算**：分别投影到两条直线再相加，只在两条直线垂直时等于投影到平面上。',
              '蒙日（1795 年前后公开讲授）的画法几何：两个互相垂直的画面；今天的三视图把一个坐标置零，"长对正、高平齐、宽相等"。',
              '朗伯（1760）：照度正比于入射角的余弦 $\\vec n\\cdot\\vec s$。BT.601 灰度 $Y=0.299R+0.587G+0.114B$：同一个与 $\\vec w$ 垂直的平面上的颜色，灰度相同。',
            ],
            next: '下一章：最贴近。方程比未知数多、彼此矛盾，没有精确解——那就找最贴近的：把 $\\vec b$ 投影到 $A$ 的列空间。勒让德（1805）与高斯管它叫最小二乘法。',
          });
        },
      },
    ],
  });
})();
