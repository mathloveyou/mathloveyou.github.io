/* =========================================================
   长镜头 · 第八章 —— 一项一项，长成整条曲线
   sin x 的泰勒多项式逐阶生长（光照得越来越远）→ eˣ 同理
   → 1/(1+x²)：光永远停在 |x|=1 → 一瞬之中藏着整条曲线（对解析函数而言）
   ========================================================= */
(function () {
  'use strict';
  const FACT = [1];
  for (let i = 1; i <= 45; i++) FACT[i] = FACT[i - 1] * i;
  const ACTS = {
    sin: { f: Math.sin, coef: k => (k % 2 ? (((k - 1) / 2) % 2 ? -1 : 1) / FACT[k] : 0), degs: Array.from({ length: 11 }, (_, j) => 2 * j + 1),
      view: { xmin: -9.6, xmax: 9.6, ymin: -2.7, ymax: 2.7 }, tol: 0.04, t0: 0.4, dt: 2.6, morph: 1.3 },
    exp: { f: Math.exp, coef: k => 1 / FACT[k], degs: Array.from({ length: 11 }, (_, j) => j),
      view: { xmin: -6, xmax: 3.2, ymin: -2.4, ymax: 14 }, tol: 0.08, t0: 0.6, dt: 1.18, morph: 0.8 },
    rat: { f: x => 1 / (1 + x * x), coef: k => (k % 2 ? 0 : ((k / 2) % 2 ? -1 : 1)), degs: Array.from({ length: 21 }, (_, j) => 2 * j),
      view: { xmin: -2.6, xmax: 2.6, ymin: -1.25, ymax: 2.2 }, tol: 0.04, t0: 0.8, dt: 0.66, morph: 0.45 },
  };
  /** 某一幕在本步内的时刻 s：已完成的项、正在生长的项与进度 */
  function stage(act, s) {
    let j = -1, lam = 0;
    for (let i = 0; i < act.degs.length; i++) {
      const u = (s - act.t0 - i * act.dt) / act.morph;
      if (u <= 0) break;
      j = i; lam = U.smooth(Math.min(1, u));
    }
    return { j, lam };
  }
  /** 第 j 个多项式（0..j-1 全部 + 第 j 项乘 λ） */
  function poly(act, j, lam) {
    const cs = [];
    for (let i = 0; i <= j; i++) { const k = act.degs[i]; cs.push([k, act.coef(k) * (i === j ? lam : 1)]); }
    return x => { let s = 0; for (const [k, c] of cs) if (c) s += c * Math.pow(x, k); return s; };
  }
  /** 贴合范围：从 0 向两边扫，误差超过 tol 就停 */
  function reach(act, P) {
    const span = act.view.xmax - act.view.xmin, h = span / 600;
    let a = 0, b = 0;
    for (let x = 0; x <= act.view.xmax + span; x += h) { if (Math.abs(P(x) - act.f(x)) > act.tol) break; b = x; }
    for (let x = 0; x >= act.view.xmin - span; x -= h) { if (Math.abs(P(x) - act.f(x)) > act.tol) break; a = x; }
    return [a, b];
  }
  function texFor(name, d) {
    if (d < 0) return '';
    if (name === 'sin') {
      const t = k => (k === 1 ? 'x' : '\\tfrac{x^{' + k + '}}{' + k + '!}');
      const sg = k => (((k - 1) / 2) % 2 ? '-' : '+');
      if (d <= 7) { let s = 'x'; for (let k = 3; k <= d; k += 2) s += sg(k) + t(k); return '\\sin x\\approx ' + s; }
      return '\\sin x\\approx x-\\tfrac{x^3}{3!}+\\tfrac{x^5}{5!}-\\cdots' + sg(d) + t(d);
    }
    if (name === 'exp') {
      const t = k => (k === 0 ? '1' : k === 1 ? 'x' : '\\tfrac{x^{' + k + '}}{' + k + '!}');
      if (d <= 3) { let s = '1'; for (let k = 1; k <= d; k++) s += '+' + t(k); return '\\e^x\\approx ' + s; }
      return '\\e^x\\approx 1+x+\\tfrac{x^2}{2!}+\\cdots+' + t(d);
    }
    const sg = k => ((k / 2) % 2 ? '-' : '+');
    if (d <= 4) { let s = '1'; for (let k = 2; k <= d; k += 2) s += sg(k) + 'x^{' + k + '}'; return '\\tfrac{1}{1+x^2}\\approx ' + s; }
    return '\\tfrac{1}{1+x^2}\\approx 1-x^2+x^4-\\cdots' + sg(d) + 'x^{' + d + '}';
  }

  Book.film('taylor', {
    after: 'formula', id: 'film', title: '长镜头：一项一项，长成整条曲线',
    intro: [
      '我们只知道 $\\sin$ 在原点这一个点的信息——可那是它的**全部**导数。这段**长镜头**让泰勒多项式一项一项地生长，看看这些信息能把曲线还原多远。',
      '金色的光带，标出近似与真实曲线几乎分不清（误差小于 $0.04$）的范围。',
    ],
    outro: ['最后一幕很要紧：并不是每个光滑函数都"藏"得住整条曲线。能被泰勒级数完整还原的函数，叫作**解析函数**。'],
    film: {
      title: '泰勒多项式的生长',
      aspect: 0.6,
      legend: [['blue', '原函数'], ['accent', '泰勒多项式'], ['gold', '照亮的范围'], ['violet', '收敛的边界']],
      plot: { grid: true, axes: true, xlabel: 'x', ylabel: 'y', gridAlpha: 0.8 },
      steps: [
        { id: 'sin', dur: 5, title: '只看得见一个点', tex: '\\cf{\\sin x}:\\;\\; 0,\\,1,\\,0,\\,-1,\\,0,\\,1,\\,\\dots',
          say: '正弦曲线。我们只知道它在原点的各阶导数：$0,\\,1,\\,0,\\,-1,\\,0,\\,1,\\dots$' },
        { id: 'orders', dur: 30, title: '一项，又一项', tex: '\\ct{P_n(x)}=\\sum_{k=0}^{n}\\dfrac{f^{(k)}(0)}{k!}\\,x^k',
          say: ['第一项是切线 $y=x$：只在原点附近贴得住。', '每加一项，近似曲线就多贴合一段——光照得越来越远。', '$x^n$ 长得很快，可 $n!$ 长得更快：只要项数足够多，再远的地方也能照亮。'] },
        { id: 'exp', dur: 14, title: '指数函数也一样', tex: '\\cf{\\e^x}=\\sum_{k=0}^{\\infty}\\dfrac{x^k}{k!}',
          say: ['$\\e^x$ 的每一阶导数都是它自己，原点处全是 $1$。', '近似一项一项贴上去，光带朝两边不断延伸。'] },
        { id: 'fail', dur: 16, title: '光的边界', tex: '\\cf{\\dfrac{1}{1+x^2}}=1-x^2+x^4-\\cdots\\quad(\\cv{|x|<1})',
          say: ['但并非总是如此。$\\dfrac{1}{1+x^2}$ 在实数上处处光滑……', '……它的泰勒多项式却只在 $|x|<1$ 里越贴越紧；越过 $1$，加再多项也只会越甩越远。', '光，永远停在 $|x|=1$。原因藏在复数 $\\pm i$ 里：它们离原点恰好是 $1$。'] },
        { id: 'end', dur: 7, title: '一瞬之中', tex: '\\text{一瞬之中，藏着整条曲线}\\;(\\text{解析函数})',
          say: '一瞬之中，藏着整条曲线——对解析函数而言，这句话一字不差。' },
      ],
      camera(p, A) {
        let v = ACTS.sin.view;
        if (A.reached('exp')) v = Film.lerpView(ACTS.sin.view, ACTS.exp.view, A.e('exp', 0, 0.06));
        if (A.reached('fail')) v = Film.lerpView(ACTS.exp.view, ACTS.rat.view, A.e('fail', 0, 0.06));
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        const C = Theme.c;
        const act = !A.reached('exp') ? 'sin' : !A.reached('fail') ? 'exp' : 'rat';
        const D = ACTS[act];
        const stepId = act === 'sin' ? 'orders' : act === 'exp' ? 'exp' : 'fail';
        const fadeIn = act === 'sin' ? 1 : A.e(stepId, 0.02, 0.1);
        const s = A.reached(stepId) ? A.sec(stepId) : -1;
        const { j, lam } = stage(D, s);

        p.group(fadeIn, () => {
          // 原函数
          const to = act === 'sin' ? U.lerp(D.view.xmin, D.view.xmax, A.e('sin', 0.05, 0.75, U.sine)) : D.view.xmax + 1;
          p.fn(D.f, { from: D.view.xmin - 1, to, color: C.blue, width: 2.6 });
          if (j >= 0) {
            const P = poly(D, j, lam);
            // 照亮的范围
            const [a, b] = reach(D, P);
            const lit = U.smooth((b - a) / (0.06 * (D.view.xmax - D.view.xmin)));
            p.px(c => {
              const g = c.createLinearGradient(0, 0, 0, p.H);
              g.addColorStop(0, Theme.a(C.gold, 0)); g.addColorStop(0.5, Theme.a(C.gold, 0.1)); g.addColorStop(1, Theme.a(C.gold, 0));
              c.globalAlpha = lit * p.ga; c.fillStyle = g;
              c.fillRect(p.X(a), 0, p.X(b) - p.X(a), p.H);
            });
            p.seg(a, 0, b, 0, { color: C.gold, width: 4, cap: 'butt', alpha: lit * 0.9 });
            // 前几阶的残影
            for (let i = Math.max(0, j - 3); i < j; i++) p.fn(poly(D, i, 1), { color: C.accent, width: 1.2, alpha: 0.12 + 0.04 * (i - j + 3), glow: false });
            p.fn(P, { color: C.accent, width: 2.4 });
            const d = D.degs[j];
            p.texPx('poly', '\\ct{' + texFor(act, lam > 0.5 ? d : (j > 0 ? D.degs[j - 1] : -1)) + '}', p.W / 2, 28, { size: 18, alpha: (j > 0 || lam > 0.5) ? 1 : 0, bg: true });
            Film.hud(p, [['最高次', String(lam > 0.5 ? d : (j > 0 ? D.degs[j - 1] : 0)), 'accent'], ['照亮', '[' + U.fmt(a, 2, { fixed: true }) + ', ' + U.fmt(b, 2, { fixed: true }) + ']', 'gold']], { right: true, row: true, gap: 140, y: 52 });
          }
          // 原点：展开点
          const pulse = 0.5 + 0.5 * Math.sin(A.T * 2.4);
          p.dot(0, D.f(0), { color: C.gold, r: 5 + pulse, halo: true });
        });
        // 收敛的边界
        if (act === 'rat') {
          const ba = A.e('fail', 0.35, 0.5) * (A.reached('end') ? 1 : 1);
          for (const x of [-1, 1]) p.vline(x, { color: C.violet, width: 1.4, dash: [6, 5], alpha: ba });
          p.tex('b1', '\\cv{|x|=1}', 1, 1.9, { dx: 8, ax: 0, size: 14, alpha: ba });
          const ea = A.reached('end') ? A.e('end', 0, 0.25) : 0;
          p.texPx('endq', '\\text{光止于 }\\cv{|x|=1}\\text{：复平面上，}\\pm i\\text{ 离原点恰好是 }1', p.W / 2, p.H - 40, { size: 15, alpha: ea, bg: true });
        }
      },
    },
  });
})();
