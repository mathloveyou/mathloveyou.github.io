/* =========================================================
   《纵横》卷一 · 序章 你在哪里（终极问题）
   ---------------------------------------------------------
   幕表：
     1 phone   · story            · 地图上的蓝点（地球 + 30 颗示意卫星，可拖动旋转、点选卫星）
     2 circles · play（gate）     · 一个距离画一个圆（上节：拖动"你"，1/2/3 个距离；下节：给出三个距离找出你，找到即完成）
     3 clock   · lesson           · 差一微秒，差三百米（上节：钟差 → 距离误差的对数尺；下节：伪距，猜钟差让三个圆交于一点）
     4 route   · story            · 路线图（Book.quest 进度面板；授卡 a0-q；终章方程组的预览）
   公式卡：a0-q（终极问题）
   规格见 zongheng/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const G = LA.GPS;
  const CM = G.C * 1000;                         // 光速，米 / 秒

  Book.card({
    id: 'a0-q', chapter: 'gps', name: '终极问题',
    formula: '\\cb{\\rho_1,\\dots,\\rho_5}\\to\\cx{\\vec x}=\\,?',
    desc: '手机只收到几颗卫星发来的"我在哪、现在几点"，量出几个带着同一个钟差的距离。怎样由它们算出你在地球上的位置？到第八章，你会用 5 颗卫星、一次高斯消元把它解出来。',
  });

  /* ---------- 小工具 ---------- */
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const group = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  /** 时间：纳秒 / 微秒 / 毫秒 / 秒 */
  function fmtTime(s) {
    const k = 0.9995;                       // 999.99… 毫秒显示成 1 秒
    if (s < 1e-6 * k) return U.sig(s * 1e9, 3) + ' 纳秒';
    if (s < 1e-3 * k) return U.sig(s * 1e6, 3) + ' 微秒';
    if (s < k) return U.sig(s * 1e3, 3) + ' 毫秒';
    return U.sig(s, 3) + ' 秒';
  }
  /** 长度（米）：厘米 / 米 / 公里 */
  function fmtLen(m) {
    if (m < 1) return U.sig(m * 100, 4) + ' 厘米';
    if (m < 1000) return U.sig(m, 4) + ' 米';
    const km = m / 1000;
    return km < 1000 ? U.sig(km, 4) + ' 公里' : group(Math.round(km)) + ' 公里';
  }
  /** 两圆交点（不相交时返回 []） */
  function cc(c1, r1, c2, r2) {
    const dx = c2[0] - c1[0], dy = c2[1] - c1[1], d = Math.hypot(dx, dy);
    if (d < 1e-9 || d > r1 + r2 || d < Math.abs(r1 - r2)) return [];
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const mx = c1[0] + a * dx / d, my = c1[1] + a * dy / d;
    return [[mx + h * dy / d, my - h * dx / d], [mx - h * dy / d, my + h * dx / d]];
  }
  /** P 关于直线 AB 的对称点 */
  function mirror(P, A, B) {
    const ux = B[0] - A[0], uy = B[1] - A[1], L2 = ux * ux + uy * uy || 1;
    const t = ((P[0] - A[0]) * ux + (P[1] - A[1]) * uy) / L2;
    return [2 * (A[0] + t * ux) - P[0], 2 * (A[1] + t * uy) - P[1]];
  }
  /** 两个圆的方程相减得到的直线（与两圆心连线垂直）：画成贯穿视窗的虚线 */
  function radLine(p, c1, r1, c2, r2, o) {
    const dx = c2[0] - c1[0], dy = c2[1] - c1[1], d = Math.hypot(dx, dy);
    if (d < 1e-6) return;
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), ux = dx / d, uy = dy / d;
    const mx = c1[0] + a * ux, my = c1[1] + a * uy, L = 40;
    p.seg(mx - uy * L, my + ux * L, mx + uy * L, my - ux * L, o);
  }
  /** 像素坐标里的空心圈 */
  function ring(p, x, y, r, color, o = {}) {
    const px = p.X(x), py = p.Y(y);
    p.px(g => {
      g.globalAlpha = (o.alpha != null ? o.alpha : 1) * p.ga;
      g.strokeStyle = color; g.lineWidth = o.width || 2;
      if (o.dash) g.setLineDash(o.dash);
      g.beginPath(); g.arc(px, py, r, 0, TAU); g.stroke();
    });
  }
  /** 居中的文字标签，不出画布左右边 */
  function clampLabel(p, text, px, py, o = {}) {
    const g = p.ctx;
    g.save(); g.font = (o.weight || 500) + ' ' + (o.size || 12) + 'px ' + Plot.FONTS.SANS;
    const w = g.measureText(text).width; g.restore();
    const x = U.clamp(px, w / 2 + 7, p.W - w / 2 - 7);
    // o.after：同一行上一个标签的右边界；挨得太近就不画（返回 null）
    if (o.after != null && x - w / 2 < o.after + 8) return null;
    p.labelPx(text, x, py, Object.assign({ align: 'center' }, o));
    return x + w / 2;
  }
  const toggleEl = (label, on, onChange) => {
    const cb = el('input', { type: 'checkbox' });
    cb.checked = !!on;
    cb.addEventListener('change', () => onChange(cb.checked));
    return el('label', { class: 'toggle' }, cb, el('span', { class: 'tg' }), el('span', { class: 'small', text: label }));
  };
  const more = (ctx, parent, paras) => {
    const tmp = el('div');
    U.paras(tmp, paras);
    const els = Array.from(tmp.children);
    if (!ctx.more(els)) els.forEach(e => parent.appendChild(e));
  };

  /* ---------- 平面上的三个基站（示意，单位：公里） ---------- */
  const S0 = [[-2.8, -1.5], [2.8, -1.7], [0.3, 2.5]];
  const NAMES = ['A', 'B', 'C'];
  const VIEW2 = { xmin: -6, xmax: 6, ymin: -4.6, ymax: 4.6, equal: true, grid: true, axes: false };

  /* ---------- 示意的 GPS 星座：6 个轨道面、每面 5 颗，倾角 55° ---------- */
  const NP = 6, NS = 5, PHASE = 1, INC = 55 * D2R, CI = Math.cos(INC), SI = Math.sin(INC);
  const T_SAT = 717.97, T_EARTH = 1436.07, OM0 = 0.3;          // 分钟：卫星一圈 11 h 58 min；地球自转一圈 23 h 56 min
  const MASK = 10;                                              // 仰角 10° 以上才算"看得见"
  /** 惯性系里的轨道点（升交点赤经 Om，纬度幅角 u） */
  function orbitPt(Om, u) {
    const cu = Math.cos(u), su = Math.sin(u), cO = Math.cos(Om), sO = Math.sin(Om);
    return [G.RS * (cu * cO - su * CI * sO), G.RS * (cu * sO + su * CI * cO), G.RS * su * SI];
  }
  /** 地心地固坐标（随地球转）：惯性系绕 z 轴转回 −θ */
  function toEarth(q, th) {
    const c = Math.cos(th), s = Math.sin(th);
    return [q[0] * c + q[1] * s, -q[0] * s + q[1] * c, q[2]];
  }
  function constellation(t) {
    const th = TAU * t / T_EARTH, out = [];
    for (let k = 0; k < NP; k++) {
      for (let j = 0; j < NS; j++) {
        const Om = k * TAU / NP + OM0, u = TAU * (j / NS + k * PHASE / (NP * NS)) + TAU * t / T_SAT;
        const P = toEarth(orbitPt(Om, u), th);
        const v = LA.sub(P, G.X), d = LA.norm(v);
        out.push({ P, d, el: Math.asin(LA.dot(v, G.enu.U) / d) / D2R });
      }
    }
    return out;
  }

  Book.chapter({
    id: 'gps',
    title: '你在哪里',
    subtitle: '终极问题',
    blurb: '手机上的蓝点从哪里来：几颗卫星、几个距离、一只钟。',
    question: "你的手机只收到几颗卫星发来的\"我在哪、现在几点\"。**它怎样知道你站在哪里？**",
    outro: '每颗卫星给出一个距离，几个距离交出一个点。接下来八章，我们一块一块地拿到算出这个点所需的工具。',
    scenes: [
      /* ================= 1 叙事：地图上的蓝点 ================= */
      {
        id: 'phone', kind: 'story', title: '地图上的蓝点',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '打开手机地图，屏幕上有一个小蓝点：**你在这里**。走几步，它跟着走；拐个弯，它跟着拐。',
            '在室外开阔的地方，这个蓝点主要是靠**卫星**算出来的。美国的 GPS、中国的北斗、欧洲的伽利略、俄罗斯的格洛纳斯，道理都一样；这本书以 GPS 为例。',
            'GPS 卫星在离地约 20 200 公里的高空，绕地球一圈约 11 小时 58 分。星座按 24 颗设计，如今在轨工作的有 30 颗左右，分布在 6 个倾斜 55° 的轨道面上。',
            '每颗卫星都带着原子钟，不停地广播两件事：**我在哪里，现在几点**。手机只是在"听"，它不向卫星发送任何东西。',
            '信号以光速传来，路上要走 0.07 秒左右（右图里点一颗卫星看看）。用"收到的时刻 − 发出的时刻"乘以光速，手机就知道自己离这颗卫星有多远——{b|一个距离}。',
          ]);
          W.callout(text, {
            kind: 'key', title: '终极问题',
            text: '手机只收到几颗卫星发来的"我在哪、现在几点"。**它怎样算出你站在地球上的哪一点？**',
          });
          U.paras(text, ['几个距离，怎样变成一个点？下一幕先在平面上试一试。']);

          const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
          const view = { yaw: 1.0 - Math.PI / 2 - G.home.lon * D2R, pitch: 0.3 };   // 北京在右上方，头顶的卫星连线向外散开
          const SPEED = 12;                       // 每秒走过的模拟分钟数
          let tMin = 40, playing = !reduce, sel = -1, sats = constellation(tMin), cam = null;
          const F = W.figure(fig, { title: '北京上空的卫星（示意）', legend: [['violet', '到卫星的距离'], ['gold', '北京']] });
          const p = new Plot(F.body, { height: 380, grid: false, axes: false, draw: drawSky });
          p.o.cursor = 'grab';

          function drawSky(p) {
            const c = C();
            cam = LA.camFit(p, view, { fit: 28 });
            const O = cam.P(0, 0, 0), Rpx = G.R * cam.o.scale;
            const th = TAU * tMin / T_EARTH;
            const depth = q => cam.P(q[0], q[1], q[2])[2];
            // 轨道：先画在地球后面的一半，地球盖上去，再画前面的一半
            const rings = [];
            for (let k = 0; k < NP; k++) {
              const Om = k * TAU / NP + OM0, pts = [];
              for (let i = 0; i <= 96; i++) pts.push(toEarth(orbitPt(Om, TAU * i / 96), th));
              rings.push(pts);
            }
            const runs = (pts, want) => {
              const out = []; let cur = null;
              pts.forEach(q => { if ((depth(q) >= 0) === want) { (cur = cur || []).push(q); } else if (cur) { out.push(cur); cur = null; } });
              if (cur) out.push(cur);
              return out;
            };
            const orbitHalf = front => rings.forEach(pts => runs(pts, front).forEach(r => LA.line3(p, cam, r, { color: c.ink2, width: 1, alpha: front ? 0.22 : 0.1, glow: false })));
            const vis = s => s.el > MASK;
            const satGlyph = (s, i) => {
              const [x, y] = cam.P(s.P[0], s.P[1], s.P[2]);
              const on = vis(s), col = i === sel ? c.violet : on ? c.ink : c.muted;
              p.px(g => {
                g.globalAlpha = on ? 1 : 0.55;
                g.strokeStyle = col; g.lineWidth = 1.6;
                g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x + 7, y); g.stroke();
                g.fillStyle = col; g.fillRect(x - 2.4, y - 2.4, 4.8, 4.8);
              });
              if (i === sel) ring(p, p.ix(x), p.iy(y), 9, c.violet, { width: 1.6 });
            };
            const homeD = depth(G.X);
            const homeLayer = () => {
              sats.forEach((s, i) => {
                if (!vis(s)) return;
                LA.line3(p, cam, [s.P, G.X], i === sel ? { color: c.violet, width: 2.2, alpha: 0.95 } : { color: c.violet, width: 1.2, alpha: 0.6, glow: false });
              });
              LA.dot3(p, cam, G.X[0], G.X[1], G.X[2], { color: c.gold, r: 4.5 });
              if (homeD >= 0) {
                const [hx, hy] = cam.P(G.X[0], G.X[1], G.X[2]);
                p.labelPx('北京', hx + 9, hy + 12, { size: 12, color: c.gold, bg: true });
              }
            };
            orbitHalf(false);
            sats.forEach((s, i) => { if (depth(s.P) < 0) satGlyph(s, i); });
            if (homeD < 0) homeLayer();
            // 地球
            p.px(g => {
              const gr = g.createRadialGradient(O[0] - Rpx * 0.35, O[1] - Rpx * 0.4, Rpx * 0.1, O[0], O[1], Rpx);
              gr.addColorStop(0, Theme.a('blue', 0.3)); gr.addColorStop(1, Theme.a('panel', 0.97));
              g.fillStyle = gr; g.beginPath(); g.arc(O[0], O[1], Rpx, 0, TAU); g.fill();
            });
            LA.globe(p, cam, G.R, { lat: 6, lon: 12, alpha: 0.3 });
            orbitHalf(true);
            if (homeD >= 0) homeLayer();
            sats.forEach((s, i) => { if (depth(s.P) >= 0) satGlyph(s, i); });
            if (sel >= 0 && sats[sel]) {
              const s = sats[sel], [x, y] = cam.P(s.P[0], s.P[1], s.P[2]);
              p.labelPx(group(Math.round(s.d * 1000)) + ' km', U.clamp(x + 12, 4, p.W - 80), U.clamp(y - 14, 12, p.H - 12), { size: 12, color: c.violet, bg: true, mono: true });
            }
          }

          // 拖动旋转（LA.orbit）；没怎么动就松开 = 点选卫星
          LA.orbit(p, view);
          const orb = p.cbs;
          let downAt = null;
          p.pointer({
            down(x, y, e) { downAt = [e.clientX, e.clientY]; return orb.down(x, y, e); },
            move: orb.move,
            up(x, y, e) {
              orb.up(x, y, e);
              if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 5) pick(p.X(x), p.Y(y));
              downAt = null;
            },
          });
          function pick(px, py) {
            if (!cam) return;
            let best = -1, bd = 24;
            sats.forEach((s, i) => {
              if (s.el <= MASK) return;
              const [x, y] = cam.P(s.P[0], s.P[1], s.P[2]), d = Math.hypot(x - px, y - py);
              if (d < bd) { bd = d; best = i; }
            });
            if (best >= 0) { sel = best; refresh(); p.request(); }
          }

          const pb = W.playBtn(on => { playing = on; }, { playing, small: true });
          const fmtHM = v => Math.floor(v / 60) + ' 小时 ' + String(Math.floor(v % 60)).padStart(2, '0') + ' 分';
          const sl = W.slider({
            label: '经过的时间', min: 0, max: 1440, step: 1, value: tMin, fmt: fmtHM,
            onInput: v => { tMin = v; playing = false; pb.playing = false; refresh(); p.request(); },
          });
          F.controls.append(pb, sl);
          F.setCaption('拖动画面转动地球，点一颗亮着的卫星看它的信号走了多久。紫线连着北京上空仰角 10° 以上的卫星；轨道按 6 个轨道面、每面 5 颗示意。');
          const ro = W.readouts(fig);
          const rN = W.readout('看得见的卫星', { parent: ro });
          const rD = W.readout('到这颗卫星', { parent: ro, color: 'violet' });
          const rT = W.readout('信号路上走了', { parent: ro, color: 'violet' });

          function refresh() {
            sats = constellation(tMin);
            const vis = sats.map((s, i) => [s, i]).filter(([s]) => s.el > MASK);
            if (sel < 0 || !(sats[sel].el > MASK)) sel = vis.length ? vis.reduce((a, b) => (b[0].el > a[0].el ? b : a))[1] : -1;
            rN.set(vis.length + ' 颗');
            if (sel >= 0) {
              const d = sats[sel].d;
              rD.set(group(Math.round(d * 1000)) + ' 公里');
              rT.set(U.fmt(d * 1e6 / G.C, 1, { fixed: true }) + ' 毫秒');
            } else { rD.set('—'); rT.set('—'); }
          }
          refresh();
          p.request();
          U.loop(dt => {
            if (!playing || !dt) return;
            tMin = (tMin + dt * SPEED) % 1440;
            sl.value = tMin;
            refresh();
            p.request();
          });
        },
      },

      /* ================= 2 探索（关卡）：一个距离画一个圆 ================= */
      {
        id: 'circles', kind: 'play', title: '一个距离画一个圆', gate: true,
        render(body, ctx) {
          /* ---- 上节：拖动"你" ---- */
          const A = L.split(body);
          U.paras(A.text, [
            '先把问题搬到平面上。设想地面上有几个基站（示意），每个基站都能告诉你一件事：{b|"你离我多远"}。',
            '只知道离 A 多远，你可能在以 A 为圆心的一个**圆**上——圆上哪一点都有可能。',
            '再知道离 B 多远：两个圆一般交于**两个点**。第三个距离，再从这两个点里挑出真正的那一个。',
            '拖动金色的"你"，在右边切换用几个距离。基站也可以拖。',
          ]);
          W.callout(A.text, { kind: 'think', title: '想一想', text: '把三个基站摆成一条直线，第三个距离还能分清那两个交点吗？' });
          W.reveal(A.text, {
            label: '想好了，揭晓',
            text: [
              '分不开了。两个交点关于直线 AB 对称，而这条直线上的 C 到这两个点一样远。',
              '基站（卫星）摆得不好，距离量得再准也说不清你在哪。第五章会用**行列式**来衡量"摆得好不好"。',
            ],
          });

          const st = S0.map(s => s.slice());
          let me = [0.5, -0.2], n = 1, showLines = false, phase = 0;
          const FA = W.figure(A.fig, { title: '一个距离，一个圆', legend: [['violet', '测得的距离'], ['gold', '你']] });
          const pa = new Plot(FA.body, Object.assign({}, VIEW2, {
            height: 330,
            draw(p) {
              const c = C();
              const d = st.map(s => dist(s, me));
              if (showLines && n >= 2) {
                for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) radLine(p, st[i], d[i], st[j], d[j], { color: c.ink2, width: 1.2, dash: [6, 5], alpha: 0.75 });
              }
              for (let i = 0; i < n; i++) p.circle(st[i][0], st[i][1], d[i], { color: c.violet, width: 2, alpha: 0.9 });
              for (let i = 0; i < n; i++) {
                p.seg(st[i][0], st[i][1], me[0], me[1], { color: c.violet, width: 1.2, dash: [4, 4], alpha: 0.7 });
                p.label(LA.fmt(d[i], 1), st[i][0] + (me[0] - st[i][0]) * 0.4, st[i][1] + (me[1] - st[i][1]) * 0.4, { size: 11.5, color: c.violet, bg: true, align: 'center', mono: true });
              }
              st.forEach((s, i) => {
                if (i >= n) p.dot(s[0], s[1], { color: c.muted, r: 4, alpha: 0.5, glow: false, ring: 0 });
                p.label(NAMES[i], s[0], s[1], { dx: 11, dy: -13, size: 13, color: i < n ? c.ink : c.muted, bg: true });
              });
              // 你可能在哪里
              if (n === 1) {
                for (let k = 0; k < 10; k++) {
                  const a = phase + k * TAU / 10;
                  ring(p, st[0][0] + d[0] * Math.cos(a), st[0][1] + d[0] * Math.sin(a), 6, c.gold, { alpha: 0.55, width: 1.5 });
                }
                p.label('你可能在圆上任何一点', st[0][0], st[0][1] + d[0], { dy: -18, size: 12, color: c.gold, bg: true, align: 'center' });
              } else {
                const M = mirror(me, st[0], st[1]);
                const amb = n === 2 || Math.abs(dist(st[2], M) - dist(st[2], me)) < 0.12;
                if (amb && dist(M, me) > 0.05) {
                  ring(p, M[0], M[1], 11, c.gold, { width: 2, dash: [4, 3] });
                  p.label(n === 2 ? '也可能在这里' : '分不开！', M[0], M[1], { dy: -22, size: 12, color: c.gold, bg: true, align: 'center' });
                }
                ring(p, me[0], me[1], 13, c.gold, { width: 1.6, alpha: 0.8 });
                if (n === 3 && !amb) p.label('只能在这里', me[0], me[1], { dx: -18, dy: -16, size: 12, color: c.gold, bg: true, align: 'right' });
              }
              p.label('你', me[0], me[1], { dx: 14, dy: -14, size: 14, color: c.gold, bg: true });
            },
          }));
          const clampV = (x, y) => [U.clamp(x, pa.v.xmin + 0.3, pa.v.xmax - 0.3), U.clamp(y, pa.v.ymin + 0.3, pa.v.ymax - 0.3)];
          st.forEach((s, i) => pa.handle({ get: () => s, set: (x, y) => { const q = clampV(x, y); s[0] = q[0]; s[1] = q[1]; updA(); }, color: 'ink2', r: 6, hidden: () => i >= n }));
          pa.handle({ get: () => me, set: (x, y) => { me = clampV(x, y); updA(); }, color: 'gold', r: 8 });
          const seg = W.seg([{ label: '1 个距离', value: 1 }, { label: '2 个', value: 2 }, { label: '3 个', value: 3 }], { value: n, onChange: v => { n = v; updA(); } });
          FA.controls.append(seg, toggleEl('相减得到的直线', showLines, v => { showLines = v; pa.request(); }));
          FA.setCaption('打开开关：虚线是两个圆的方程**相减**得到的直线，它正好穿过两个交点——这一招是终章的钥匙。');
          const roA = W.readouts(A.fig);
          const rA = NAMES.map(nm => W.readout('到 ' + nm, { parent: roA, color: 'violet' }));
          function updA() {
            st.forEach((s, i) => rA[i].set(i < n ? LA.fmt(dist(s, me), 2) + ' km' : '—'));
            pa.request();
          }
          updA();
          U.loop(dt => { if (n === 1 && dt) { phase += dt * 0.35; pa.request(); } });

          /* ---- 下节：反过来，给出距离找出你 ---- */
          const B = L.split(body);
          L.h(B.text, '反过来：你在哪？');
          U.paras(B.text, [
            '现在"你"藏起来了，三个基站各报来一个距离。在右图里拖动金色的点，把"你"找出来。',
            '每满足一个距离，那个基站的圆就会显出来——之后只要沿着这个圆走。实在找不到，可以点"提示"。',
          ]);
          const TOL = 0.2;
          let T = [-1.3, 0.7], probe = [3.9, 2.2], known = [false, false, false], found = false, told = false;
          let tgt = S0.map(s => dist(s, T));
          const FB = W.figure(B.fig, { title: '三个距离，找出你', legend: [['violet', '对上的距离'], ['gold', '你的猜测']] });
          const pb = new Plot(FB.body, Object.assign({}, VIEW2, {
            height: 330,
            draw(p) {
              const c = C();
              const cur = S0.map(s => dist(s, probe));
              S0.forEach((s, i) => { if (known[i]) p.circle(s[0], s[1], tgt[i], { color: c.violet, width: 2, alpha: 0.85 }); });
              S0.forEach((s, i) => {
                const ok = Math.abs(cur[i] - tgt[i]) < TOL;
                p.seg(s[0], s[1], probe[0], probe[1], ok ? { color: c.violet, width: 2.2 } : { color: c.muted, width: 1.2, dash: [4, 4], alpha: 0.75 });
              });
              S0.forEach((s, i) => {
                p.dot(s[0], s[1], { color: c.ink2, r: 5, glow: false });
                p.label(NAMES[i] + ' 报：' + LA.fmt(tgt[i], 1) + ' km', s[0], s[1], { dx: 10, dy: -14, size: 12, color: c.ink, bg: true });
              });
              if (found) {
                p.dot(probe[0], probe[1], { color: c.gold, r: 7, halo: true });
                p.label('找到你了', probe[0], probe[1], { dy: 26, size: 13, color: c.gold, bg: true, align: 'center' });
              }
            },
          }));
          pb.handle({
            get: () => probe,
            set: (x, y) => {
              if (found) return;
              probe = [U.clamp(x, pb.v.xmin + 0.3, pb.v.xmax - 0.3), U.clamp(y, pb.v.ymin + 0.3, pb.v.ymax - 0.3)];
              updB();
            },
            color: 'gold', r: 8, hidden: () => found,
          });
          const hint = W.btn('提示：画出三个圆', () => { known = [true, true, true]; updB(); }, { small: true, kind: 'quiet', icon: 'hint' });
          const anew = W.btn('换一题', () => newPuzzle(), { small: true, icon: 'refresh' });
          FB.controls.append(el('div', { class: 'btn-row' }, hint, anew));
          FB.setCaption('虚线变成紫色实线，说明到这个基站的距离已经对上了。');
          const roB = W.readouts(B.fig);
          const rB = NAMES.map(nm => W.readout('到 ' + nm, { parent: roB, color: 'violet' }));
          function newPuzzle() {
            const old = T;
            let guard = 200;
            do {
              T = [U.rand(-3.6, 3.6), U.rand(-2.6, 2.6)];
            } while (guard-- > 0 && (Math.min(...S0.map(s => dist(s, T))) < 1.2 || dist(T, old) < 2));
            tgt = S0.map(s => dist(s, T));
            probe = T[0] > 0 ? [-4.4, 2.6] : [4.4, 2.6];
            if (dist(probe, T) < 3) probe = [probe[0], -3.2];
            known = [false, false, false]; found = false;
            updB();
          }
          function updB() {
            const cur = S0.map(s => dist(s, probe));
            const ok = cur.map((v, i) => Math.abs(v - tgt[i]) < TOL);
            ok.forEach((o, i) => { if (o) known[i] = true; });
            if (!found && ok.every(Boolean)) {
              found = true; probe = T.slice();
              ctx.complete();
              if (!told) {
                told = true;
                more(ctx, B.text, [
                  '找到了：**三个距离，确定一个点。**',
                  '在空间里，离一颗卫星多远，画出的不再是圆，而是一个**球面**。两个球面交成一个圆，三个球面交出两个点——其中一个远在太空，可以直接排除。',
                  '这些都假定手机的钟是准的。可它并不准，而且差一点点就差很远（下一幕）。所以还要**再多一颗卫星**。',
                ]);
              } else ctx.toast('又找到了！');
            }
            S0.forEach((s, i) => {
              rB[i].setLabel('到 ' + NAMES[i] + '（要 ' + LA.fmt(tgt[i], 1) + ' km）');
              rB[i].set(LA.fmt(dist(s, probe), 1) + ' km' + (found || Math.abs(dist(s, probe) - tgt[i]) < TOL ? ' ✓' : ''));
            });
            pb.request();
          }
          updB();
        },
      },

      /* ================= 3 讲解：差一微秒，差三百米 ================= */
      {
        id: 'clock', kind: 'lesson', title: '差一微秒，差三百米',
        render(body, ctx) {
          /* ---- 上节：时间差一点，距离差很多 ---- */
          const A = L.split(body);
          W.why(A.text, {
            title: '为什么要在意钟',
            text: '距离是用时间量出来的：**距离 = 光速 × 信号走的时间**。卫星上是极准的原子钟，手机里只是一块普通的石英钟。手机的钟差一点点，距离会差多少？',
          });
          U.paras(A.text, [
            '光速 $c=299\\,792.458$ 公里/秒，一秒钟能绕地球七圈半。所以时间上差一点点，距离就差很多：',
          ]);
          W.keybox(A.text, {
            title: '时间差一点，距离差很多',
            tex: '\\ct{\\text{距离误差}}=c\\times\\cx{\\delta t}',
            note: '$1$ 毫秒 ↔ $299.8$ 公里；$1$ 微秒 ↔ $299.8$ 米；$1$ 纳秒 ↔ $30$ 厘米。',
          });
          U.paras(A.text, [
            '拖动右边的滑块，让钟差 $\\cx{\\delta t}$ 从 1 纳秒（十亿分之一秒）变到 1 秒，看看距离误差有多大。',
            '想让蓝点准到 10 米左右，时间就得量准到约 ' + Math.round(10 / CM * 1e9) + ' 纳秒。常见的石英表一个月快慢十几秒，平均每天约半秒——换成距离，就是 ' + Math.round(0.5 * CM / 1e7) + ' 万公里！',
          ]);

          let dt = 1e-6;
          const MARKS = [
            [0.3, '直尺 30 cm'], [100, '百米跑道'], [8848.86, '珠峰 8 849 m'],
            [6371e3, '地球半径'], [20200e3, '卫星离地高度'], [384400e3, '到月球'],
          ];
          const DEC = { '-1': '10 cm', 0: '1 m', 1: '10 m', 2: '100 m', 3: '1 km', 4: '10 km', 5: '100 km', 6: '1000 km', 7: '1 万 km', 8: '10 万 km', 9: '100 万 km' };
          const FA = W.figure(A.fig, { title: '光在 $\\cx{\\delta t}$ 里走多远（对数刻度）', legend: [['accent', '距离误差 $c\\,\\delta t$']] });
          const pa = new Plot(FA.body, {
            xmin: -1.3, xmax: 9.25, ymin: 0, ymax: 1, grid: false, axes: false, height: 220,
            draw(p) {
              const c = C(), W0 = p.W, H = p.H, ay = Math.round(H * 0.56);
              const fs = W0 < 460 ? 10 : 11.5;
              const err = CM * dt, mx = p.X(Math.log10(err));
              p.px(g => {
                const grd = g.createLinearGradient(0, 0, Math.max(1, mx), 0);
                grd.addColorStop(0, Theme.a('accent', 0)); grd.addColorStop(1, Theme.a('accent', 0.5));
                g.fillStyle = grd; g.fillRect(0, ay - 6, Math.max(0, mx), 12);
                g.strokeStyle = c.axis; g.lineWidth = 1;
                g.beginPath(); g.moveTo(0, ay + 0.5); g.lineTo(W0, ay + 0.5); g.stroke();
              });
              let edge = -Infinity;
              for (let k = -1; k <= 9; k++) {
                const x = p.X(k);
                if (x < 2 || x > W0 - 2) continue;
                p.px(g => { g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(x) + 0.5, ay - 4); g.lineTo(Math.round(x) + 0.5, ay + 4); g.stroke(); });
                const r = clampLabel(p, DEC[k], x, ay + 16, { size: fs, color: c.muted, after: edge });
                if (r != null) edge = r;
              }
              const rowEdge = [-Infinity, -Infinity];
              MARKS.forEach(([m, name], i) => {
                const lx = p.X(Math.log10(m)), ly = Math.round(i % 2 ? H * 0.12 : H * 0.29), on = err >= m;
                p.px(g => {
                  g.strokeStyle = Theme.a('ink2', on ? 0.6 : 0.25); g.lineWidth = 1; g.setLineDash([2, 3]);
                  g.beginPath(); g.moveTo(Math.round(lx) + 0.5, ly + 9); g.lineTo(Math.round(lx) + 0.5, ay - 6); g.stroke(); g.setLineDash([]);
                  g.fillStyle = on ? c.ink : c.muted; g.beginPath(); g.arc(lx, ay, 2.6, 0, TAU); g.fill();
                });
                const r = clampLabel(p, name, lx, ly, { size: fs, color: on ? c.ink : c.muted, after: rowEdge[i % 2] });
                if (r != null) rowEdge[i % 2] = r;
              });
              const ly = Math.round(H * 0.86);
              p.px(g => { g.strokeStyle = c.accent; g.lineWidth = 1.6; g.beginPath(); g.moveTo(mx, ay - 11); g.lineTo(mx, ly - 10); g.stroke(); });
              clampLabel(p, 'c·δt = ' + fmtLen(err), mx, ly, { size: 13, color: c.accent, bg: true, weight: 600 });
            },
          });
          const sl = W.slider({ label: '钟差 $\\cx{\\delta t}$', min: 1e-9, max: 1, log: true, value: dt, color: 'gold', fmt: fmtTime, onInput: v => { dt = v; updA(); } });
          const preset = (lab, v) => W.btn(lab, () => { dt = v; sl.value = v; updA(); }, { small: true, kind: 'quiet' });
          FA.controls.append(sl, el('div', { class: 'btn-row' }, preset('1 纳秒', 1e-9), preset('1 微秒', 1e-6), preset('1 毫秒', 1e-3), preset('半秒', 0.5)));
          FA.setCaption('横轴每一格是 10 倍。灰点是参照：朱色的误差盖过了哪些，就点亮哪些。');
          const roA = W.readouts(A.fig);
          const rT = W.readout('钟差 $\\delta t$', { parent: roA, color: 'gold' });
          const rE = W.readout('距离误差 $c\\,\\delta t$', { parent: roA, color: 'accent' });
          function updA() { rT.set(fmtTime(dt)); rE.set(fmtLen(CM * dt)); pa.request(); }
          updA();

          /* ---- 下节：钟差是第四个未知数 ---- */
          const B = L.split(body);
          L.h(B.text, '第四个未知数');
          U.paras(B.text, [
            '好在，手机的钟差对每颗卫星都**一样**：钟快了 $\\cx{\\delta t}$，到每颗卫星的距离就都多算了同一段 $\\cx{b}=c\\,\\cx{\\delta t}$。这种带着钟差的距离，叫作**伪距**。',
          ]);
          W.keybox(B.text, {
            title: '伪距',
            tex: '\\cb{\\rho_i}=\\text{到第 }i\\text{ 颗卫星的真实距离}+\\cx{b}',
            note: '$\\cb{\\rho_i}$ 是手机量到的；$\\cx{b}$ 不知道，但对每颗卫星都一样。',
          });
          U.paras(B.text, [
            '右图回到平面：三个基站报来的都是伪距，三个圆错开了，围出一个朱色的小三角。拖动滑块猜一个 $\\cx{b}$，三个圆一起缩小同样多——直到它们交于一点。',
          ]);

          const TT = [0.4, -0.3];
          let bTrue = 1.1, guess = 0, matched = false, told = false;
          const rhoOf = () => S0.map(s => dist(s, TT) + bTrue);
          function triangle(r) {
            const pts = [];
            for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) {
              const X = cc(S0[i], r[i], S0[j], r[j]);
              if (!X.length) return null;
              pts.push(dist(X[0], TT) < dist(X[1], TT) ? X[0] : X[1]);
            }
            return pts;
          }
          const FB = W.figure(B.fig, { title: '伪距画出的三个圆', legend: [['violet', '伪距 − 猜的 $b$'], ['accent', '错开的地方'], ['gold', '你']] });
          const pb = new Plot(FB.body, Object.assign({}, VIEW2, {
            height: 330,
            draw(p) {
              const c = C(), rho = rhoOf(), r = rho.map(v => Math.max(0, v - guess));
              const tri = triangle(r);
              if (tri && !matched) p.poly(tri, { fill: Theme.a('accent', 0.32), color: c.accent, width: 1.2, alpha: 0.9, glow: false });
              S0.forEach((s, i) => p.circle(s[0], s[1], r[i], { color: c.violet, width: 2, alpha: 0.9 }));
              S0.forEach((s, i) => {
                p.dot(s[0], s[1], { color: c.ink2, r: 5, glow: false });
                p.label(NAMES[i] + ' 报：' + LA.fmt(rho[i], 2) + ' km', s[0], s[1], { dx: 10, dy: -14, size: 12, color: c.ink, bg: true });
              });
              if (matched) {
                p.dot(TT[0], TT[1], { color: c.gold, r: 6.5, halo: true });
                p.label('交于一点：你在这里', TT[0], TT[1], { dy: 24, size: 12.5, color: c.gold, bg: true, align: 'center' });
              }
            },
          }));
          const sb = W.slider({
            label: '猜钟差 $\\cx{b}$', min: 0, max: 2, step: 0.01, value: guess, color: 'gold', fmt: v => LA.fmt(v, 2) + ' km',
            onInput: v => { guess = v; updB(); },
          });
          const again = W.btn('换一个钟差', () => {
            let nb;
            do { nb = Math.round(U.rand(0.5, 1.7) * 100) / 100; } while (Math.abs(nb - guess) < 0.35 || Math.abs(nb - bTrue) < 0.1);
            bTrue = nb; matched = false; updB();
          }, { small: true, icon: 'refresh' });
          FB.controls.append(sb, again);
          FB.setCaption('基站报来的数 = 真实距离 + 同一个 $\\cx{b}$（示意，单位：公里）。三个圆半径都是"报来的数 − 猜的 $\\cx{b}$"。');
          const roB = W.readouts(B.fig);
          const rG = W.readout('猜的钟差', { parent: roB, color: 'gold' });
          const rM = W.readout('三个圆错开', { parent: roB, color: 'accent' });
          function updB() {
            if (!matched && Math.abs(guess - bTrue) < 0.03) {
              matched = true; guess = bTrue; sb.value = guess;
              if (!told) {
                told = true;
                more(ctx, B.text, [
                  '交上了！这时的 $\\cx{b}$ 就是钟差，交点就是你。',
                  '所以钟差也是一个**未知数**。平面上有 $\\cx{x},\\cx{y},\\cx{b}$ 三个未知数，要 3 个基站；空间里有 $\\cx{x},\\cx{y},\\cx{z},\\cx{b}$ **四个**，至少要 4 颗卫星。',
                  '终章的例子里，手机的钟快了 ' + LA.fmt(G.dt * 1e3, 1) + ' 毫秒，每个伪距都多出约 ' + Math.round(G.b * 1000) + ' 公里。这个数，也要靠解方程组解出来。',
                ]);
              } else ctx.toast('又交上了！');
            } else if (matched && Math.abs(guess - bTrue) >= 0.03) matched = false;
            rG.set(LA.fmt(guess, 2) + ' km ≈ ' + U.fmt(guess / G.C * 1e6, 2, { fixed: true }) + ' 微秒');
            const tri = triangle(rhoOf().map(v => Math.max(0, v - guess)));
            if (matched) rM.set('0 ✓');
            else if (!tri) rM.set('圆分开了');
            else rM.set(LA.fmt(Math.max(dist(tri[0], tri[1]), dist(tri[1], tri[2]), dist(tri[0], tri[2])), 2) + ' km');
            pb.request();
          }
          updB();
        },
      },

      /* ================= 4 叙事：路线图 ================= */
      {
        id: 'route', kind: 'story', title: '路线图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '把这一章连起来：每颗卫星给出一个距离，在空间里，一个距离就是一个**球面**；手机的钟不准，钟差 $\\cx{b}$ 也是未知数。',
            '难处在于，球面的方程是**二次**的：$(x-x_1)^2+(y-y_1)^2+(z-z_1)^2=r_1^2$。几个二次方程放在一起，很难直接解。',
            '关键的一招：**两个球面的方程相减，$x^2+y^2+z^2$ 正好消掉**，剩下的只有一次项——它是一个平面。第二幕里那几条虚线，就是两个圆的方程相减得到的直线。',
            '5 颗卫星给出 5 个方程，第 2 到第 5 个各减去第 1 个，得到 4 个一次方程、4 个未知数 $(\\cx{x},\\cx{y},\\cx{z},\\cx{b})$——一个**线性方程组**。相减会"用掉"一个方程，所以这里用 5 颗卫星。',
          ]);
          W.reveal(text, {
            label: '看一眼终章要解的方程组',
            build(b) {
              const { A, y } = G.linear();
              W.keybox(b, {
                title: '终章的方程组',
                tex: '\\small ' + LA.texMat(A.map((r, i) => [...r, y[i]]), { color: true, aug: 4, dec: 1 }),
                note: '四列依次乘 {i|x}、{j|y}、{k|z} 和钟差 {x|b}；竖线右边的{b|一列}由卫星位置和伪距算出（以千公里计）。',
              });
            },
          });
          U.paras(text, [
            '研究一次方程组——以及藏在它背后的箭头、网格和变换——的学问，叫作**线性代数**。物理、工程、经济、计算机、生物……几乎每门学科都在用它。',
            '右边是路线：八章，八块拼图。走完它，你会用 5 颗卫星的数据，只靠加减乘除，一步步解出手机所在的位置。',
          ]);
          const take = el('div', { class: 'btn-row' }, W.btn('收下「终极问题」卡', () => { ctx.award('a0-q'); }, { kind: 'primary', small: true, icon: 'cards' }));
          text.appendChild(take);
          Book.quest(fig, { upTo: 'gps', title: '八块拼图' });
        },
      },
    ],
  });
})();
