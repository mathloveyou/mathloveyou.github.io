/* =========================================================
   长镜头 · 附卷第六章 —— 四个基本子空间（插在 bigpicture 之后，约 70 秒）
   A = [[1, 2, 2], [2, 4, 4]]（秩 1）：
   输入 ℝ³ 里，朱色的零空间（平面）与蓝色的行空间（直线）垂直 → 一个金色的 x 拆成 x_r + x_n，两份跟着 x 连续变化
   → 右边的输出 ℝ² 出现：紫色的列空间、绿色的左零空间；A 作用后零空间分量消失，x_r 落到列空间里的 b；
     和 x 只差一个零空间向量的一整片点，全都飞到同一个 b
   → x_r 沿行空间滑动，b 沿列空间同步滑动（一对一）；左零空间的方向永远到不了
   → 一个不在列空间里的 b：yᵀb ≠ 0，无解；投影回列空间得到最近的 p，误差 e 住在左零空间里（呼应卷三）
   色彩：行空间蓝、零空间朱、列空间与 b、p 紫、左零空间与 e 绿、x 金。坐标轴灰。
   画面是时间的纯函数；暂停在最后一步时可以拖动 b。
   ========================================================= */
(function () {
  'use strict';
  const Z = window.Four6;
  if (!Z) { console.warn('f6-four: 缺少 Four6（c6-four.js 没有加载？）'); return; }
  const TAU = Math.PI * 2;
  const A1 = Z.A1;
  const v = [1 / 3, 2 / 3, 2 / 3];                                     // 行空间（单位）
  const n1 = [2 / Math.sqrt(5), -1 / Math.sqrt(5), 0];                 // 零空间的单位正交基
  const n2 = [2, 4, -5].map(x => x / (3 * Math.sqrt(5)));
  const uD = [1 / Math.sqrt(5), 2 / Math.sqrt(5)];                     // 列空间
  const wD = [2 / Math.sqrt(5), -1 / Math.sqrt(5)];                    // 左零空间
  const GAIN = 3 * Math.sqrt(5);                                       // A(s·v) = s·3√5·uD
  const LX = -5.1, RX = 5.1, HW = 4.9, HH = 4.75, K3 = 2.0, KO = 0.42;
  const S0 = 0.95, A0 = 0.75, B0 = 0.35;
  const B_DEF = [6, 5];
  const f2 = v0 => LA.fmt(v0, 2);
  const fv = Z.fv;

  /** x 的坐标 (s, a, b)：x = s·v + a·n1 + b·n2 */
  function coords(A) {
    if (A.reached('split') && !A.reached('map')) {
      const ph = TAU * A.e('split', 0.1, 0.95, U.sine);
      return [S0 + 0.4 * Math.sin(ph), A0 * Math.cos(ph), B0 + 0.55 * Math.sin(2 * ph)];
    }
    if (A.reached('onto') && !A.reached('proj')) return [S0 + 0.85 * Math.sin(TAU * A.e('onto', 0.06, 0.94, U.sine)), A0, B0];
    return [S0, A0, B0];
  }
  const bOff = A => A.param('b', B_DEF);
  const camAt = (p, A) => LA.cam({
    yaw: -1.78 + 0.3 * Math.sin(A.T * TAU / 36),
    pitch: 0.42 + 0.06 * Math.sin(A.T * TAU / 52),
    scale: p.sx(K3), cx: p.X(LX), cy: p.Y(-0.45),
  });
  const W3 = (p, cam, q) => { const r = cam.P(q[0], q[1], q[2]); return [p.ix(r[0]), p.iy(r[1])]; };

  Book.film('four', {
    after: 'bigpicture', id: 'film', title: '长镜头：四个基本子空间',
    intro: [
      '这一幕是一段**长镜头**：从输入空间的两块，一直看到输出空间的两块。',
      '它会自己播放。点击画面暂停，拖动时间轴，或点下面任意一步跳过去；最后一步暂停时，可以拖动紫色的 $\\vec b$。',
    ],
    outro: [
      '颜色从头到尾不变：{k|蓝}是行空间，{t|朱}是零空间，{b|紫}是列空间与输出，{i|绿}是左零空间，{x|金}是 $\\vec x$。',
    ],
    film: {
      title: '四个基本子空间',
      aspect: 0.58,
      legend: [['blue', '行空间'], ['accent', '零空间'], ['violet', '列空间'], ['green', '左零空间'], ['gold', '$\\vec x$']],
      plot: { equal: true, xmin: -10.2, xmax: 10.2, ymin: -5.0, ymax: 5.0 },
      steps: [
        { id: 'spaces', dur: 12, title: '输入空间里的两块', tex: '\\ck{C(A^{\\mathsf T})}\\perp\\ct{N(A)},\\quad 1+2=3',
          say: [[0, '左边是输入空间 $\\mathbb R^3$。$A=\\begin{bmatrix}1&2&2\\\\2&4&4\\end{bmatrix}$ 把朱色平面上的每个向量都压成 0：零空间，2 维。'], [0.42, '蓝色直线是行空间：$(1,2,2)$ 的所有倍数，1 维。'], [0.7, '它们互相垂直：平面上的每个向量与 $(1,2,2)$ 的内积都是 0。']] },
        { id: 'split', dur: 14, title: '拆成两份', tex: '\\cx{\\vec x}=\\ck{\\vec x_r}+\\ct{\\vec x_n}',
          say: [[0, '任取一个 $\\vec x$。它唯一地拆成两份：行空间里的 $\\vec x_r$，加上零空间里的 $\\vec x_n$。'], [0.4, '$\\vec x$ 怎么动，两份就怎么跟着动：$\\vec x_r$ 是 $\\vec x$ 在直线上的投影，$\\vec x_n$ 是它在平面上的投影。'], [0.75, '两份互相垂直，围成一个长方形。']] },
        { id: 'map', dur: 16, title: 'A 作用', tex: 'A\\ct{\\vec x_n}=\\vec 0,\\quad A\\cx{\\vec x}=A\\ck{\\vec x_r}=\\cb{\\vec b}',
          say: [[0, '右边是输出空间 $\\mathbb R^2$：紫色的列空间（所有输出），和与它垂直的绿色左零空间。'], [0.22, '让 $A$ 作用：零空间分量被压成 0，只剩 $\\vec x_r$ 被送到列空间里的 $\\vec b=A\\vec x_r$。'], [0.5, '和 $\\vec x$ 只差一个零空间向量的点——金色的一整片——全都落到同一个 $\\vec b$：它们都是 $A\\vec x=\\vec b$ 的解。']] },
        { id: 'onto', dur: 12, title: '一对一', tex: '\\ck{C(A^{\\mathsf T})}\\ \\xrightarrow{\\ A\\ }\\ \\cb{C(A)}',
          say: [[0, '让 $\\vec x_r$ 沿行空间滑动：$\\vec b$ 沿列空间同步滑动——不同的 $\\vec x_r$ 给出不同的 $\\vec b$，一对一。'], [0.5, '列空间的每一点都被一个 $\\vec x_r$ 接住；绿色的左零空间方向，$A$ 永远到不了。']] },
        { id: 'proj', dur: 16, title: '够不着的 b', tex: '\\cb{\\vec b}=\\cb{\\vec p}+\\ci{\\vec e},\\quad \\ci{\\vec e}\\in N(A^{\\mathsf T}),\\quad A\\cx{\\hat x}=\\cb{\\vec p}',
          say: [[0, '最后，拿一个不在列空间里的 $\\vec b$。'], [0.14, '它有一份落在左零空间里（绿色）：$\\vec y^{\\mathsf T}\\vec b\\ne0$，相容条件不成立，$A\\vec x=\\vec b$ 无解。'], [0.42, '退而求其次：把 $\\vec b$ 投影回列空间，得到最近的 $\\vec p$（卷三）。'], [0.66, '$A\\hat x=\\vec p$ 有解；误差 $\\vec e=\\vec b-\\vec p$ 恰好住在左零空间里。']] },
      ],
      camera(p) { p.camera(-10.2, 10.2, -5.0, 5.0); },
      draw(p, A) {
        const c = Theme.c, cam = camAt(p, A);
        const [s, a, b] = coords(A);
        const xr = LA.scale(v, s), xn = LA.add(LA.scale(n1, a), LA.scale(n2, b)), x = LA.add(xr, xn);
        const kAx = A.e('spaces', 0, 0.15), kN = A.e('spaces', 0.08, 0.38), kR = A.e('spaces', 0.42, 0.66), kAng = A.e('spaces', 0.7, 0.88);
        const kX = !A.reached('split') ? 0 : A.reached('onto') ? 1 - A.e('onto', 0, 0.14) : A.e('split', 0, 0.1);
        const kXr = A.reached('split') ? A.e('split', 0, 0.1) : 0;
        const kOut = A.reached('map') ? A.e('map', 0, 0.16) : 0;
        const kAct = A.reached('map') ? A.e('map', 0.22, 0.44) : 0;          // A 作用：零空间分量变淡、输出 b 出现
        const kCloud = A.reached('map') && !A.reached('onto') ? A.e('map', 0.46, 0.54) : 0;
        const vd = Z.viewDir(cam), front = LA.dot(v, vd) >= 0 ? 1 : -1;

        /* ---------- 左：输入 ℝ³ ---------- */
        Z.clipRect(p, LX - HW, LX + HW, -HH, HH, () => {
          p.group(kAx, () => LA.axes3(p, cam, { len: 2.1, alpha: 0.28, mono: true }));
          p.group(kR, () => LA.line3(p, cam, [[0, 0, 0], LA.scale(v, -front * 2.3)], { color: c.blue, width: 2.6, alpha: 0.4, glow: false }));
          p.group(kN, () => Z.disk3(p, cam, [0, 0, 0], n1, n2, 1.9, { fill: c.accent, color: c.accent, fillAlpha: 0.14, alpha: 0.6, grid: 3 }));
          p.group(kR, () => LA.line3(p, cam, [[0, 0, 0], LA.scale(v, front * 2.3)], { color: c.blue, width: 2.6 }));
          p.group(kAng, () => Z.rightAngle3(p, cam, v, n1, 0.3));
          p.group(kN, () => Z.labelAt3(p, cam, LA.add(LA.scale(n1, 1.35), LA.scale(n2, -1.35)), '零空间 N(A)', { color: c.accent, dx: 4, dy: 10 }));
          p.group(kR, () => Z.labelAt3(p, cam, LA.scale(v, 2.3), '行空间', { color: c.blue, dx: 6, dy: -8 }));
          // 一整片解：x_r + N(A)
          if (kCloud > 0.002 || (A.reached('map') && !A.reached('onto'))) {
            const kc = A.reached('map') ? A.e('map', 0.44, 0.52) * (1 - A.e('map', 0.9, 1)) : 0;
            p.group(kc, () => Z.disk3(p, cam, xr, n1, n2, 1.3, { fill: c.gold, color: c.gold, fillAlpha: 0.08, alpha: 0.6, dash: [4, 4] }));
          }
          // x 与两个分量
          p.group(kX, () => {
            LA.line3(p, cam, [xr, x], { color: c.ink2, width: 1.1, alpha: 0.6, dash: [4, 4], glow: false });
            LA.line3(p, cam, [xn, x], { color: c.ink2, width: 1.1, alpha: 0.6, dash: [4, 4], glow: false });
            p.group(1 - 0.65 * kAct, () => LA.arrow3(p, cam, [0, 0, 0], xn, { color: c.accent, width: 2.4, head: 9 }));
            LA.arrow3(p, cam, [0, 0, 0], x, { color: c.gold, width: 3, head: 10 });
            const q = cam.P(x[0], x[1], x[2]);
            p.tex('lx', '\\cx{\\vec x}', p.ix(q[0]), p.iy(q[1]), { dx: 10, dy: -10, size: 15 });
            const qn = cam.P(xn[0], xn[1], xn[2]);
            p.tex('lxn', '\\ct{\\vec x_n}', p.ix(qn[0]), p.iy(qn[1]), { dx: 10, dy: 10, size: 14 });
          });
          p.group(kXr, () => {
            LA.arrow3(p, cam, [0, 0, 0], xr, { color: c.blue, width: 2.8, head: 9 });
            const q = cam.P(xr[0], xr[1], xr[2]);
            p.tex('lxr', '\\ck{\\vec x_r}', p.ix(q[0]), p.iy(q[1]), { dx: -10, dy: -8, ax: 1, size: 14 });
          });
          // 最后一步：x̂（行空间里，被送到 p 的那个）
          if (A.reached('proj')) {
            const bb = bOff(A), pp = LA.scale(uD, LA.dot(bb, uD)), sh = LA.dot(pp, uD) / GAIN, xh = LA.scale(v, sh);
            p.group(A.e('proj', 0.42, 0.56), () => {
              LA.arrow3(p, cam, [0, 0, 0], xh, { color: c.gold, width: 2.4, head: 9, dash: [5, 4] });
              const q = cam.P(xh[0], xh[1], xh[2]);
              p.dot(p.ix(q[0]), p.iy(q[1]), { color: c.gold, r: 4.5 });
              p.tex('lxh', '\\cx{\\hat x}', p.ix(q[0]), p.iy(q[1]), { dx: 12, dy: 10, size: 15 });
            });
          }
        });
        p.group(kAx, () => {
          Z.frame(p, LX, HW, HH, '输入 ℝ³', c.gold);
          p.texPx('mA', 'A=' + LA.texMat(A1, {}), p.X(LX + HW) - 8, p.Y(HH) + 8, { ax: 1, ay: 0, size: 12.5, bg: true });
        });

        /* ---------- 右：输出 ℝ² ---------- */
        if (kOut > 0.002) {
          const yv = LA.mv(A1, x), bx = yv[0] * KO, by = yv[1] * KO;
          p.group(kOut, () => {
            Z.clipRect(p, RX - HW, RX + HW, -HH, HH, () => {
              p.seg(RX - HW, 0, RX + HW, 0, { color: c.axis, width: 1, alpha: 0.4, glow: false });
              p.seg(RX, -HH, RX, HH, { color: c.axis, width: 1, alpha: 0.4, glow: false });
              Z.line2(p, RX, 0, uD, 12, { color: c.violet, width: 2.6 });
              const pulse = A.reached('onto') && !A.reached('proj') ? 0.25 * A.e('onto', 0.5, 0.7) * (0.5 + 0.5 * Math.sin(A.T * 5)) : 0;
              Z.line2(p, RX, 0, wD, 12, { color: c.green, width: 2.2 + 2 * pulse, alpha: 0.85 });
              p.label('列空间 C(A)', RX - uD[0] * 4.2, -uD[1] * 4.2, { dx: 10, align: 'left', size: 12, color: c.violet, bg: true });
              p.label('左零空间 N(Aᵀ)', RX + wD[0] * 3.6, wD[1] * 3.6, { dy: 14, align: 'center', size: 12, color: c.green, bg: true });
              // A x = A x_r = b
              if (!A.reached('proj')) {
                p.group(kAct, () => {
                  p.vec(RX, 0, bx, by, { color: c.violet, width: 3 });
                  p.dot(RX + bx, by, { color: c.violet, r: 5 });
                  p.tex('lb', '\\cb{\\vec b}=A\\cx{\\vec x}', RX + bx, by, { dx: -10, dy: -6, ax: 1, ay: 1, size: 14 });
                  p.dot(RX, 0, { color: c.accent, r: 3.5, ring: 0 });
                  p.tex('l0', 'A\\ct{\\vec x_n}=\\vec 0', RX, 0, { dx: 10, dy: 12, ax: 0, ay: 0, size: 12.5, color: 'accent' });
                });
              } else {
                // 够不着的 b
                const bb = bOff(A), q = [RX + bb[0] * KO, bb[1] * KO], pp = LA.scale(uD, LA.dot(bb, uD)), e = LA.sub(bb, pp);
                const qp = [RX + pp[0] * KO, pp[1] * KO];
                const k1 = A.e('proj', 0, 0.12), k2 = A.e('proj', 0.14, 0.3), k3 = A.e('proj', 0.42, 0.56);
                p.group(1 - A.e('proj', 0, 0.1), () => p.vec(RX, 0, bx, by, { color: c.violet, width: 3 }));
                p.group(k1, () => {
                  p.vec(RX, 0, bb[0] * KO, bb[1] * KO, { color: c.violet, width: 2.4, alpha: 0.7, dash: [5, 4] });
                  p.dot(q[0], q[1], { color: c.violet, r: 5.5 });
                  p.tex('lb2', '\\cb{\\vec b}', q[0], q[1], { dx: 10, dy: -8, ax: 0, ay: 1, size: 15 });
                });
                p.group(k2, () => {
                  if (LA.norm(e) > 1e-6) p.arrow(qp[0], qp[1], q[0], q[1], { color: c.green, width: 2.4, head: 9 });
                  p.tex('le', '\\ci{\\vec e}', (qp[0] + q[0]) / 2, (qp[1] + q[1]) / 2, { dx: 10, ax: 0, size: 14 });
                });
                p.group(k3, () => {
                  p.vec(RX, 0, pp[0] * KO, pp[1] * KO, { color: c.violet, width: 3 });
                  p.dot(qp[0], qp[1], { color: c.violet, r: 4.5 });
                  p.tex('lp', '\\cb{\\vec p}', qp[0], qp[1], { dx: -10, dy: 4, ax: 1, ay: 0, size: 15 });
                });
              }
            });
            Z.frame(p, RX, HW, HH, '输出 ℝ²', c.violet);
            p.arrow(-0.18, 0, 0.18, 0, { color: c.ink2, width: 1.4, head: 7, glow: false });
            p.label('A', 0, 0, { dy: -13, align: 'center', size: 14, math: true, color: c.ink2 });
          });
          // 一整片解飞向同一个 b
          if (A.reached('map') && !A.reached('onto')) {
            const end = [RX + bx, by];
            let k = 0;
            for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
              const P = LA.add(xr, LA.add(LA.scale(n1, (i - 1.5) * 0.55), LA.scale(n2, (j - 1.5) * 0.55)));
              const st = W3(p, cam, P), t = A.e('map', 0.55 + 0.012 * k, 0.8 + 0.008 * k, U.sine);
              const al = A.e('map', 0.46, 0.54) * (1 - 0.85 * U.smooth((t - 0.9) / 0.1));
              const X = U.lerp(st[0], end[0], t), Y = U.lerp(st[1], end[1], t) + Math.sin(Math.PI * t) * 1.4;
              if (al > 0.01) p.dot(X, Y, { color: c.gold, r: 3.2, alpha: al, ring: 0 });
              k++;
            }
          }
          // 一对一：x_r 与 b 之间的虚线
          if (A.reached('onto') && !A.reached('proj')) {
            const q = W3(p, cam, xr);
            p.group(A.e('onto', 0.04, 0.16) * (1 - A.e('onto', 0.92, 1)), () => p.seg(q[0], q[1], RX + bx, by, { color: c.ink2, width: 1, alpha: 0.45, dash: [3, 5], glow: false }));
          }
        }

        /* ---------- 读数 ---------- */
        const hy = p.H - 40, gap = Math.min(190, (p.W - 30) / 3);
        if (A.reached('split') && !A.reached('map')) Film.hud(p, [['x', fv(x), 'gold'], ['x_r（行空间）', fv(xr), 'blue'], ['x_n（零空间）', fv(xn), 'accent']], { row: true, x: 16, y: hy, gap, size: 12.5, alpha: kXr });
        else if (A.reached('map') && !A.reached('proj')) Film.hud(p, [['x_r', fv(xr), 'blue'], ['A x = A x_r', fv(LA.mv(A1, x)), 'violet']], { row: true, x: 16, y: hy, gap, size: 12.5, alpha: kAct });
        else if (A.reached('proj')) {
          const bb = bOff(A), pp = LA.scale(uD, LA.dot(bb, uD));
          Film.hud(p, [['yᵀb = 2b₁ − b₂', f2(2 * bb[0] - bb[1]), 'green'], ['p（最近的输出）', fv(pp), 'violet'], ['|e|', f2(LA.norm(LA.sub(bb, pp))), 'green']], { row: true, x: 16, y: hy, gap, size: 12.5, alpha: A.e('proj', 0.14, 0.3) });
        }
      },
      handles: [
        { param: 'b', color: 'violet', r: 7,
          hidden: A => !(A.reached('proj') && A.p('proj') > 0.12),
          get: A => { const bb = bOff(A); return [RX + bb[0] * KO, bb[1] * KO]; },
          set: (x, y) => [U.clamp((x - RX) / KO, -10.5, 10.5), U.clamp(y / KO, -10.5, 10.5)] },
      ],
    },
  });
})();
