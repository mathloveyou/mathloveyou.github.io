/* =========================================================
   长镜头 · 附卷第三章 —— 被压成零的（插在 ranknull 之后，约 70 秒）
   一块"立方体"网格（三族线：沿 e₁、e₂ 与斜的方向 n）
   → A 沿 n 把网格压进地面（z = 0）：沿 n 的线全缩成点；核是一条线，像是平面（1 + 2 = 3）
   → 再把 e₂ 方向也压掉：像缩成一条线（x 轴），核长成平面 span(e₂, n)（2 + 1 = 3）
   → 最后一族也压掉：像只剩原点，核是整个空间（3 + 0）；再全部放开：A = I（0 + 3）
   → 换到 9 维：3×3 数阵经约束矩阵 A（7×9）送到 7 个读数，只铺满 6 维；被压成零的 3 维就是幻方
   矩阵始终是 A = B·diag(α, β, γ)·B⁻¹（B 的三列是 e₁、e₂、n），画面是时间的纯函数。
   色彩：输入的网格与数阵金；核（被压成零的方向、缩成的点）朱；像（地面、直线、读数）紫。
   ========================================================= */
(function () {
  'use strict';
  const NV = [0.42, 0.3, 1];
  const B = [[1, 0, NV[0]], [0, 1, NV[1]], [0, 0, NV[2]]];
  const Bi = LA.inv(B);
  const Mof = (a, b, g) => LA.mul(LA.mul(B, [[a, 0, 0], [0, b, 0], [0, 0, g]]), Bi);
  const S = 0.85, L3 = [-1, 0, 1];
  const P0 = (i, j, k) => LA.mv(B, [i * S, j * S, k * S]);
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const EPS = 0.004;
  const M3 = LA.MAGIC.basis3.map(M => M.flat());
  const RANK9 = LA.rref(LA.MAGIC.constraints(3)).rank;

  /** 时间 → (α, β, γ)：三族线各自的伸缩 */
  function abg(A) {
    let a = 1, b = 1, g = 1;
    if (A.reached('press')) g = 1 - A.e('press', 0.14, 0.62, U.sine);
    if (A.reached('grow')) b = 1 - A.e('grow', 0.16, 0.66, U.sine);
    if (A.reached('zero')) {
      a = 1 - A.e('zero', 0.04, 0.34, U.sine);
      const back = A.e('zero', 0.56, 0.86, U.sine);
      if (back > 0) { a = back; b = back; g = back; }
    }
    return [a, b, g];
  }
  const rankOf = v => v.filter(x => Math.abs(x) > EPS).length;

  /** 底部的维数条：3（或 9）格，紫 = 像，朱 = 核 */
  function dimBar(p, x, y, n, r, o = {}) {
    const c = Theme.c, w = o.w || 24, gap = 4;
    for (let k = 0; k < n; k++) {
      const col = k < r ? 'violet' : 'accent';
      p.px(g => {
        g.globalAlpha = p.ga;
        g.fillStyle = Theme.a(col, 0.55); g.fillRect(x + k * (w + gap), y, w, w);
        g.strokeStyle = Theme.a(col, 0.9); g.lineWidth = 1; g.strokeRect(x + k * (w + gap) + 0.5, y + 0.5, w - 1, w - 1);
      });
    }
    if (o.label) p.labelPx(o.label, x + n * (w + gap) + 8, y + w / 2, { size: 13, color: c.ink, mono: true });
  }

  Book.film('kernel', {
    after: 'ranknull', id: 'film', title: '长镜头：被压成零的',
    intro: [
      '这一幕是一段**长镜头**：同一个矩阵把空间越压越扁，看核与像怎样此消彼长。',
      '它会自己播放。点击画面暂停，拖动时间轴，或点下面任意一步跳过去。',
    ],
    outro: [
      '颜色从头到尾不变：{x|金}是输入的网格和数阵，{t|朱}是核——被压成零的方向，{b|紫}是像。左下角的方块条随时记账：紫的格数是秩，朱的格数是零化度，加起来总是列数。',
    ],
    film: {
      title: '被压成零的',
      aspect: 0.66,
      legend: [['gold', '输入'], ['accent', '核'], ['violet', '像']],
      plot: { equal: false, grid: false, axes: false },
      steps: [
        { id: 'lattice', dur: 10, title: '一块立方体网格', tex: '\\cx{\\vec x}\\in\\mathbb R^3',
          say: [[0, '三维空间里的一块网格：每个交点都是一个向量 $\\vec x$。'], [0.36, '朱色的那一族线，都指向同一个斜的方向 $\\vec n$。'], [0.7, '矩阵 $A$ 要把整块网格送进一个平面。']] },
        { id: 'press', dur: 14, title: '压进平面', tex: 'A\\ct{\\vec n}=\\vec 0:\\quad \\ct{1}+\\cb{2}=3',
          say: [[0, '变换开始：网格沿 $\\vec n$ 的方向压向紫色的地面。'], [0.34, '朱色的线越缩越短——沿 $\\vec n$ 的每一段，最后都缩成一个点。'], [0.7, '核是一条直线，像是一个平面：$1+2=3$。']] },
        { id: 'grow', dur: 15, title: '核长成平面', tex: '\\dim\\ct{\\ker A}=2,\\quad\\dim\\cb{\\operatorname{im}A}=1',
          say: [[0, '再压一个方向：第二族线也开始收缩。'], [0.36, '紫色的像被压得越来越窄，最后只剩一条直线。'], [0.72, '核从一条线长成了一张平面：$2+1=3$。']] },
        { id: 'zero', dur: 15, title: '压到一点，再放开', tex: '\\cb{\\operatorname{rank}A}+\\ct{\\dim\\ker A}=3',
          say: [[0, '最后一族线也缩掉：整块网格塌成原点。像只剩一点，核是整个空间：$0+3$。'], [0.5, '再全部放开：$A=I$，什么也没压掉，像是整个空间：$3+0$。'], [0.8, '不管怎样变，两个维数之和始终是 3——三维一个也不会凭空消失。']] },
        { id: 'magic', dur: 16, title: '九个格子的账', tex: '9=\\cb{6}+\\ct{3}',
          say: [[0, '换到 9 维：一个 3×3 数阵就是 9 个数。'], [0.22, '约束矩阵 $A$ 把它送到 7 个读数：其余每条线的和减去第一行的和。'], [0.46, '可 7 个读数只铺满 6 维：有一个读数总能由别的算出——三行之和 = 三列之和。'], [0.7, '剩下 $9-6=3$ 维被压成零：那就是所有的幻方。']] },
      ],
      camera(p) { p.camera(0, 1, 0, 1); },
      draw(p, A) {
        const c = Theme.c;
        const fade3 = A.reached('magic') ? 1 - A.e('magic', 0, 0.16) : 1;
        const intro = A.e('lattice', 0, 0.12);

        /* ---------- 前四步：三维 ---------- */
        if (fade3 > 0.002) p.group(fade3 * intro, () => {
          const [a, b, g] = abg(A), M = Mof(a, b, g), r = rankOf([a, b, g]);
          const yaw = -0.72 + 0.2 * Math.sin(A.T * 0.1), pitch = 0.44 + 0.05 * Math.sin(A.T * 0.07);
          const cam = LA.cam({ yaw, pitch, scale: Math.min(p.W, p.H) / 4.1, cx: p.W * 0.53, cy: p.H * 0.56 });
          const Q = v => LA.mv(M, v);
          // 像：地面 / 直线 / 原点
          const kIm2 = Math.max(U.smooth((1 - g - 0.55) / 0.45), A.reached('grow') ? 0 : 0.3 * A.e('lattice', 0.66, 0.86));
          if (kIm2 > 0.01 && b > EPS) {
            const R = 2.1, w = Math.max(0.05, b) * R;
            LA.poly3(p, cam, [[-R, -w, 0], [R, -w, 0], [R, w, 0], [-R, w, 0]], { fill: c.violet, fillAlpha: 0.16 * kIm2, color: Theme.a('violet', 0.5 * kIm2), width: 1 });
          }
          if (b <= EPS && a > EPS) LA.line3(p, cam, [[-2.4, 0, 0], [2.4, 0, 0]], { color: c.violet, width: 3.4, alpha: 0.75 });
          // 核：直线 → 平面 → 整个空间
          const n = LA.mv(B, [0, 0, 1]);
          if (g <= EPS && b > EPS) {
            const kk = A.reached('grow') ? 1 : A.e('press', 0.6, 0.72);
            LA.line3(p, cam, [LA.scale(n, -1.9), LA.scale(n, 1.9)], { color: c.accent, width: 2.6, alpha: kk });
            const e = cam.P(...LA.scale(n, 1.9));
            p.labelPx('核：一条直线', e[0] + 8, e[1], { size: 12, color: c.accent, bg: true, alpha: kk });
          }
          if (b <= EPS && a > EPS) {
            const R = 1.35, e2 = [0, 1, 0], n0 = [n[0], 0, n[2]], nn = LA.scale(n0, 1 / LA.norm(n0));
            LA.poly3(p, cam, [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => LA.add(LA.scale(e2, u * R), LA.scale(nn, v * R))), { fill: c.accent, fillAlpha: 0.13, color: Theme.a('accent', 0.55), width: 1 });
            const e = cam.P(...LA.scale(nn, R));
            p.labelPx('核：一张平面', e[0] + 6, e[1], { size: 12, color: c.accent, bg: true });
          }
          // 网格的三族线
          const fam = (f, i, j) => {
            const lo = f === 0 ? [-1, i, j] : f === 1 ? [i, -1, j] : [i, j, -1];
            const hi = f === 0 ? [1, i, j] : f === 1 ? [i, 1, j] : [i, j, 1];
            return [Q(P0(...lo)), Q(P0(...hi))];
          };
          const back = A.reached('zero') && A.p('zero') >= 0.56;
          for (let f = 0; f < 3; f++) {
            const isKer = !back && (f === 2 || (f === 1 && A.reached('grow')) || (f === 0 && A.reached('zero')));
            const len = f === 0 ? a : f === 1 ? b : g;
            for (const i of L3) for (const j of L3) {
              const [u, v] = fam(f, i, j);
              if (len > 0.02) LA.line3(p, cam, [u, v], { color: isKer ? c.accent : c.gold, width: isKer ? 1.6 : 1.2, alpha: isKer ? 0.75 : 0.5, glow: false });
              else LA.dot3(p, cam, u[0], u[1], u[2], { color: c.accent, r: 3.2, glow: false });
            }
          }
          for (const i of L3) for (const j of L3) for (const k of L3) { const q = Q(P0(i, j, k)); LA.dot3(p, cam, q[0], q[1], q[2], { color: c.gold, r: 2.4, alpha: 0.8, glow: false }); }
          if (a <= EPS) {
            LA.dot3(p, cam, 0, 0, 0, { color: c.violet, r: 7, halo: true });
            p.labelPx('像：只有原点　核：整个空间', p.W / 2, 22, { align: 'center', size: 13, color: c.accent, bg: true });
          }
          // 记账
          const cy = p.H - 40;
          p.labelPx('dim 像 + dim 核', 18, cy - 16, { size: 11, color: c.muted });
          dimBar(p, 18, cy, 3, r, { label: r + ' + ' + (3 - r) + ' = 3' });
          if (!A.reached('press')) p.labelPx('沿 n 的一族（朱）', p.W - 16, 22, { align: 'right', size: 12, color: c.accent, bg: true });
        });

        /* ---------- 第五步：9 维的账 ---------- */
        if (A.reached('magic')) p.group(A.e('magic', 0.1, 0.26), () => {
          const W0 = p.W, H0 = p.H;
          const cs = Math.min(40, H0 / 9, W0 / 16), gx = W0 * 0.06, gy = H0 * 0.2;
          // 数阵（洛书只是其中一个；九个格子都是未知数）
          p.px(g => {
            g.globalAlpha = p.ga;
            g.strokeStyle = Theme.a(c.ink, 0.4); g.lineWidth = 1;
            for (let i = 0; i <= 3; i++) { g.beginPath(); g.moveTo(gx, gy + i * cs); g.lineTo(gx + 3 * cs, gy + i * cs); g.stroke(); g.beginPath(); g.moveTo(gx + i * cs, gy); g.lineTo(gx + i * cs, gy + 3 * cs); g.stroke(); }
          });
          for (let k = 0; k < 9; k++) p.labelPx('x' + SUB[k + 1], gx + (k % 3 + 0.5) * cs, gy + (Math.floor(k / 3) + 0.5) * cs, { align: 'center', size: Math.round(cs * 0.36), math: true, color: c.gold });
          p.labelPx('9 个未知数', gx + 1.5 * cs, gy - 14, { align: 'center', size: 12, color: c.muted });
          // 箭头与 7 个读数
          const ax0 = gx + 3 * cs + 14, rx = W0 * 0.42, rh = Math.min(22, H0 * 0.07), ry = gy + 1.5 * cs - 3.5 * rh;
          p.arrow(p.ix(ax0), p.iy(gy + 1.5 * cs), p.ix(rx - 12), p.iy(gy + 1.5 * cs), { color: c.ink2, width: 1.3, head: 7, glow: false });
          p.labelPx('A（7 × 9）', (ax0 + rx) / 2, gy + 1.5 * cs - 14, { align: 'center', size: 12, color: c.ink2 });
          const names = ['行₂', '行₃', '列₁', '列₂', '列₃', '↘', '↙'];
          const kRed = A.e('magic', 0.46, 0.6);
          const bwR = Math.min(120, W0 * 0.17);
          names.forEach((nm, i) => {
            const y = ry + i * rh, red = i < 5 && kRed > 0;
            p.px(g => {
              g.globalAlpha = p.ga;
              g.fillStyle = Theme.a(red ? 'accent' : 'violet', red ? 0.12 + 0.2 * kRed : 0.28);
              g.fillRect(rx, y + 2, bwR, rh - 4);
            });
            p.labelPx('①②③④⑤⑥⑦'[i] + ' ' + nm + ' − 行₁', rx + 8, y + rh / 2, { size: 11.5, color: red ? c.accent : c.ink });
          });
          if (kRed > 0) {
            p.px(g => { g.globalAlpha = p.ga * kRed; g.strokeStyle = c.accent; g.lineWidth = 1.4; const x = rx + bwR + 8; g.beginPath(); g.moveTo(x - 4, ry + 3); g.lineTo(x, ry + 3); g.lineTo(x, ry + 5 * rh - 3); g.lineTo(x - 4, ry + 5 * rh - 3); g.stroke(); });
            p.labelPx('③ + ④ + ⑤ − ① − ② = 0', rx, ry + 7 * rh + 12, { size: 11.5, color: c.accent, alpha: kRed });
            p.labelPx('五个读数只铺出 4 维', rx, ry + 7 * rh + 30, { size: 11.5, color: c.accent, alpha: kRed });
          }
          // 核：三个幻方
          const kK = A.e('magic', 0.68, 0.84);
          if (kK > 0) {
            const ms = Math.min(22, H0 * 0.06), kx = W0 * 0.7, ky = gy - 6;
            p.labelPx('被压成零的 3 维：幻方', kx, ky - 10, { size: 12.5, color: c.accent, alpha: kK });
            M3.forEach((M, q) => {
              const ox = kx, oy = ky + q * (3 * ms + 12);
              p.px(g => {
                g.globalAlpha = p.ga * kK;
                g.strokeStyle = Theme.a('accent', 0.8); g.lineWidth = 1;
                for (let i = 0; i <= 3; i++) { g.beginPath(); g.moveTo(ox, oy + i * ms); g.lineTo(ox + 3 * ms, oy + i * ms); g.stroke(); g.beginPath(); g.moveTo(ox + i * ms, oy); g.lineTo(ox + i * ms, oy + 3 * ms); g.stroke(); }
              });
              M.forEach((v, k) => p.labelPx(LA.fmt(v, 0), ox + (k % 3 + 0.5) * ms, oy + (Math.floor(k / 3) + 0.5) * ms, { align: 'center', size: Math.round(ms * 0.5), mono: true, color: c.ink, alpha: kK }));
              p.texPx('mb' + q, ['\\text{全 1}', 'M_a', 'M_b'][q], ox + 3 * ms + 8, oy + 1.5 * ms, { ax: 0, ay: 0.5, size: 13, color: 'accent', alpha: kK });
            });
            const ly = ky + 3 * (3 * ms + 12) + 6;
            if (ly + 18 < H0 - 50) p.texPx('lo', '\\cx{\\text{洛书}=5\\cdot(\\text{全 1})+3M_a+M_b}', kx - 8, ly, { ax: 0, ay: 0, size: 12.5, alpha: A.e('magic', 0.82, 0.94) });
          }
          // 9 格的记账
          const kB = A.e('magic', 0.3, 0.44), by = H0 - 44;
          if (kB > 0) p.group(kB, () => {
            p.labelPx('dim 像 + dim 核', 18, by - 16, { size: 11, color: c.muted });
            dimBar(p, 18, by, 9, RANK9, { w: Math.min(24, (W0 - 140) / 11), label: RANK9 + ' + ' + (9 - RANK9) + ' = 9' });
          });
        });
      },
    },
  });
})();
