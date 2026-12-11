/* =========================================================
   长镜头 · 卷三第二章 —— 压下去（约 68 秒，插在 toplane 之后）
   一团金色的点从空中落下，铺成一个斜着的薄片；先放一张水平的平面
   → 每个点沿垂线落到平面上：紫色的投影、朱色的误差线，全都垂直于平面
   → 盯住一个点：落到平面上别处 q，斜线总比垂线长（勾股定理）
   → 平面绕一条固定的轴转动，误差平方和 Σ|e|² 随之起伏（右下角的曲线）
   → 停在最小处：最贴近这团点的平面；留下的 + 丢掉的 = 总量不变
   暂停后（第 4 步起）可以拖动右下角曲线上的点，自己转动平面。
   平面片、直角记号来自第二章 c2-proj.js 里的 window.Proj2。
   ========================================================= */
(function () {
  'use strict';
  const P2 = window.Proj2;
  if (!P2) { console.warn('f2-proj: 缺少 Proj2（c2-proj.js 要先加载）'); return; }
  const { sheet, corner3, rotAxis, unit } = P2;

  /* ---------- 数据：一团斜着的薄片（固定种子，每次一样） ---------- */
  const R = LA.rng(1795), N = 36;
  const ROT = rotAxis(unit([1, 0.4, 0]), 38 * Math.PI / 180);
  const PTS = Array.from({ length: N }, () => LA.mv(ROT, [LA.gauss(R) * 1.25, LA.gauss(R) * 0.8, LA.gauss(R) * 0.2]));
  const ctr = [0, 1, 2].map(k => PTS.reduce((s, q) => s + q[k], 0) / N);
  PTS.forEach(q => { for (let k = 0; k < 3; k++) q[k] -= ctr[k]; });
  const S = [0, 1, 2].map(i => [0, 1, 2].map(j => PTS.reduce((s, q) => s + q[i] * q[j], 0)));
  const EIG = LA.eigSym(S);
  let NSTAR = [EIG.vectors[0][2], EIG.vectors[1][2], EIG.vectors[2][2]];
  if (NSTAR[2] < 0) NSTAR = NSTAR.map(v => -v);
  const N0 = [0, 0, 1];
  const OM = Math.acos(U.clamp(LA.dot(N0, NSTAR), -1, 1));          // 从水平转到最贴近要转的角
  const KAX = unit(LA.cross(N0, NSTAR));                            // 转轴（始终在平面里）
  const TOT = PTS.reduce((s, q) => s + LA.dot(q, q), 0);
  /** 转了 s（0 → 水平，1 → 最贴近）时的单位法向量 */
  const normalAt = s => LA.mv(rotAxis(KAX, s * OM), N0);
  const Esum = s => { const n = normalAt(s); return PTS.reduce((t, q) => t + LA.dot(q, n) ** 2, 0); };
  /** 每个点的出场时刻、落下时刻（步内比例） */
  const DEL = PTS.map(() => 0.02 + R() * 0.46), DRP = PTS.map(() => 0.04 + R() * 0.4);
  // 盯住的那个点：在水平平面上方、误差较大、又不太远的一个
  const HI = PTS.map((q, i) => [q[2] - 0.25 * Math.hypot(q[0], q[1]), i]).sort((a, b) => b[0] - a[0])[0][1];
  // 右下角曲线：s ∈ [S0, S1]
  const S0 = -0.45, S1 = 1.9, GS = Array.from({ length: 121 }, (_, k) => S0 + (S1 - S0) * k / 120), GE = GS.map(Esum);
  const E0 = Math.min(...GE), E1 = Math.max(...GE);
  const GEO = { W: 0, H: 0, x0: 0, y0: 0, w: 0, h: 0 };
  const fx = (v, d) => U.fmt(v, d, { fixed: true });

  /** 时间轴上平面转了多少 */
  function sAt(A) {
    if (!A.reached('turn')) return 0;
    if (A.past('turn')) return 1;
    const t = A.p('turn');
    return 1 - Math.cos(3 * Math.PI * t) * Math.exp(-2 * t) * (1 - U.smooth((t - 0.6) / 0.4));
  }
  const gPt = s => [GEO.x0 + (s - S0) / (S1 - S0) * GEO.w, GEO.y0 + GEO.h - (Esum(s) - E0) / (E1 - E0) * GEO.h];

  Book.film('proj', {
    after: 'toplane', id: 'film', title: '长镜头：压下去',
    intro: [
      '这一段**长镜头**把前两幕放大到一整团点：每个点都垂直地落到平面上；再转动平面，找出最贴近这团点的那一个。',
      '它会自己播放。点击画面暂停、拖动时间轴，或者点下面的任意一步跳过去。第 4 步起，暂停后可以拖动右下角曲线上的点，自己转动平面。',
    ],
    outro: [
      '颜色从头到尾不变：{x|金色}是数据点，{b|紫色}是投影，{t|朱色}是误差，{k|蓝色}是平面。',
      '**变化中的不变**：平面怎么转，误差都垂直于它；留下的与丢掉的（平方）加起来，总量不变。',
    ],
    film: {
      title: '压下去',
      aspect: 0.7,
      legend: [['gold', '数据点'], ['violet', '投影'], ['accent', '误差'], ['blue', '平面']],
      plot: { xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false },
      steps: [
        { id: 'rain', dur: 12, title: '一团点从空中落下', tex: '\\cx{\\vec b_1},\\ \\cx{\\vec b_2},\\ \\dots,\\ \\cx{\\vec b_{36}}\\in\\mathbb R^3',
          say: [[0, '空中落下一团金色的点：每个点是一份数据，一个三维向量。'], [0.5, '它们大致铺成一个斜着的薄片。先放一张水平的平面。'], [0.8, '要把这团点"压"到平面上。']] },
        { id: 'drop', dur: 13, title: '沿垂线落到平面上', tex: '\\cb{\\vec p_i}=P\\cx{\\vec b_i},\\qquad \\ct{\\vec e_i}=\\cx{\\vec b_i}-\\cb{\\vec p_i}\\perp\\ck{\\text{平面}}',
          say: [[0, '每个点沿着垂直于平面的方向落下，落点就是它的投影（紫）。'], [0.42, '留下的朱色线段是误差：被压掉的部分。'], [0.72, '所有误差线互相平行，都和平面成直角。']] },
        { id: 'perp', dur: 13, title: '斜着落，总要更远', tex: '|\\cx{\\vec b}-\\vec q|^2=|\\ct{\\vec e}|^2+|\\cb{\\vec p}-\\vec q|^2',
          say: [[0, '盯住一个点。如果它落到平面上别的地方 q 呢？'], [0.3, '斜线 |b − q| 是直角三角形的斜边，总比垂直的误差长。'], [0.72, '垂足是平面上离它最近的点——每个点都一样。']] },
        { id: 'turn', dur: 18, title: '转动平面', tex: '\\textstyle\\sum_i|\\ct{\\vec e_i}|^2=\\sum_i(\\ck{\\vec n}\\cdot\\cx{\\vec b_i})^2',
          say: [[0, '现在转动平面。每转一点，每个点都重新垂直地落下。'], [0.33, '误差的平方和随之起伏：看右下角的曲线。'], [0.68, '平面越贴着点云，误差越短。']] },
        { id: 'best', dur: 12, title: '停在最贴近的地方', tex: '\\textstyle\\sum_i|\\cb{\\vec p_i}|^2+\\sum_i|\\ct{\\vec e_i}|^2=\\sum_i|\\cx{\\vec b_i}|^2',
          say: [[0, '平面停在误差平方和最小的位置：这是最贴近这团点的平面。'], [0.4, '这时留下的也最多——留下的加丢掉的，总量不变（勾股定理）。'], [0.72, '终章要在 600 维里找同样的平面：把每个人压到二维，画出地图。']] },
      ],
      draw(p, A) {
        const c = Theme.c, T = A.T;
        const s = A.param('s', sAt(A)), n = normalAt(s), u = KAX, v = LA.cross(n, KAX);
        const view = { yaw: 2.35 - 0.005 * T, pitch: 0.4 + 0.05 * Math.sin(T / 11) };     // 斜对着转轴看：平面的倾斜看得清     // 斜对着转轴看：平面的倾斜看得清
        const cam = LA.camFit(p, view, { fit: 2.9, center: [0, 0, 0.35], dy: p.W < 520 ? 6 : 14 });

        /* 平面 */
        const pa = A.reached('drop') ? 1 : A.e('rain', 0.5, 0.75);
        sheet(p, cam, [0, 0, 0], u, v, [-2.8, 2.8, -2.3, 2.3], c.blue, { alpha: pa, fillAlpha: 0.14, lines: 6 });

        /* 每个点：位置、投影、误差（按深度从远到近画） */
        const focus = A.on('perp') ? U.smooth(A.p('perp', 0, 0.12)) * (1 - U.smooth(A.p('perp', 0.88, 1))) : 0;
        const items = PTS.map((q, i) => {
          let b = q, al = 1;
          if (!A.past('rain')) {
            const k = A.p('rain', DEL[i], DEL[i] + 0.3);
            if (k <= 0) return null;
            b = [q[0], q[1], q[2] + 5.5 * (1 - k * k)];
            al = U.smooth(k * 4);
          }
          const pr = LA.sub(q, LA.scale(n, LA.dot(q, n)));
          let f = 0;
          if (A.past('drop')) f = 1;
          else if (A.reached('drop')) f = A.e('drop', DRP[i], DRP[i] + 0.32);
          const sh = LA.add(q, LA.scale(LA.sub(pr, q), f));
          return { i, b, al: al * (i === HI ? 1 : 1 - 0.65 * focus), pr, sh, f, d: cam.P(...q)[2] };
        }).filter(Boolean).sort((x, y) => x.d - y.d);
        items.forEach(it => {
          if (it.f > 0) {
            LA.line3(p, cam, [it.b, it.sh], { color: c.accent, width: 1.5, alpha: 0.85 * it.al, glow: false });
            LA.dot3(p, cam, it.sh[0], it.sh[1], it.sh[2], { color: c.violet, r: 3, ring: 0, glow: false, alpha: it.al });
          }
          LA.dot3(p, cam, it.b[0], it.b[1], it.b[2], { color: c.gold, r: it.i === HI && focus > 0 ? 5 : 3.6, ring: 0, alpha: it.al });
        });

        /* 第 2 步：一个直角记号 */
        const hb = PTS[HI], hp = LA.sub(hb, LA.scale(n, LA.dot(hb, n))), he = LA.sub(hb, hp), hl = Math.hypot(...he);
        const ra = A.past('drop') ? 1 : A.reached('drop') ? A.e('drop', 0.75, 0.9) : 0;
        if (ra > 0 && hl > 0.12) corner3(p, cam, hp, unit(he), u, 0.2, { alpha: 0.85 * ra });

        /* 第 3 步：盯住一个点，试一个斜着的落点 q */
        if (focus > 0) {
          const t = A.p('perp'), rr = 1.5 * Math.sin(Math.PI * A.p('perp', 0.14, 0.9)), w = 2 * Math.PI * 1.4 * t;
          const qq = LA.add(hp, LA.add(LA.scale(u, rr * Math.cos(w)), LA.scale(v, rr * Math.sin(w))));
          p.group(focus, () => {
            LA.line3(p, cam, [hb, qq], { color: c.ink, width: 1.6, dash: [6, 4], glow: false });
            LA.line3(p, cam, [hp, qq], { color: c.violet, width: 1.4, alpha: 0.8, glow: false });
            LA.dot3(p, cam, qq[0], qq[1], qq[2], { color: c.ink, r: 4.5, ring: 0 });
            const sq = cam.P(...qq), sb = cam.P(...hb);
            p.labelPx('q', sq[0] + 8, sq[1] + 10, { size: 14, color: c.ink, math: true, bg: true });
            p.labelPx('b', sb[0] + 8, sb[1] - 10, { size: 14, color: c.gold, math: true, bg: true });
          });
          Film.hud(p, [['|e|（垂直落下）', fx(hl, 3), 'accent'], ['|b − q|（斜着落）', fx(Math.hypot(...LA.sub(hb, qq)), 3), 'ink']], { alpha: focus });
        }

        /* 读数 */
        const E = Esum(s);
        if (A.reached('turn')) {
          const rows = A.on('best') || A.past('best')
            ? [['留下 Σ|p|²', fx(TOT - E, 2), 'violet'], ['丢掉 Σ|e|²', fx(E, 2), 'accent'], ['合计 Σ|b|²', fx(TOT, 2), 'gold']]
            : [['误差平方和 Σ|e|²', fx(E, 2), 'accent'], ['平面转过', fx(s * OM * 180 / Math.PI, 1) + '°', 'blue']];
          Film.hud(p, rows, { alpha: A.e('turn', 0, 0.06) });
        } else if (A.reached('drop') && !A.on('perp')) {
          Film.hud(p, [['误差平方和 Σ|e|²', fx(Esum(0), 2), 'accent']], { alpha: A.e('drop', 0.5, 0.65) });
        }

        /* 右下角：Σ|e|² 随转角变化的曲线（第 4 步起） */
        const ga = A.reached('turn') ? A.e('turn', 0, 0.08) : 0;
        GEO.W = p.W; GEO.H = p.H;
        GEO.w = Math.min(176, p.W * 0.34); GEO.h = Math.min(84, p.H * 0.22);
        GEO.x0 = p.W - GEO.w - 18; GEO.y0 = p.H - GEO.h - 22;
        if (ga > 0) {
          p.px(g => {
            g.globalAlpha = ga * p.ga;
            g.fillStyle = Theme.a(c.panel, 0.72);
            g.fillRect(GEO.x0 - 10, GEO.y0 - 22, GEO.w + 20, GEO.h + 38);
            g.strokeStyle = c.axis; g.lineWidth = 1;
            g.beginPath(); g.moveTo(GEO.x0, GEO.y0); g.lineTo(GEO.x0, GEO.y0 + GEO.h); g.lineTo(GEO.x0 + GEO.w, GEO.y0 + GEO.h); g.stroke();
            g.strokeStyle = c.ink2; g.lineWidth = 1.6;
            g.beginPath();
            GS.forEach((ss, k) => { const q = gPt(ss); if (k) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
            g.stroke();
            const m = gPt(1);
            g.strokeStyle = c.blue; g.setLineDash([3, 3]);
            g.beginPath(); g.moveTo(m[0], GEO.y0 + GEO.h); g.lineTo(m[0], m[1]); g.stroke();
            g.setLineDash([]);
          });
          p.labelPx('Σ|e|²', GEO.x0 - 2, GEO.y0 - 12, { size: 11, color: c.muted, alpha: ga });
          p.labelPx('平面转过的角度 →', GEO.x0 + GEO.w, GEO.y0 + GEO.h + 10, { size: 10.5, color: c.muted, align: 'right', alpha: ga });
        }
      },
      handles: [{
        param: 's', color: 'accent', r: 6.5,
        get(A) {
          if (!GEO.W) return [-1, -1];
          const q = gPt(U.clamp(A.param('s', sAt(A)), S0, S1));
          return [q[0] / GEO.W, 1 - q[1] / GEO.H];
        },
        set(x) {
          const px = x * GEO.W;
          return U.clamp(S0 + (px - GEO.x0) / GEO.w * (S1 - S0), S0, S1);
        },
        hidden(A) { return !GEO.W || !A.reached('turn'); },
      }],
    },
  });
})();
