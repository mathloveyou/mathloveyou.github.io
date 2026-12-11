/* =========================================================
   长镜头 · 卷三第八章 —— 基因画出地图（插在 align 之后，约 70 秒）
   LA.EUROPE()（示意数据）的每个人是 600 维空间里的一个点：
   → 随手挑两个方向投影：一团乱（两个随机方向在一个四维的随机子空间里慢慢转）
   → 两个方向逐渐转向协方差矩阵的前两个特征向量（每一刻都用施密特正交化掰正），散点展开，方差比例上升
   → PC1–PC2 散点：同国聚在一起
   → 按普氏分析的结果翻面、旋转、缩放，海岸线浮现
   → 国家标签落到地图上，朱色误差线，R² 与中位误差
   画面是时间的纯函数；数字全部由 LA.pca 与 LA.procrustes 实时算出（数据与画图小工具来自 c8-pca.js 的 window.Z3Pca）。
   字幕与公式里的数字要用到计算结果：写成 getter，长镜头建起来（这一幕渲染）时才求值，不拖慢页面载入。
   ========================================================= */
(function () {
  'use strict';
  const Z3 = window.Z3Pca;
  if (!Z3 || !window.LA || !LA.EUROPE) return;
  const D2R = Math.PI / 180;
  const pct = Z3.pct, fx = Z3.fx;
  const degN = a => ((a + 180) % 360 + 360) % 360 - 180;

  /* ---------- 只算一次：四个随机方向 + 两个主成分方向，它们的内积表，以及每个人在这六个方向上的投影 ---------- */
  let FD = null;
  function fd() {
    if (FD) return FD;
    const D = Z3.eu(), n = D.n, m = D.m, Z = D.Z;
    const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
    const R = LA.rng(16);
    const rs = [];
    for (let k = 0; k < 4; k++) {
      const v = Float64Array.from({ length: m }, () => LA.gauss(R));
      rs.forEach(q => { const c = dot(v, q); for (let l = 0; l < m; l++) v[l] -= c * q[l]; });
      const L = Math.sqrt(dot(v, v)); for (let l = 0; l < m; l++) v[l] /= L;
      rs.push(v);
    }
    const B = rs.concat([D.W[0], D.W[1]]);                    // 六个基向量（前四个单位正交，后两个是 PC1、PC2 的方向）
    const G = B.map(a => B.map(b => dot(a, b)));               // 内积表
    const ZB = Z.map(r => B.map(b => dot(r, b)));              // 每个人在六个方向上的投影
    const mp = [0, 1].map(j => D.P.scores.reduce((s, q) => s + q[j], 0) / n);
    const k = D.pr.scale, th = D.pr.deg * D2R, refl = D.pr.refl;
    const L1 = Z3.spread(D.P.scores) * k;
    // 随机方向上的方差比例（片头）
    const varFrac = co => { let v1 = 0, v2 = 0; ZB.forEach(z => { const a = dot(z, co[0]), b = dot(z, co[1]); v1 += a * a; v2 += b * b; }); return (v1 + v2) / n / D.P.total; };
    const f0 = varFrac([[1, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0]]);
    FD = { D, n, ZB, G, mp, k, th, refl, L1, f0, varFrac, dot };
    return FD;
  }
  const PHI_END = 1.25;                     // 片头里随机方向转过的角度（弧度）
  /** 某一时刻的两个观察方向：在六个基向量上的系数 */
  function frameAt(A, F) {
    const phi = A.reached('turn') ? PHI_END : PHI_END * A.e('blob', 0.12, 1, U.sine);
    const c = Math.cos(phi), s = Math.sin(phi);
    const r1 = [c, 0, s, 0, 0, 0], r2 = [0, c, 0, s, 0, 0];
    if (!A.reached('turn')) return { f: [r1, r2], u: 0 };
    const u = A.reached('spread') ? 1 : A.e('turn', 0.06, 0.86);
    const a1 = r1.map((x, i) => (1 - u) * x + (i === 4 ? u : 0)), a2 = r2.map((x, i) => (1 - u) * x + (i === 5 ? u : 0));
    const ip = (a, b) => { let t = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) t += a[i] * F.G[i][j] * b[j]; return t; };
    const n1 = Math.sqrt(ip(a1, a1)), f1 = a1.map(x => x / n1);
    const c12 = ip(a2, f1), b2 = a2.map((x, i) => x - c12 * f1[i]), n2 = Math.sqrt(ip(b2, b2)), f2 = b2.map(x => x / n2);
    return { f: [f1, f2], u, ip };
  }
  /** 主成分得分 → 画面上的千米坐标：先只缩放、平移，再按普氏结果翻面、旋转 */
  function dispAt(A, F) {
    const D = F.D, mq = D.mq;
    let fy = 1, ang = 0;
    if (A.reached('rotate')) {
      const flip = F.refl ? A.e('rotate', 0.04, 0.34) : 0;
      fy = Math.cos(Math.PI * flip);
      ang = F.th * A.e('rotate', F.refl ? 0.38 : 0.06, 0.82);
    }
    const c = Math.cos(ang), s = Math.sin(ang), k = F.k;
    return { fn: q => { const x = q[0] - F.mp[0], y = fy * (q[1] - F.mp[1]); return [k * (c * x - s * y) + mq[0], k * (s * x + c * y) + mq[1]]; }, M: [[c, -s * fy], [s, c * fy]], ang, fy };
  }
  const view = (cx, cy, h) => ({ xmin: cx - h, xmax: cx + h, ymin: cy - h, ymax: cy + h });

  const S = {
    blob: { id: 'blob', dur: 12, title: '随手挑两个方向', tex: '\\cb{s_i}=\\cx{\\vec z_i}\\cdot\\vec r' },
    turn: { id: 'turn', dur: 16, title: '转向最伸展的方向', tex: '\\vec f(u)\\ \\propto\\ (1-u)\\,\\vec r+u\\,\\ck{\\vec v_1}' },
    spread: { id: 'spread', dur: 12, title: '散点自己排好了', tex: '(\\ck{\\mathrm{PC}_1},\\ \\ci{\\mathrm{PC}_2})=(\\cx{\\vec z_i}\\cdot\\ck{\\vec v_1},\\ \\cx{\\vec z_i}\\cdot\\ci{\\vec v_2})' },
    rotate: { id: 'rotate', dur: 16, title: '翻面、旋转：普氏对齐' },
    land: { id: 'land', dur: 14, title: '基因画出地图' },
  };
  Object.defineProperty(S.blob, 'say', { enumerable: true, get: () => { const F = fd(); return [
    '每个点是一个人：' + F.D.m + ' 个位点，' + F.D.m + ' 维空间里的一个点。',
    '随手挑两个方向投影下去：一团乱。换几个方向，还是一团乱——沿这两个随机方向的方差，只占总方差的 ' + pct(F.f0, 2) + '。',
    '颜色只是国家标签，电脑看不见它。'] } });
  Object.defineProperty(S.turn, 'say', { enumerable: true, get: () => { const F = fd(); return [
    '让两个方向慢慢转向协方差矩阵的前两个特征向量 $\\ck{\\vec v_1}$、$\\ci{\\vec v_2}$——每一刻都重新掰成互相垂直的单位向量（施密特正交化）。',
    '方差越来越大，散点一下子展开。',
    '转到头时，两个方向一共解释了 ' + pct(F.D.P.explained[0] + F.D.P.explained[1]) + ' 的方差，是随机方向的约 ' + Math.round((F.D.P.explained[0] + F.D.P.explained[1]) / F.f0) + ' 倍。'] } });
  Object.defineProperty(S.spread, 'say', { enumerable: true, get: () => [
    '这就是 PC1–PC2 散点：同一个国家的人聚在一起，邻国挨着邻国。',
    '电脑从没被告知谁来自哪里——它只是找到了数据最伸展的两个方向。',
    '可是北在哪里？主成分的正负号可以随便翻，整张图也可以整体转动。'] });
  Object.defineProperty(S.rotate, 'say', { enumerable: true, get: () => { const F = fd(); return [
    '普氏分析给出最优的翻面、转角和缩放：每个人到真实位置的距离平方和最小。',
    '这一次' + (F.refl ? '要先翻个面，再' : '要') + '转 ' + fx(degN(F.D.pr.deg), 1) + '°；每单位得分约合 ' + F.k.toFixed(0) + ' 千米。',
    '海岸线浮现出来。'] } });
  Object.defineProperty(S.rotate, 'tex', { enumerable: true, get: () => { const F = fd(); return '\\cx{\\vec p}\\ \\mapsto\\ s\\,R(' + fx(degN(F.D.pr.deg), 1).replace('−', '-') + '^\\circ)' + (F.refl ? '\\begin{bmatrix}1&0\\\\0&-1\\end{bmatrix}' : '') + '\\cx{\\vec p}+\\vec t'; } });
  Object.defineProperty(S.land, 'say', { enumerable: true, get: () => { const F = fd(); return [
    '国家标签落到了地图上：伊比利亚在西南，意大利的点沿着靴子排开，芬兰在东北。',
    '朱色细线是每个人的误差：一半的人在 ' + Math.round(F.D.med) + ' 千米以内，90% 在 ' + Math.round(F.D.p90) + ' 千米以内（示意数据）。',
    '真实的论文：1387 人、约 19.7 万个位点，旋转约 16°，一半的人定位在 310 千米以内。'] } });
  Object.defineProperty(S.land, 'tex', { enumerable: true, get: () => 'R^2=' + fd().D.pr.R2.toFixed(3) });

  Book.film('pca', {
    after: 'align', id: 'film', title: '长镜头：基因画出地图',
    intro: [
      '这段**长镜头**把前面几幕串成一气：从 600 维里随手挑两个方向看，散点是一团乱；两个方向一点点转向最伸展的主成分，散点展开；再按普氏分析的结果翻面、旋转，国家标签落到地图上。',
    ],
    outro: [
      '画面里是示意数据 LA.EUROPE()，数字都由 LA.pca 与 LA.procrustes 实时算出；颜色只是国家标签，计算时没有用到。接下来一道趣题，再看三个领域里的同一件事。',
    ],
    film: {
      title: '基因画出地图',
      aspect: 0.74,
      legend: [['gold', '每个人（颜色 = 国家）'], ['blue', 'PC1'], ['green', 'PC2'], ['accent', '误差']],
      plot: { grid: false, axes: false, equal: true },
      steps: [S.blob, S.turn, S.spread, S.rotate, S.land],
      draw(p, A) {
        const c = Theme.c, F = fd(), D = F.D, mq = D.mq;
        /* ---------- 镜头 ---------- */
        const V0 = view(mq[0], mq[1], 560), V1 = view(mq[0], mq[1], F.L1), V2 = Z3.MAPV;
        let v;
        if (!A.reached('turn')) v = V0;
        else if (!A.reached('rotate')) v = Film.lerpView(V0, V1, A.e('turn', 0.1, 0.8, U.sine));
        else v = Film.lerpView(V1, V2, A.e('rotate', 0.1, 0.9, U.sine));
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);

        /* ---------- 观察方向与投影 ---------- */
        const fr = frameAt(A, F), T = dispAt(A, F);
        const sc = F.ZB.map(z => [F.dot(z, fr.f[0]), F.dot(z, fr.f[1])]);
        const pts = sc.map(T.fn);
        let var1 = 0, var2 = 0; sc.forEach(q => { var1 += q[0] * q[0]; var2 += q[1] * q[1]; });
        const frac = (var1 + var2) / F.n / D.P.total;

        /* ---------- 海岸线（对齐时浮现） ---------- */
        const coastA = A.reached('rotate') ? A.e('rotate', 0.4, 0.95) : 0;
        if (coastA > 0) p.group(coastA, () => Z3.drawCoast(p, { alpha: 0.55 }));

        /* ---------- 两条坐标轴：当前的两个观察方向 ---------- */
        const axA = (A.reached('turn') ? 0.25 + 0.5 * fr.u : 0.2) * (A.reached('land') ? 1 - A.e('land', 0, 0.3) : 1);
        if (axA > 0.01) {
          const o = T.fn(F.mp), Lx = 40;
          const d1 = T.M.map(r => r[0]), d2 = T.M.map(r => r[1]);
          p.seg(o[0] - Lx * F.k * d1[0], o[1] - Lx * F.k * d1[1], o[0] + Lx * F.k * d1[0], o[1] + Lx * F.k * d1[1], { color: c.blue, width: 1.3, alpha: axA, glow: false });
          p.seg(o[0] - Lx * F.k * d2[0], o[1] - Lx * F.k * d2[1], o[0] + Lx * F.k * d2[0], o[1] + Lx * F.k * d2[1], { color: c.green, width: 1.3, alpha: axA, glow: false });
        }

        /* ---------- 误差线、散点、国家标签 ---------- */
        if (A.reached('land')) Z3.errLines(p, pts, D.geo, { alpha: 0.24 * A.e('land', 0.12, 0.4) });
        Z3.dots(p, pts, { r: A.reached('rotate') ? 2.4 : 2.7, alpha: 0.92, col: D.colOf });
        const labA = A.reached('spread') ? A.e('spread', 0.2, 0.45) : 0;
        if (labA > 0) Z3.countryLabels(p, D, pts, { alpha: labA, size: 11 });

        /* ---------- 读数 ---------- */
        if (!A.reached('spread')) {
          const rows = [['沿这两个方向的方差 / 总方差', pct(frac, 2), 'gold']];
          if (A.reached('turn') && fr.ip) {
            const e5 = [0, 0, 0, 0, 1, 0], cosv = Math.abs(fr.ip(fr.f[0], e5));
            rows.push(['第一个方向与 PC1 的夹角', (Math.acos(U.clamp(cosv, 0, 1)) / D2R).toFixed(1) + '°', 'blue']);
          } else rows.push(['看的方向', '随机', 'ink2']);
          Film.hud(p, rows, { alpha: A.e('blob', 0.05, 0.15), size: 14 });
          p.labelPx('颜色只是国家标签，计算时没有用到', 16, p.H - 16, { size: 11.5, color: c.muted, alpha: A.e('blob', 0.3, 0.45) * (A.reached('turn') ? 1 - A.e('turn', 0.6, 0.8) : 1) });
        } else if (!A.reached('rotate')) {
          Film.hud(p, [['PC1 解释', pct(D.P.explained[0]), 'blue'], ['PC2 解释', pct(D.P.explained[1]), 'green']], { alpha: A.e('spread', 0, 0.12), size: 14 });
        } else if (!A.reached('land')) {
          Film.hud(p, [['翻面', F.refl ? (T.fy <= -0.999 ? '已翻面' : T.fy < 0.999 ? '翻转中' : '待翻面') : '不需要', 'ink2'], ['转角', fx(T.ang / D2R, 1) + '°', 'blue']], { alpha: A.e('rotate', 0, 0.1), size: 14 });
        } else {
          Film.hud(p, [['R²', D.pr.R2.toFixed(3), 'violet'], ['一半的人在', Math.round(D.med) + ' km 以内', 'accent'], ['90% 的人在', Math.round(D.p90) + ' km 以内', 'accent']], { alpha: A.e('land', 0.3, 0.45), size: 14 });
          p.texPx('end', '\\text{基因画出地图：}\\ R^2=' + D.pr.R2.toFixed(3), p.W / 2, p.H - 22, { size: 15, bg: true, alpha: A.e('land', 0.6, 0.75) });
        }
      },
    },
  });
})();
