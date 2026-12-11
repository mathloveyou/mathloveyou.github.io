/* =========================================================
   长镜头 · 卷一第八章 —— 你在这里（插在 clock 之后，约 78 秒）
   地球与 5 颗卫星（LA.GPS 示意数据），5 个伪距球面一个个从卫星长出来
   → 方程 i 减去 t 份方程 1：平方项系数 1 − t，球面越鼓越大、始终穿过交线圆，展平成平面
   → 镜头拉近：四张平面挤在你身边
   → 钟差 b 不知道时，②③④ 三张平面随 b 平移，交点沿一条直线滑动；第五个方程把 b 钉住
   → 镜头转到你脚下：东、北、天三支箭头落在北京
   画面是时间的纯函数；数字全部由 LA.GPS 实时算出。三维小工具来自 c8-fix.js 的 window.Z1Fix。
   ========================================================= */
(function () {
  'use strict';
  const Z = window.Z1Fix;
  if (!Z || !window.LA || !LA.GPS) return;
  const G = LA.GPS, S = G.sats, RHO = G.rho, X = G.X, BT = G.b;
  const TAU = Math.PI * 2;
  const NUMC = ['①', '②', '③', '④', '⑤'];
  const SUBD = '₀₁₂₃₄₅₆₇₈₉';
  const sub = n => String(n).split('').map(d => SUBD[+d] || d).join('');
  const LIN = G.linear();
  const NP = LIN.A.map(r => r.slice(0, 3));
  /** 第 k 个相减后的方程（k = 0…3 ↔ 方程 ②…⑤ 减去 ①）在钟差 b 下的平面 n·x = d */
  const plane = (k, b) => ({ n: NP[k], d: LIN.y[k] - LIN.A[k][3] * b });
  /** ②③④ 三张平面的交点（钟差取 b） */
  const triple = b => LA.solve(NP.slice(0, 3), [0, 1, 2].map(k => plane(k, b).d));
  /** 方程 ⑤ 在三平面交点处差多少（换算成到平面 ⑤ 的距离，千公里） */
  const resid5 = b => { const q = triple(b), pl = plane(3, b); return (LA.dot(pl.n, q) - pl.d) / LA.norm(pl.n); };
  const PG = [1, 2, 3, 4].map(i => Z.pencilGeom(S[0], RHO[0], S[i], RHO[i]));    // 手机以为钟是准的（b = 0）时的球面
  const SOL = G.solve(), LL = LA.latlon(SOL.slice(0, 3)), ENU = LA.enuBasis(LL.lat, LL.lon);
  const MS = RHO.map(r => (r - BT) / G.C * 1e6);          // 信号走了多少毫秒
  const DT = SOL[3] / G.C * 1e6;
  /** 镜头：从北京的东北方、仰角约 40° 斜看过去——5 颗卫星在画面里分得开，四张平面也都不正好侧对镜头；落地时绕到西南边：东在右、北在左后方、天朝上 */
  const fromAzEl = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return LA.add(LA.add(LA.scale(G.enu.E, Math.cos(e) * Math.sin(a)), LA.scale(G.enu.N, Math.cos(e) * Math.cos(a))), LA.scale(G.enu.U, Math.sin(e))); };
  const V1 = Z.viewFrom(fromAzEl(40, 40));
  const V2 = Z.viewFrom(fromAzEl(218, 28));        // 从西南边看过去：东在右、北朝左后方、天朝上
  /** 远景取景：把 5 颗卫星和整个地球框进画面（正交投影下，取屏幕上的包围盒中心） */
  const FRAME = (() => {
    const cy = Math.cos(V1.yaw), sy = Math.sin(V1.yaw), cp = Math.cos(V1.pitch), sp = Math.sin(V1.pitch);
    const right = [cy, -sy, 0], up = [sy * sp, cy * sp, cp];
    const xs = [], vs = [];
    S.forEach(s => { xs.push(LA.dot(s, right)); vs.push(LA.dot(s, up)); });
    xs.push(-G.R, G.R); vs.push(-G.R, G.R);
    const mx = (Math.min(...xs) + Math.max(...xs)) / 2, mv = (Math.min(...vs) + Math.max(...vs)) / 2;
    const hw = (Math.max(...xs) - Math.min(...xs)) / 2, hh = (Math.max(...vs) - Math.min(...vs)) / 2;
    return { center: LA.add(LA.scale(right, mx), LA.scale(up, mv)), fit: Math.max(hh / 1.15, hw / 1.7) * 1.12 };
  })();
  const C0 = FRAME.center;
  const FIT0 = FRAME.fit, FIT1 = 2.6, FIT2 = 1.1;
  const EXT = 2.5;                    // 展平后圆周外再画多宽（千公里）
  const PATCH = 1.9;                  // 拉近后每张平面只画你身边的一小块
  const BSW = 4.2;                    // 钟差扫过的范围（示意：放大了）
  /** 钟差随时间：先往一边扫、再往另一边，最后在第五个方程的约束下来回收拢到真值 */
  function bAt(A) {
    if (!A.reached('slide')) return 0;
    if (A.reached('land')) return BT;
    const s = A.p('slide');
    if (s < 0.46) {
      const u = U.clamp((s - 0.06) / 0.4, 0, 1);
      return u < 0.3 ? U.lerp(0, -BSW, U.smooth(u / 0.3)) : U.lerp(-BSW, BSW, U.smooth((u - 0.3) / 0.7));
    }
    const u = U.clamp((s - 0.56) / 0.34, 0, 1);
    return BT + (BSW - BT) * Math.cos(u * Math.PI * 2.5) * Math.pow(1 - u, 2.2);
  }
  function angLerp(a, b, t) { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * t; }

  Book.film('fix', {
    after: 'clock', id: 'film', title: '长镜头：你在这里',
    intro: [
      '这段**长镜头**把前几幕串成一气：5 个伪距球面从卫星长出来，两两相减展平成平面；钟差不知道时，交点沿一条直线滑动，第五颗卫星把它钉住；最后东、北、天三支箭头落在北京。',
    ],
    outro: [
      '画面里是终章的示意数据（球形地球、构造的卫星位置），数字都由它实时算出。接下来三幕，是三个领域里的同一件事；尾声再用一张草稿，一行一行把它算出来。',
    ],
    film: {
      title: '你在这里',
      aspect: 0.66,
      legend: [['violet', '球面 · 伪距'], ['blue', '相减后的平面'], ['gold', '交点 · 钟差']],
      plot: { grid: false, axes: false },
      steps: [
        { id: 'grow', dur: 15, title: '五颗卫星，五个球面', tex: '\\cb{\\rho_i}=|\\vec s_i-\\cx{\\vec x}|+\\cx b,\\quad i=1,\\dots,5',
          say: ['5 颗卫星，各自广播"我在哪里、现在几点"。', '信号走了 ' + Math.min(...MS).toFixed(1) + '–' + Math.max(...MS).toFixed(1) + ' 毫秒；乘以光速，就是 5 个伪距。每一个都是一个球面。', '五个球面都从你身边擦过——可它们的方程是二次的。'] },
        { id: 'flatten', dur: 17, title: '相减：球面展平成平面', tex: '(\\text{方程 }i)-t\\,(\\text{方程 }1):\\quad(1-t)\\,|\\cx{\\vec x}|^2+\\cdots=\\cdots',
          say: ['把方程 ② 减去 $t$ 份方程 ①：平方项的系数从 $1$ 变到 $0$。', '球面越鼓越大，却始终穿过两个球面的交线圆——最后展平成一张平面。', '③、④、⑤ 也一样：四张平面，四个一次方程。'] },
        { id: 'meet', dur: 12, title: '四张平面', tex: '\\begin{aligned}&2(\\vec s_i-\\vec s_1)\\cdot\\cx{\\vec x}-2(\\cb{\\rho_i}-\\cb{\\rho_1})\\,\\cx b\\\\&\\quad=|\\vec s_i|^2-|\\vec s_1|^2-\\cb{\\rho_i^2}+\\cb{\\rho_1^2}\\end{aligned}',
          say: ['镜头拉近：四张平面挤在你身边。', '可方程里还有钟差 $b$——手机的钟快了一点，每个伪距都多出同一段。$b$ 不同，平面的位置就不同。'] },
        { id: 'slide', dur: 18, title: '钟差未知：交点沿直线滑动', tex: '\\cx b=' + (BT * 1000).toFixed(3) + '\\text{ km}\\;\\Rightarrow\\;\\delta t=\\frac{\\cx b}{c}=' + DT.toFixed(1) + '\\text{ ms}',
          say: ['先只看 ②③④ 三张平面：钟差 $b$ 每取一个值，平面各自平移，交点就挪一下。', '这些交点排成一条直线（示意：钟差的范围放大了）。卫星都在头顶，钟快一点，就像人站低一点。', '第五颗卫星多给一个方程：只有一个 $b$ 能让它也成立。交点定住了。'] },
        { id: 'land', dur: 16, title: '你在这里：北京', tex: '\\cx{\\vec x}\\;\\Rightarrow\\;' + LL.lat.toFixed(4) + '^\\circ\\mathrm N,\\ ' + LL.lon.toFixed(4) + '^\\circ\\mathrm E',
          say: ['换到你脚下：东、北、天三支箭头落在这一点上（第四章的两个旋转）。', '纬度 ' + LL.lat.toFixed(4) + '°，经度 ' + LL.lon.toFixed(4) + '°——北京。', '5 颗卫星、一个 4×4 方程组：你在这里。'] },
      ],
      draw(p, A) {
        const c = Theme.c;
        /* ---------- 镜头 ---------- */
        const zIn = A.e('meet', 0.05, 0.62, U.sine), zLand = A.e('land', 0.02, 0.55, U.sine);
        const fit = U.loglerp(U.loglerp(FIT0, FIT1, zIn), FIT2, zLand);
        const center = LA.add(LA.scale(C0, 1 - zIn), LA.scale(X, zIn));
        const drift = 0.12 * (A.T / A.total - 0.35);
        const view = { yaw: angLerp(V1.yaw + drift, V2.yaw, zLand), pitch: U.lerp(V1.pitch, V2.pitch, zLand) };
        const cam = LA.camFit(p, view, { fit, center });
        const P = q => cam.P(q[0], q[1], q[2]);

        const b = bAt(A);
        const farA = 1 - A.e('meet', 0.2, 0.6);           // 远景里的东西（球面、卫星标签）拉近时淡出
        const satA = A.e('grow', 0, 0.1) * (1 - A.e('land', 0, 0.3));

        /* ---------- 地球与轨道 ---------- */
        Z.earth(p, cam, G.R, { lines: U.lerp(0.3, 0.42, zIn), lat: 9, lon: 18 });
        p.group(A.e('grow', 0, 0.1) * farA, () => Z.shell(p, cam, G.RS, { alpha: 0.22 }));

        /* ---------- 1 五个球面长出来 ---------- */
        const sphA = A.reached('flatten') ? U.lerp(1, 0.12, A.e('meet', 0.1, 0.5)) : 1;
        if (sphA > 0.01) p.group(sphA, () => {
          S.forEach((s, i) => {
            const g = A.e('grow', 0.12 + 0.13 * i, 0.34 + 0.13 * i, U.smoother);
            if (g <= 0) return;
            // 正在相减的球面交给铅笔去画
            const k = i - 1, tk = k >= 0 ? A.e('flatten', 0.06 + 0.2 * k, 0.28 + 0.2 * k, U.smoother) : 0;
            if (k >= 0 && A.reached('flatten') && tk > 0) return;
            Z.sphere3(p, cam, s, RHO[i] * g, { color: c.violet, alpha: i === 0 && A.reached('flatten') ? 0.95 : 0.6, fillAlpha: 0.035, width: i === 0 && A.reached('flatten') ? 2.2 : 1.4 });
            if (A.on('grow') && g < 0.999) {
              const [x, y] = P(s);
              p.labelPx('ρ' + sub(i + 1) + ' = ' + (RHO[i] * g * 1000).toFixed(0) + ' km', x + 10, y + 14, { size: 11.5, mono: true, color: c.violet, bg: true });
            }
          });
        });
        if (A.on('grow')) {
          const n = S.filter((_, i) => A.p('grow') > 0.34 + 0.13 * i).length;
          Film.hud(p, S.slice(0, Math.max(1, n)).map((_, i) => ['伪距 ρ' + sub(i + 1), (RHO[i] * 1000).toFixed(1) + ' km', 'violet']), { alpha: A.e('grow', 0.3, 0.4), size: 13 });
        }

        /* ---------- 2 相减：球面展平成平面 ---------- */
        const planesOn = A.reached('flatten');
        const toPatch = A.e('meet', 0, 0.45);             // 大圆盘 → 你身边的一小块
        const showK = k => (A.reached('slide') && A.p('slide') < 0.5 && k === 3 ? 1 - A.e('slide', 0, 0.06) : A.reached('slide') && k === 3 ? A.e('slide', 0.48, 0.56) : 1);
        if (planesOn) {
          PG.forEach((g, k) => {
            if (!g) return;
            const tk = A.e('flatten', 0.06 + 0.2 * k, 0.28 + 0.2 * k, U.smoother);
            if (tk <= 0) return;
            const col = Z.mixCol(c.violet, c.blue, U.smooth(tk));
            if (!A.reached('meet')) {
              const busy = tk < 0.999;                  // 正在展平的那一张画得清楚些，已经展平的退到后面
              Z.pencil3(p, cam, g, tk, { color: col, alpha: busy ? 0.28 + 0.12 * tk : 0.2, extent: EXT, meridians: busy ? 14 : 8, fillAlpha: 0.045 });
              if (tk < 0.999) Z.circle3(p, cam, g.o, g.n, g.a, { color: c.violet, width: 2.4, alpha: 0.95 });
              if (A.on('flatten') && tk > 0 && tk < 1) {
                p.texPx('fl', '(\\text{方程 }' + (k + 2) + ')-' + tk.toFixed(2) + '\\,(\\text{方程 }1)\\;\\Rightarrow\\;\\cm{' + (1 - tk).toFixed(2) + '}\\,|\\cx{\\vec x}|^2+\\cdots', p.W / 2, 30, { size: 16, bg: true });
              }
              return;
            }
            // 拉近之后：每张平面画成你身边的一小块圆盘，随钟差 b 平移
            const pl = plane(k, b);
            const foot = Z.planeFoot(pl.n, pl.d, X);
            const cen = LA.add(LA.scale(g.o, 1 - toPatch), LA.scale(foot, toPatch));
            const rad = U.lerp(g.a + EXT, PATCH, toPatch);
            const vis = showK(k) * (A.reached('land') ? U.lerp(1, 0.3, A.e('land', 0.1, 0.5)) : 1);
            if (vis > 0.01) p.group(vis, () => {
              Z.disk3(p, cam, cen, pl.n, rad, { color: k === 3 && A.reached('slide') ? c.gold : c.blue, alpha: 0.7, fillAlpha: 0.075, rings: [0.5] });
              const lp = LA.add(cen, LA.scale(Z.frame3(Z.unit(pl.n))[0], rad));
              const [x, y] = P(lp);
              if (toPatch > 0.6) p.labelPx(NUMC[k + 1] + '−①', x + 6, y, { size: 12, color: k === 3 && A.reached('slide') ? c.gold : c.blue, bg: true, alpha: U.smooth((toPatch - 0.6) / 0.4) });
            });
          });
        }

        /* ---------- 3、4 交点：钟差未知时沿直线滑动 ---------- */
        if (A.reached('meet')) {
          const qa = A.e('meet', 0.6, 0.75);
          const q = triple(b);
          if (q && qa > 0) p.group(qa, () => {
            if (A.reached('slide')) {
              const lineA = A.e('slide', 0.1, 0.25) * (A.reached('land') ? 1 - A.e('land', 0, 0.2) : 1);
              const q1 = triple(-BSW * 1.25), q2 = triple(BSW * 1.25);
              if (lineA > 0) LA.line3(p, cam, [q1, q2], { color: c.gold, width: 1.4, dash: [5, 5], alpha: 0.75 * lineA, glow: false });
            }
            const locked = A.reached('land') || (A.reached('slide') && A.p('slide') > 0.9);
            if (!locked) {
              const [x, y] = P(q);
              p.px(cx => { cx.beginPath(); cx.arc(x, y, 7, 0, TAU); cx.lineWidth = 2.2; cx.strokeStyle = c.gold; cx.stroke(); });
            }
          });
          if (A.on('slide')) {
            const ms = b / G.C * 1e6;
            const rows = [['钟差 b', (b * 1000).toFixed(0) + ' km', 'gold'], ['= 手机的钟快了', ms.toFixed(2) + ' ms', 'gold']];
            if (A.p('slide') > 0.5) rows.push(['方程 ⑤ 还差', (Math.abs(resid5(b)) * 1000).toFixed(1) + ' km', 'accent']);
            Film.hud(p, rows, { alpha: A.e('slide', 0.04, 0.12), size: 14 });
          }
        }

        /* ---------- 卫星 ---------- */
        if (satA > 0.01) p.group(satA, () => S.forEach((s, i) => {
          LA.dot3(p, cam, s[0], s[1], s[2], { r: 4.8, color: c.ink });
          const [x, y] = P(s);
          p.labelPx(NUMC[i], x + 9, y - 10, { size: 13, color: c.ink2, bg: true, alpha: farA * 0.7 + 0.3 });
        }));

        /* ---------- 5 你在这里：东、北、天 ---------- */
        const lockA = A.reached('slide') ? A.e('slide', 0.9, 0.97) : 0;
        if (lockA > 0) {
          const pulse = A.reached('land') ? 0 : Math.sin(U.clamp((A.p('slide') - 0.9) / 0.1, 0, 1) * Math.PI);
          const [x, y] = P(X);
          p.px(cx => {
            cx.globalAlpha = lockA * p.ga * 0.35 * pulse;
            cx.fillStyle = c.gold; cx.beginPath(); cx.arc(x, y, 10 + 22 * pulse, 0, TAU); cx.fill();
          });
          p.group(lockA, () => LA.dot3(p, cam, X[0], X[1], X[2], { r: 6.5, color: c.gold, halo: true }));
        }
        if (A.reached('land')) {
          const ax = A.e('land', 0.3, 0.6), Lx = 0.5;
          if (ax > 0) {
            const tip = v => LA.add(X, LA.scale(v, Lx * ax));
            // 你脚下的东–北平面
            p.group(ax * 0.9, () => {
              for (let s = -2; s <= 2; s++) {
                LA.line3(p, cam, [LA.add(X, LA.add(LA.scale(ENU.E, s * 0.25), LA.scale(ENU.N, -0.5))), LA.add(X, LA.add(LA.scale(ENU.E, s * 0.25), LA.scale(ENU.N, 0.5)))], { color: c.ink2, width: 0.8, alpha: 0.22, glow: false });
                LA.line3(p, cam, [LA.add(X, LA.add(LA.scale(ENU.N, s * 0.25), LA.scale(ENU.E, -0.5))), LA.add(X, LA.add(LA.scale(ENU.N, s * 0.25), LA.scale(ENU.E, 0.5)))], { color: c.ink2, width: 0.8, alpha: 0.22, glow: false });
              }
            });
            LA.arrow3(p, cam, X, tip(ENU.E), { color: c.green, width: 2.8, label: ax > 0.7 ? '东' : null });
            LA.arrow3(p, cam, X, tip(ENU.N), { color: c.accent, width: 2.8, label: ax > 0.7 ? '北' : null });
            LA.arrow3(p, cam, X, tip(ENU.U), { color: c.blue, width: 2.8, label: ax > 0.7 ? '天' : null });
          }
          const ha = A.e('land', 0.6, 0.72);
          Film.hud(p, [['纬度', LL.lat.toFixed(4) + '°N', 'gold'], ['经度', LL.lon.toFixed(4) + '°E', 'gold'], ['钟差', DT.toFixed(1) + ' ms', 'gold']], { alpha: ha, size: 15 });
          const fa = A.e('land', 0.78, 0.9);
          if (fa > 0) { const [x, y] = P(X); p.labelPx('你在这里 · 北京', x - 14, y + 20, { size: 14, color: c.gold, bg: true, align: 'right', alpha: fa, weight: '600' }); }
          p.texPx('ll', '\\cx{\\vec x}=(' + SOL.slice(0, 3).map(v => v.toFixed(3)).join(',\\,') + ')\\ \\text{千公里}\\;\\Rightarrow\\;' + LL.lat.toFixed(4) + '^\\circ\\mathrm N,\\ ' + LL.lon.toFixed(4) + '^\\circ\\mathrm E', p.W / 2, p.H - 24, { size: 14, bg: true, alpha: A.e('land', 0.85, 0.95) });
        }
      },
    },
  });
})();
