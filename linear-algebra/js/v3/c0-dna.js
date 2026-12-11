/* =========================================================
   《纵横》卷三 · 序章 一张大表（终极问题）
   ---------------------------------------------------------
   幕表：
     1 novembre · story          · 基因映照欧洲地理（诺文布雷等 2008；示意的散点长成地图——只挪到标注的来源地，不做计算）
     2 table    · play（gate）   · 一张大表（上节：LA.EUROPE 的热图，打乱 / 按国家排；下节：任挑两个位点画散点，试过 3 组即完成）
     3 dims     · lesson         · 600 维里的一个点（每个人是高维空间里的一点；三维示意点云，转到"影子铺得最开"的方向）
     4 route    · story          · 路线图（Book.quest 进度面板；授卡 c0-q；预告：拖动一条直线，找最伸展的方向）
   公式卡：c0-q（终极问题，route 幕点按钮获得）
   色彩：数据点 金 · 方向 / 直线 蓝 · 投影 紫 · 误差 朱；按国家着色时用一组柔和的分类色（颜色只是标签，计算时没有用到）
   示意数据：LA.EUROPE()（js/v3/shared.js）——按论文结构生成的小数据（约 430 人、600 个位点），不是论文的真实数据。
   国家配色挂在 window.Z3DNA 上（第一章共用）。
   规格见 zongheng/SPEC-v3.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TAU = Math.PI * 2;

  Book.card({
    id: 'c0-q', chapter: 'dna', name: '终极问题',
    formula: '\\underbrace{\\cx{X}}_{1387\\times197\\,146}\\ \\longrightarrow\\ \\text{欧洲地图}\\,?',
    desc: '1387 个人、每人约 19.7 万个 0、1、2，排成一张大表；不告诉电脑谁来自哪里。它能从表里看出欧洲的样子吗？2008 年诺文布雷等人的答案是：能。到第八章，你会在浏览器里亲手做一遍（用示意数据）。',
  });

  if (!document.getElementById('css-z3-dna')) {
    document.head.appendChild(el('style', { id: 'css-z3-dna', text: [
      '.z3d-vec { font: 500 13.5px/1.7 var(--mono); color: var(--gold); word-break: break-all; }',
      '.z3d-fact { display: flex; flex-wrap: wrap; gap: 6px 18px; font: 500 12.5px/1.5 var(--sans); color: var(--muted); letter-spacing: .04em; }',
      '.z3d-fact b { font: 600 15px/1.3 var(--mono); color: var(--ink); letter-spacing: 0; margin-right: 4px; }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const more = (ctx, parent, paras, extra) => {
    const tmp = el('div');
    U.paras(tmp, paras);
    const els = Array.from(tmp.children).concat(extra || []);
    if (!ctx.more(els)) els.forEach(e => parent.appendChild(e));
  };
  const toggleEl = (label, on, onChange) => {
    const cb = el('input', { type: 'checkbox' });
    cb.checked = !!on;
    cb.addEventListener('change', () => onChange(cb.checked));
    return el('label', { class: 'toggle' }, cb, el('span', { class: 'tg' }), el('span', { class: 'small', text: label }));
  };
  /** HSL → #rrggbb（让 Theme.a 能给它加透明度） */
  function hsl(h, s, l) {
    s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
  }

  /* ---------- 示意数据的国家、中心与配色（只在画图时用：颜色只是标签） ---------- */
  let INFO = null;
  function info() {
    if (INFO) return INFO;
    const E = LA.EUROPE();
    const codes = [], names = {}, sum = {};
    E.people.forEach(q => {
      if (!sum[q.code]) { sum[q.code] = [0, 0, 0]; codes.push(q.code); names[q.code] = q.cn; }
      sum[q.code][0] += q.p[0]; sum[q.code][1] += q.p[1]; sum[q.code][2]++;
    });
    const cen = {};
    codes.forEach(c => { const s = sum[c]; cen[c] = [s[0] / s[2], s[1] / s[2]]; });
    const mx = E.people.reduce((s, q) => s + q.p[0], 0) / E.n, my = E.people.reduce((s, q) => s + q.p[1], 0) / E.n;
    // 色相随国家中心绕欧洲中部的方位角变化：相邻的国家颜色相近
    const color = {};
    codes.forEach(c => {
      const dx = cen[c][0] - mx, dy = cen[c][1] - my, r = Math.hypot(dx, dy);
      const h = ((Math.atan2(dy, dx) * 180 / Math.PI) + 380) % 360;
      color[c] = r < 220 ? '#d9d4c7' : hsl(h, 62, 68);
    });
    const count = {}; codes.forEach(c => { count[c] = sum[c][2]; });
    INFO = { E, codes, names, cen, color, count, mid: [mx, my] };
    return INFO;
  }
  window.Z3DNA = { info, hsl };

  /** 等距的经纬线（示意坐标：东向 km = 经度 × cos48° × 111.32，北向 km = 纬度 × 110.57） */
  function graticule(p, o = {}) {
    const c = C(), E = LA.EUROPE(), al = o.alpha != null ? o.alpha : 1;
    for (let lat = 35; lat <= 65; lat += 5) {
      const y = E.xy(lat, 0)[1];
      p.seg(p.v.xmin, y, p.v.xmax, y, { color: c.grid, width: 1, alpha: (lat % 10 ? 0.45 : 0.9) * al, glow: false });
      if (lat % 10 === 0 && o.labels !== false) p.label(lat + '°N', p.v.xmin, y, { dx: 6, dy: -8, size: 10.5, color: c.muted, alpha: al });
    }
    for (let lon = -10; lon <= 30; lon += 5) {
      const x = E.xy(48, lon)[0];
      p.seg(x, p.v.ymin, x, p.v.ymax, { color: c.grid, width: 1, alpha: (lon % 10 ? 0.45 : 0.9) * al, glow: false });
      if (lon % 10 === 0 && o.labels !== false) p.label(lon === 0 ? '0°' : Math.abs(lon) + '°' + (lon < 0 ? 'W' : 'E'), x, p.v.ymin, { dx: 4, dy: -8, size: 10.5, color: c.muted, alpha: al });
    }
  }

  Book.chapter({
    id: "dna",
    title: "一张大表",
    subtitle: "终极问题",
    blurb: "约 1400 行、20 万列的基因表：能从里面看出地图吗？",
    question: "每个人是 20 万个 0、1、2。**不告诉电脑谁来自哪里，它能从这张表里看出欧洲的样子吗？**",
    outro: "高维的数据，要找出\"最伸展\"的方向，再投影下去。接下来八章，我们一块一块地拿到这些工具。",
    scenes: [
      /* ================= 1 叙事：基因映照欧洲地理 ================= */
      {
        id: 'novembre', kind: 'story', title: '基因映照欧洲地理',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2008 年 11 月，《自然》杂志刊出一篇只有四页的论文，题目是《基因映照欧洲地理》（Genes mirror geography within Europe）。第一作者是遗传学家诺文布雷（John Novembre）。',
            '人的 DNA 约有 30 亿个"字母"（碱基对），任意两个人之间约 99.9% 相同。不同之处里最常见的一种，是某一个位置上的字母因人而异，叫作**单核苷酸多态性**（SNP），我们简称**位点**。',
            '每个人在一个位点上有两份字母，父母各给一份。数一数其中有几份"少见的那个字母"：**0、1 或 2**。',
            '研究团队从一个样本库里取来约 3000 名欧洲人的数据，经过严格的质量筛选，留下 **1387 人**；每人约 **19.7 万个位点**。于是每个人变成一行 0、1、2——一张约 1400 行、20 万列的大表。',
            '研究者知道每个人的祖籍国家，但**不把它交给电脑**。电脑只看这张表。',
          ]);
          W.callout(text, {
            kind: 'key', title: '终极问题',
            text: '只给电脑这张表，不告诉它任何人来自哪里，**它能画出一张欧洲地图吗？**',
          });
          U.paras(text, [
            '论文的答案让许多人吃了一惊：**能**。电脑给每个人在纸上算出一个位置；事后再按祖籍国家给点上色，散点自己排成了欧洲的形状——伊比利亚在一角，意大利伸出"靴子"，东南欧在另一角。',
            '把整张图转大约 16°，它就和地图对上了：一半的人被放在离他们报告的来源地 **310 公里**以内，90% 在 **700 公里**以内。',
            '电脑是怎样做到的？这一卷要一步一步讲清楚。右图只是示意，先看看"长成地图"是什么样子。',
          ]);

          const I = info(), E = I.E, N = E.n;
          const R = LA.rng(1387);
          const start = E.people.map(() => [I.mid[0] + LA.gauss(R) * 520, I.mid[1] + LA.gauss(R) * 420]);
          const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
          let t = reduce ? 1 : 0, playing = !reduce, sel = null, wait = 0.9;
          const pos = i => { const k = U.smoother(U.clamp(t * 1.25 - (i % 17) / 17 * 0.25, 0, 1)); return [U.lerp(start[i][0], E.people[i].p[0], k), U.lerp(start[i][1], E.people[i].p[1], k)]; };
          const F = W.figure(fig, { title: '示意：散点长成地图', legend: [['gold', '一个人'], ['ink', '颜色 = 祖籍国家（只是标签）']] });
          const p = new Plot(F.body, {
            xmin: -1050, xmax: 2350, ymin: 3950, ymax: 7050, equal: true, grid: false, axes: false, height: 360,
            draw(p) {
              const c = C(), map = U.smooth((t - 0.55) / 0.45);
              p.group(map, () => graticule(p));
              for (let i = 0; i < N; i++) {
                const q = E.people[i], xy = pos(i), on = !sel || q.code === sel;
                p.dot(xy[0], xy[1], { color: I.color[q.code], r: on && sel ? 3.4 : 2.6, ring: 0, glow: false, alpha: on ? 0.95 : 0.22 });
              }
              p.group(map, () => I.codes.forEach(code => {
                const [x, y] = I.cen[code], on = !sel || code === sel;
                p.label(I.names[code], x, y, { size: 11.5, align: 'center', dy: -13, color: on ? c.ink : c.muted, bg: true, alpha: on ? 0.92 : 0.4 });
              }));
              if (t < 0.35) p.labelPx('一团点：电脑还不知道谁来自哪里', p.W / 2, 22, { align: 'center', size: 12, color: c.muted, alpha: 1 - t / 0.35 });
            },
          });
          p.pointer({
            down(x, y) {
              let best = null, bd = 1e18;
              for (let i = 0; i < N; i++) { const q = pos(i), d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < bd) { bd = d; best = E.people[i].code; } }
              const px = Math.sqrt(bd) / (p.v.xmax - p.v.xmin) * p.W;
              sel = px < 16 && best !== sel ? best : null;
              upd();
            },
          });
          const pb = W.playBtn(on => { playing = on; if (on && t >= 1) t = 0; wait = 0; }, { playing, small: true, label: '再长一次' });
          const sl = W.slider({ label: '长成地图', min: 0, max: 1, step: 0.01, value: t, fmt: v => Math.round(v * 100) + '%', onInput: v => { t = v; playing = false; pb.playing = false; upd(); } });
          F.controls.append(pb, sl);
          F.setCaption('示意：点的终点是示意数据里每个人的来源地，这里只是把点挪过去，**没有做任何计算**。点一下某个点，单独看它所在的国家。');
          const ro = W.readouts(fig);
          const rN = W.readout('示意人数', { parent: ro, value: N + ' 人' });
          const rC = W.readout('选中的国家', { parent: ro });
          W.readout('论文的数据', { parent: ro, value: '1387 人 × 19.7 万位点' });
          function upd() {
            rC.set(sel ? I.names[sel] + ' · ' + I.count[sel] + ' 人' : '—（点一个点）');
            rN.set(N + ' 人');
            p.request();
          }
          upd();
          U.loop(dt => {
            if (!playing || !dt) return;
            if (wait > 0) { wait -= dt; return; }
            t = Math.min(1, t + dt / 5.5);
            sl.value = t;
            if (t >= 1) { playing = false; pb.playing = false; }
            p.request();
          });
        },
      },

      /* ================= 2 探索（关卡）：一张大表 ================= */
      {
        id: 'table', kind: 'play', title: '一张大表', gate: true,
        render(body, ctx) {
          const I = info(), E = I.E, N = E.n, M = E.m;
          /* ---- 上节：热图 ---- */
          const A = L.split(body);
          U.paras(A.text, [
            '右边就是这样一张表，只是小得多：**每一行是一个人，每一列是一个位点**。格子越亮，这个人在这个位点上的"少见字母"越多（0、1、2）。',
            '这是本卷的**示意数据**：426 个人、600 个位点，按真实论文的结构生成——住得越近的人，基因频率越接近。它不是论文的真实数据，规模也只有真实数据的几百分之一。',
            '看得出规律吗？先是打乱的顺序；再把行**按国家排好**（从西南到东北），看看会不会出现明暗分层。把鼠标放在表上，可以读出每一格。',
          ]);
          W.callout(A.text, { kind: 'think', title: '想一想', text: '如果某个位点在南欧多是 2、在北欧多是 0，按国家排好以后，那一列应该是什么样子？你在图里看到这样的列了吗？' });

          const SH = LA.rng(31415), perm = U.range(N);
          for (let i = N - 1; i > 0; i--) { const j = Math.floor(SH() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
          const sw = code => I.cen[code][0] * 0.8 + I.cen[code][1];
          const byGeo = U.range(N).sort((a, b) => (sw(E.people[a].code) - sw(E.people[b].code)) || (a - b));
          let order = 'shuffle', hover = null;
          const off = document.createElement('canvas'); off.width = M; off.height = N;
          let offKey = '';
          const rows = () => (order === 'shuffle' ? perm : byGeo);
          function paintOff() {
            const c = C(), key = order + c.gold + c.panel;
            if (key === offKey) return;
            offKey = key;
            const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
            const g = /^#[0-9a-f]{6}$/i.test(c.gold) ? hex(c.gold) : [230, 180, 80], b = /^#[0-9a-f]{6}$/i.test(c.panel) ? hex(c.panel) : [20, 22, 28];
            const shade = [0.06, 0.42, 1].map(k => b.map((v, i) => Math.round(v + (g[i] - v) * k)));
            const ctx2 = off.getContext('2d'), im = ctx2.createImageData(M, N), R0 = rows();
            for (let r = 0; r < N; r++) {
              const G = E.G[R0[r]];
              for (let l = 0; l < M; l++) { const s = shade[G[l]], o = (r * M + l) * 4; im.data[o] = s[0]; im.data[o + 1] = s[1]; im.data[o + 2] = s[2]; im.data[o + 3] = 255; }
            }
            ctx2.putImageData(im, 0, 0);
          }
          const box = p => { const left = order === 'geo' ? 58 : 14; return { x0: left, y0: 20, w: p.W - left - 12, h: p.H - 34 }; };
          const FA = W.figure(A.fig, { title: '示意数据：426 人 × 600 个位点', legend: [['gold', '亮 = 2 · 中 = 1 · 暗 = 0']] });
          const pa = new Plot(FA.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), B = box(p);
              paintOff();
              p.px(g => { g.imageSmoothingEnabled = true; g.drawImage(off, B.x0, B.y0, B.w, B.h); });
              p.labelPx('位点 1', B.x0, 10, { size: 10.5, color: c.muted });
              p.labelPx('位点 600', B.x0 + B.w, 10, { size: 10.5, color: c.muted, align: 'right' });
              p.labelPx(order === 'geo' ? '按国家排（西南 → 东北）' : '426 个人（打乱顺序）', B.x0 + B.w / 2, p.H - 7, { size: 10.5, color: c.muted, align: 'center' });
              if (order === 'geo') {
                // 左边一条按国家着色的色带，够高的段落标上国名
                let r = 0;
                const R0 = rows();
                while (r < N) {
                  const code = E.people[R0[r]].code; let r2 = r;
                  while (r2 < N && E.people[R0[r2]].code === code) r2++;
                  const y1 = B.y0 + r / N * B.h, y2 = B.y0 + r2 / N * B.h;
                  p.px(g => { g.fillStyle = I.color[code]; g.globalAlpha = 0.85; g.fillRect(B.x0 - 8, y1, 5, Math.max(1, y2 - y1 - 0.6)); });
                  if (y2 - y1 >= 10.5) p.labelPx(I.names[code], B.x0 - 12, (y1 + y2) / 2, { size: 10, color: c.ink2, align: 'right' });
                  r = r2;
                }
              }
              if (hover) {
                const [r, l] = hover, y = B.y0 + (r + 0.5) / N * B.h, x = B.x0 + (l + 0.5) / M * B.w;
                p.px(g => { g.strokeStyle = c.ink; g.globalAlpha = 0.55; g.lineWidth = 1; g.strokeRect(B.x0 - 0.5, y - 1.5, B.w + 1, 3); g.strokeRect(x - 1.5, B.y0 - 0.5, 3, B.h + 1); });
              }
            },
          });
          pa.pointer({
            move(x, y) {
              const B = box(pa), px = pa.X(x), py = pa.Y(y);
              const l = Math.floor((px - B.x0) / B.w * M), r = Math.floor((py - B.y0) / B.h * N);
              const nh = l >= 0 && l < M && r >= 0 && r < N ? [r, l] : null;
              if (String(nh) !== String(hover)) { hover = nh; updA(); }
            },
            leave() { hover = null; updA(); },
          });
          const segA = W.seg([{ label: '打乱顺序', value: 'shuffle' }, { label: '按国家排', value: 'geo' }], { value: order, onChange: v => { order = v; updA(); } });
          FA.controls.append(segA);
          FA.setCaption('每一格一个人、一个位点。颜色深浅只有三种：0、1、2。');
          const roA = W.readouts(A.fig);
          const rWho = W.readout('这一行', { parent: roA });
          const rLoc = W.readout('这一列', { parent: roA });
          const rVal = W.readout('格子里的数', { parent: roA, color: 'gold' });
          function updA() {
            if (hover) {
              const q = E.people[rows()[hover[0]]];
              rWho.set('第 ' + (rows()[hover[0]] + 1) + ' 人 · ' + q.cn);
              rLoc.set('位点 ' + (hover[1] + 1));
              rVal.set(String(E.G[rows()[hover[0]]][hover[1]]));
            } else { rWho.set('—'); rLoc.set('—'); rVal.set('—'); }
            pa.request();
          }
          updA();

          /* ---- 下节：任挑两个位点 ---- */
          const B = L.split(body);
          L.h(B.text, '挑两列看看');
          U.paras(B.text, [
            '一列看不出，两列放在一起呢？在右边挑两个位点：每个人画一个点，**横坐标**是他在位点 A 上的数，**纵坐标**是位点 B 上的数（加了一点抖动，免得点叠成九个点）。点的颜色是国家。',
            '多换几组试试：有没有哪一组，能把南欧和北欧、西欧和东欧分开？',
          ]);
          const JR = LA.rng(2008), jit = E.people.map(() => [(JR() - 0.5) * 0.62, (JR() - 0.5) * 0.62]);
          let la = 17, lb = 342;
          const seen = new Set(), told = { v: !!ctx.done };
          const FB = W.figure(B.fig, { title: '两个位点，一张散点图', legend: [['gold', '一个人'], ['ink', '颜色 = 国家（只是标签）']] });
          const pb = new Plot(FB.body, {
            xmin: -0.75, xmax: 2.75, ymin: -0.65, ymax: 2.7, equal: false, grid: false, axes: false, height: 300,
            draw(p) {
              const c = C();
              for (let k = 0; k <= 2; k++) {
                p.label(String(k), k, -0.55, { size: 12, color: c.muted, align: 'center', num: true });
                p.label(String(k), -0.66, k, { size: 12, color: c.muted, align: 'center', num: true });
              }
              [0.5, 1.5].forEach(v => { p.seg(v, -0.45, v, 2.55, { color: c.grid, width: 1, glow: false }); p.seg(-0.5, v, 2.55, v, { color: c.grid, width: 1, glow: false }); });
              p.label('位点 A →', 2.7, -0.55, { size: 11, color: c.muted, align: 'right' });
              p.label('位点 B ↑', -0.5, 2.62, { size: 11, color: c.muted });
              for (let i = 0; i < N; i++) {
                const g = E.G[i];
                p.dot(g[la] + jit[i][0], g[lb] + jit[i][1], { color: I.color[E.people[i].code], r: 2.6, ring: 0, glow: false, alpha: 0.85 });
              }
            },
          });
          const sA = W.slider({ label: '位点 A', min: 1, max: M, step: 1, value: la + 1, fmt: v => String(Math.round(v)), onInput: v => { la = Math.round(v) - 1; updB(false); }, onChange: () => updB(true) });
          const sB = W.slider({ label: '位点 B', min: 1, max: M, step: 1, value: lb + 1, fmt: v => String(Math.round(v)), onInput: v => { lb = Math.round(v) - 1; updB(false); }, onChange: () => updB(true) });
          const rnd = W.btn('随机换一组', () => {
            la = Math.floor(Math.random() * M); do { lb = Math.floor(Math.random() * M); } while (lb === la);
            sA.value = la + 1; sB.value = lb + 1; updB(true);
          }, { small: true, icon: 'refresh' });
          FB.controls.append(sA, sB, rnd);
          FB.setCaption('九个格子对应 (0,0)、(0,1)……(2,2) 九种组合。');
          const roB = W.readouts(B.fig);
          const rPair = W.readout('这一组', { parent: roB, color: 'gold' });
          const rTry = W.readout('试过', { parent: roB });
          const rMix = W.readout('最拥挤的一格里有几个国家', { parent: roB });
          function updB(count) {
            if (count) seen.add(la + '-' + lb);
            rPair.set('位点 ' + (la + 1) + ' × 位点 ' + (lb + 1));
            rTry.set(Math.min(seen.size, 3) + ' / 3 组' + (seen.size >= 3 ? ' ✓' : ''));
            const cell = {};
            for (let i = 0; i < N; i++) { const k = E.G[i][la] * 3 + E.G[i][lb]; (cell[k] = cell[k] || new Set()).add(E.people[i].code); }
            let big = null, bn = -1;
            const cnt = {}; for (let i = 0; i < N; i++) { const k = E.G[i][la] * 3 + E.G[i][lb]; cnt[k] = (cnt[k] || 0) + 1; }
            Object.keys(cnt).forEach(k => { if (cnt[k] > bn) { bn = cnt[k]; big = k; } });
            rMix.set(big != null ? cell[big].size + ' / 21 个' : '—');
            pb.request();
            if (seen.size >= 3) {
              ctx.complete();
              if (!told.v) {
                told.v = true;
                more(ctx, B.text, [
                  '换了三组，结果都差不多：**九个格子里，每一格都混着各国的人**。单看一个、两个位点，看不出谁来自哪里。',
                  '原因是：每个位点只带着**一丝丝**地理信息——在某个方向上，"少见字母"的比例平缓地多一点或少一点——又被大量的偶然淹没了。',
                  '地理藏在**几百个位点一起**的变化里。要找的不是某一个位点，而是**位点的组合方向**：给每个位点一个权重，把一个人的 600 个数按权重加起来，得到的那一个新坐标，才可能是"东西"或者"南北"。',
                  '权重怎么定？这正是整卷要回答的问题。',
                ]);
              }
            }
          }
          updB(false);
        },
      },

      /* ================= 3 讲解：600 维里的一个点 ================= */
      {
        id: 'dims', kind: 'lesson', title: '600 维里的一个点',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const I = info(), E = I.E, N = E.n;
          W.why(text, {
            title: '为什么要换一种看法',
            text: '一张 426 × 600 的表，用眼睛一格一格地看，看不出东西。换一种看法：**把每个人当成一个点**，整张表就是一团点。',
          });
          const v0 = E.G[0];
          U.paras(text, [
            '平面上的点有 2 个坐标，空间里的点有 3 个。示意数据里的每个人有 600 个数，就是 **600 维空间**里的一个点。例如第 1 个人（' + E.people[0].cn + '）：',
          ]);
          text.appendChild(el('p', { class: 'z3d-vec', text: '(' + v0.slice(0, 18).join(', ') + ', …)　共 600 个数' }));
          U.paras(text, [
            '论文里的每个人，则是约 **20 万维**空间里的一个点。',
            '600 维画不出来，可计算并不在乎：两点之间的距离仍然是"对应坐标相减、平方、相加、再开方"，和卷一第一章的勾股定理一样，只是加 600 项。',
            '我们的眼睛只能看平面，所以问题变成：**从哪个方向看**这团点。就像手影：同一只手，灯从不同方向照来，墙上的影子完全不同。从有的方向看只是一团乱；换一个方向，也许就看出了形状。',
            '右边是一团**三维**的示意点：每个人的来源地被藏在一张斜放的"纸"上，再加了一点噪声。拖动画面转一转，找一个能看出地图的方向。',
          ]);

          // 示意：把每个人的来源地放在斜放的平面上，加一点垂直于平面的噪声
          const Y0 = 0.95, P0 = 1.12;
          const e1 = [Math.cos(Y0), -Math.sin(Y0), 0];
          const e2 = [Math.sin(Y0) * Math.sin(P0), Math.cos(Y0) * Math.sin(P0), Math.cos(P0)];
          const e3 = [-Math.sin(Y0) * Math.cos(P0), -Math.cos(Y0) * Math.cos(P0), Math.sin(P0)];
          const NR = LA.rng(600);
          const pts = E.people.map(q => {
            const u = (q.p[0] - I.mid[0]) / 620, v = (q.p[1] - I.mid[1]) / 620, w = LA.gauss(NR) * 0.42;
            return [0, 1, 2].map(k => u * e1[k] + v * e2[k] + w * e3[k]);
          });
          const mean = [0, 1, 2].map(k => pts.reduce((s, q) => s + q[k], 0) / N);
          pts.forEach(q => { for (let k = 0; k < 3; k++) q[k] -= mean[k]; });
          const tot = pts.reduce((s, q) => s + q[0] * q[0] + q[1] * q[1] + q[2] * q[2], 0) / N;
          const view = { yaw: -0.55, pitch: 0.12 };
          const spread = () => {
            const sx = [Math.cos(view.yaw), -Math.sin(view.yaw), 0], su = [Math.sin(view.yaw) * Math.sin(view.pitch), Math.cos(view.yaw) * Math.sin(view.pitch), Math.cos(view.pitch)];
            let s = 0; pts.forEach(q => { const a = LA.dot(q, sx), b = LA.dot(q, su); s += a * a + b * b; });
            return s / N / tot;
          };
          const best = (() => { const sv = view.yaw, sp = view.pitch; view.yaw = Y0; view.pitch = P0; const b = spread(); view.yaw = sv; view.pitch = sp; return b; })();
          let anim = null, told = false;
          const F = W.figure(fig, { title: '三维示意：从哪个方向看？', legend: [['gold', '一个人'], ['ink', '颜色 = 国家（只是标签）']] });
          const p = new Plot(F.body, {
            height: 360, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 2.25 });
              LA.axes3(p, cam, { len: 2.1, labels: ['', '', ''], alpha: 0.28 });
              const order = pts.map((q, i) => [cam.P(q[0], q[1], q[2])[2], i]).sort((a, b) => a[0] - b[0]);
              order.forEach(([, i]) => { const q = pts[i]; LA.dot3(p, cam, q[0], q[1], q[2], { color: I.color[E.people[i].code], r: 2.6, ring: 0, glow: false, alpha: 0.9 }); });
              const s = spread() / best;
              if (s > 0.985) p.labelPx('看出来了：这就是"地图"的方向', p.W / 2, 22, { align: 'center', size: 12.5, color: c.gold, bg: true });
              else p.labelPx('拖动画面，转一转', p.W / 2, 22, { align: 'center', size: 12, color: c.muted });
            },
          });
          LA.orbit(p, view, { minPitch: -0.3, maxPitch: 1.5, onChange: () => { anim = null; upd(); } });
          const goBest = W.btn('提示：转到最好的方向', () => {
            const from = { yaw: view.yaw, pitch: view.pitch };
            let dy = Y0 - from.yaw; dy = ((dy + Math.PI) % TAU + TAU) % TAU - Math.PI;
            anim = { t: 0, from, dy, dp: P0 - from.pitch };
          }, { small: true, icon: 'hint', kind: 'quiet' });
          const reset = W.btn('复位', () => { anim = null; view.yaw = -0.55; view.pitch = 0.12; upd(); }, { small: true, kind: 'quiet', icon: 'undo' });
          F.controls.append(el('div', { class: 'btn-row' }, goBest, reset));
          F.setCaption('示意数据：点的位置由来源地加噪声构造，不是从基因算出来的。读数"影子铺开的程度"：屏幕上两个方向的方差之和占全部方差的比例（方差第五章细讲）。');
          const ro = W.readouts(fig);
          const rS = W.readout('影子铺开的程度', { parent: ro, color: 'gold' });
          const rV = W.readout('看的方向', { parent: ro });
          function upd() {
            const s = spread();
            rS.set(U.fmt(s * 100, 1, { fixed: true }) + '%' + (s / best > 0.985 ? ' ✓' : ''));
            rV.set('方位 ' + Math.round(((view.yaw * 180 / Math.PI) % 360 + 360) % 360) + '° · 俯仰 ' + Math.round(view.pitch * 180 / Math.PI) + '°');
            p.request();
            if (!told && s / best > 0.985) {
              told = true;
              more(ctx, text, [
                '找到了。这时屏幕上的"影子"**铺得最开**：两个方向上的散布加起来最大，地图完整地摊在眼前；其余的方向上只剩噪声。',
                '600 维、20 万维里也是这样，只是没法用手去转。我们要让电脑自己算出"影子铺得最开"的那两个方向——第八章，它会在浏览器里不到一秒就把它们找出来。',
              ]);
            }
          }
          upd();
          U.loop(dt => {
            if (!anim || !dt) return;
            anim.t = Math.min(1, anim.t + dt / 1.6);
            const k = U.smoother(anim.t);
            view.yaw = anim.from.yaw + anim.dy * k; view.pitch = anim.from.pitch + anim.dp * k;
            if (anim.t >= 1) anim = null;
            upd();
          });
        },
      },

      /* ================= 4 叙事：路线图 ================= */
      {
        id: 'route', kind: 'story', title: '路线图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '把序章连起来：每个人是高维空间里的一个点；单看一两个坐标是一团乱；地理藏在**某几个组合方向**里。要做的是两件事：找出数据**最伸展**的方向，再把每个人**投影**到这些方向上。',
            '一路上要拿到的工具：',
          ]);
          L.ul(text, [
            '**两个人有多像**：内积、长度与夹角（第一章）；',
            '**压到低维**：投影，误差和子空间垂直（第二章）；',
            '**最贴近**：最小二乘（第三章）；',
            '**互相垂直的坐标轴**：正交基与施密特正交化（第四章）；',
            '**数据云的主轴**：协方差矩阵与谱定理（第五章）；',
            '**最伸展的方向**：奇异值分解（第六、七章）；',
            '最后，主成分分析加一次旋转，基因画出地图（第八章）。',
          ]);
          U.paras(text, [
            '第二张图是一个预告：拖动蓝色直线上的手柄，让点的"影子"在线上铺得最开。整卷做的，就是在几百维里自动做这件事。',
          ]);
          const take = el('div', { class: 'btn-row' }, W.btn('收下「终极问题」卡', () => { ctx.award('c0-q'); }, { kind: 'primary', small: true, icon: 'cards' }));
          text.appendChild(take);
          Book.quest(fig, { upTo: 'dna', title: '八块拼图' });

          /* 预告：转动一条直线，找最伸展的方向 */
          const R = LA.rng(16), TH = 0.5, NP = 46;
          const pts = Array.from({ length: NP }, () => { const a = LA.gauss(R) * 1.25, b = LA.gauss(R) * 0.42; return [a * Math.cos(TH) - b * Math.sin(TH), a * Math.sin(TH) + b * Math.cos(TH)]; });
          const mx = pts.reduce((s, q) => s + q[0], 0) / NP, my = pts.reduce((s, q) => s + q[1], 0) / NP;
          pts.forEach(q => { q[0] -= mx; q[1] -= my; });
          let sxx = 0, sxy = 0, syy = 0; pts.forEach(([x, y]) => { sxx += x * x; sxy += x * y; syy += y * y; });
          const bestA = 0.5 * Math.atan2(2 * sxy, sxx - syy), totV = (sxx + syy) / NP;
          let ang = bestA + 1.25;
          const varAt = a => { const d = [Math.cos(a), Math.sin(a)]; return pts.reduce((s, q) => s + (q[0] * d[0] + q[1] * d[1]) ** 2, 0) / NP; };
          const F = W.figure(fig, { title: '预告：最伸展的方向', legend: [['gold', '数据'], ['blue', '方向'], ['violet', '影子（投影）'], ['accent', '误差']] });
          const p = new Plot(F.body, {
            xmin: -3.3, xmax: 3.3, ymin: -2, ymax: 2, equal: true, grid: false, axes: false, height: 230,
            draw(p) {
              const c = C(), d = [Math.cos(ang), Math.sin(ang)];
              p.seg(-6 * d[0], -6 * d[1], 6 * d[0], 6 * d[1], { color: c.blue, width: 2 });
              pts.forEach(q => {
                const s = q[0] * d[0] + q[1] * d[1], pr = [s * d[0], s * d[1]];
                p.seg(q[0], q[1], pr[0], pr[1], { color: c.accent, width: 1, alpha: 0.5, glow: false });
                p.dot(pr[0], pr[1], { color: c.violet, r: 2.2, ring: 0, glow: false, alpha: 0.9 });
                p.dot(q[0], q[1], { color: c.gold, r: 3, ring: 0, glow: false });
              });
            },
          });
          p.handle({ get: () => [2.4 * Math.cos(ang), 2.4 * Math.sin(ang)], set: (x, y) => { ang = Math.atan2(y, x); upd(); }, color: 'blue' });
          F.setCaption('拖动蓝点转动直线。朱色的误差线越短，紫色的影子铺得越开——这两件事其实是同一件事（第二章、第五章）。');
          const ro = W.readouts(fig);
          const rV = W.readout('影子铺开的程度', { parent: ro, color: 'violet' });
          const rE = W.readout('误差的平方和占', { parent: ro, color: 'accent' });
          function upd() {
            const v = varAt(ang) / totV;
            const near = Math.abs(Math.sin(ang - bestA)) < 0.035;
            rV.set(U.fmt(v * 100, 1, { fixed: true }) + '%' + (near ? ' · 最大 ✓' : ''));
            rE.set(U.fmt((1 - v) * 100, 1, { fixed: true }) + '%');
            p.request();
          }
          upd();
        },
      },
    ],
  });
})();
