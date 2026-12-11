/* =========================================================
   《纵横》卷二 · 第三章 找出 λ（特征值与特征方程）
   ---------------------------------------------------------
   幕表：
    1 secular     叙事             行星会不会失控
    2 detzero     讲解             行列式等于 0 的时刻              → 卡 b3-char
    ＋ 长镜头「行列式等于 0 的时刻」插在 detzero 之后（js/v2/films/f3-chareq.js）
    4 trdet       讲解             只看迹和行列式                   → 卡 b3-trdet
    5 cubic       讲解             3×3：三次方程（两节：曲线 · 空间里的特征方向）
    6 charn       讲解             n×n 的特征多项式（两节：次数、迹与行列式 · 分块三角）→ 卡 b3-charn　〔增补〕
    7 companion   讲解             每个多项式都是特征多项式（伴随矩阵）→ 卡 b3-charn　〔增补〕
    8 multiplicity 讲解            代数重数与几何重数（ε 滑块）       → 卡 b3-mult　〔增补〕
    9 stochastic  讲解             每列和为 1（两节：压扁 · 网页排名）→ 卡 b3-stoch
   10 maser       应用 · 量子物理  氨分子的两个能级
   11 huckel      应用 · 化学      苯为什么格外稳定
   12 r0          应用 · 流行病学  一个病人传染几个人
   13 gersh       高观点           不解方程，先圈出特征值
   14 abel        高观点           五次以上没有公式，那怎么算？（两节：QR 算法 · 舒尔定理）→ 卡 b3-qr　〔增补〕
   15 fromtrace   趣题             只给迹和行列式
   16 quiz        挑战（3 星）     特征值练习（6 题，含分块三角）
   17 milestone   收获             里程碑：先找出 λ
   色彩：î / 第一列 绿，ĵ / 第二列 朱；输入 x 金（也用于正在扫描的 λ），输出 Ax 紫；
         特征方向、特征值、排名向量 蓝；被压扁的像（所有输出所在的直线）紫；面积为负（翻面）朱。
   增补（n×n 特征多项式、伴随矩阵、重数、QR 算法与舒尔定理）的规格见 zongheng/SPEC-v2-plus.md；
   本文件自带 QR 分解（格拉姆—施密特）、QR 算法与带位移的复数 QR 算法（eigQR），不依赖共用代码。
   规格见 zongheng/SPEC-v2.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'b3-char', chapter: 'chareq', name: '特征方程', formula: '\\det(A-\\lambda I)=0', desc: '$A\\vec v=\\lambda\\vec v$ 有非零解，当且仅当 $A-\\lambda I$ 把平面压扁。先解这个方程求出 $\\lambda$，再回头解 $(A-\\lambda I)\\vec v=\\vec 0$ 求出方向。' });
  Book.card({ id: 'b3-trdet', chapter: 'chareq', name: '迹与行列式', formula: '\\lambda_1+\\lambda_2=\\operatorname{tr}A,\\ \\ \\lambda_1\\lambda_2=\\det A', desc: '2×2 的特征方程是 $\\lambda^2-\\operatorname{tr}A\\,\\lambda+\\det A=0$。$\\operatorname{tr}^2<4\\det$ 时没有实根：矩阵把每个方向都转开。' });
  Book.card({ id: 'b3-stoch', chapter: 'chareq', name: '每列和为 1', formula: '\\textstyle\\sum_i m_{ij}=1\\ \\Rightarrow\\ \\det(M-I)=0', desc: '每列和为 1 的矩阵不改变分量之和，$M-I$ 把一切送进"分量和为 0"的平面——压扁了。所以特征值 1 一定存在：网页排名一定存在。' });
  Book.card({ id: 'b3-charn', chapter: 'chareq', name: 'n 次特征多项式', formula: '\\textstyle\\sum\\lambda_i=\\operatorname{tr}A,\\ \\ \\prod\\lambda_i=\\det A', desc: '$p_A(\\lambda)=\\det(A-\\lambda I)$ 是 $n$ 次多项式，首项 $(-1)^n\\lambda^n$。在复数范围内计重数，特征值之和是迹、之积是行列式。分块三角矩阵的特征值 = 各对角块的特征值。' });
  Book.card({ id: 'b3-mult', chapter: 'chareq', name: '两种重数', formula: '1\\le m_g(\\lambda)\\le m_a(\\lambda)', desc: '代数重数 $m_a$：$(\\lambda_0-\\lambda)$ 在特征多项式里出现几次；几何重数 $m_g=n-\\operatorname{rank}(A-\\lambda_0 I)$：特征方向张成几维。$\\begin{bmatrix}2&1\\\\0&2\\end{bmatrix}$ 是 2 与 1，$2I$ 是 2 与 2。' });
  Book.card({ id: 'b3-qr', chapter: 'chareq', name: 'QR 算法', formula: 'A_{k+1}=R_kQ_k=Q_k^{\\mathsf T}A_kQ_k', desc: '五次以上没有求根公式（阿贝尔，1824），特征值只能数值计算。QR 算法每步都是相似变换，特征值不变；对角线以下逐渐趋于 0，逼近舒尔（1909）的三角形。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z2-chareq')) {
    document.head.appendChild(el('style', { id: 'css-z2-chareq', text: [
      '.ce-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 15px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.ce-eq .katex { font-size: 1.02em; }',
      '.ce-q .num-input { margin: .2em 0 .4em; }',
      '.ce-q .quiz-opt .katex { font-size: .98em; }',
      '.ce-lg .lg.c-muted { --c: var(--muted); }',
      '.ce-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding: 10px 12px 2px; }',
      '.ce-row > .ce-grow { flex: 1 1 200px; min-width: 0; }',
      '.ce-mi { position: relative; display: inline-grid; grid-template-columns: repeat(4, 46px); gap: 5px 6px; padding: 4px 10px; }',
      '.ce-mi::before, .ce-mi::after { content: ""; position: absolute; top: 0; bottom: 0; width: 6px; border: 1.5px solid var(--ink-2); }',
      '.ce-mi::before { left: 0; border-right: 0; border-radius: 3px 0 0 3px; }',
      '.ce-mi::after { right: 0; border-left: 0; border-radius: 0 3px 3px 0; }',
      '.ce-mi input, .ce-ci input { width: 46px; padding: 5px 2px; border: 1px solid var(--rule); border-radius: 7px; background: var(--panel); color: var(--ink); font: 600 14px/1.2 var(--mono); text-align: center; outline: none; transition: border-color .2s, box-shadow .2s; }',
      '.ce-mi input:focus, .ce-ci input:focus { border-color: var(--gold); box-shadow: 0 0 0 3px var(--gold-soft); }',
      '.ce-mi input.bad, .ce-ci input.bad { border-color: var(--accent); }',
      '.ce-ci { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 4px; padding: 10px 12px 0; font-size: 15px; color: var(--ink); }',
      '.ce-ci input { width: 50px; }',
      '.ce-cm { padding: 0 4px; font-size: 13.5px; color: var(--ink); overflow-x: auto; max-width: 100%; }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const I2 = () => [[1, 0], [0, 1]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const tr2 = M => M[0][0] + M[1][1];
  /** A − λI */
  const subL = (A, l) => A.map((r, i) => r.map((v, j) => v - (i === j ? l : 0)));
  const fx = (v, d = 2) => U.fmt(v, d, { fixed: true });
  const tn = (v, d = 2) => LA.texNum(v, { dec: d });
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  /** 一条细栏：放在图框的控件之上，显示实时算式 */
  function eqStrip(F) { const e = el('div', { class: 'ce-eq' }); F.el.insertBefore(e, F.controls); return e; }
  /** λ² − tλ + d 的 TeX */
  function quadTex(t, d, dec = 2, v = '\\lambda') {
    let s = v + '^2';
    if (Math.abs(t) > 1e-9) s += (t > 0 ? '-' : '+') + (Math.abs(Math.abs(t) - 1) < 1e-9 ? '' : tn(Math.abs(t), dec)) + v;
    if (Math.abs(d) > 1e-9) s += (d > 0 ? '+' : '-') + tn(Math.abs(d), dec);
    return s;
  }
  /** λ² − tλ + d = 0 的实根（从大到小）；没有实根时返回 [] */
  function quadRoots(t, d) {
    const D = t * t - 4 * d;
    if (D < -1e-12) return [];
    const s = Math.sqrt(Math.max(0, D));
    return [(t + s) / 2, (t - s) / 2];
  }
  /** 2×2 奇异矩阵的零空间方向（单位向量）；零矩阵返回 null */
  function nullDir(M) {
    const r0 = Math.hypot(M[0][0], M[0][1]), r1 = Math.hypot(M[1][0], M[1][1]);
    if (Math.max(r0, r1) < 1e-9) return null;
    const r = r0 >= r1 ? M[0] : M[1], L = Math.hypot(r[0], r[1]);
    return [r[1] / L, -r[0] / L];
  }
  /** 2×2 奇异矩阵的像所在的直线方向（取较长的一列） */
  function imageDir(M) {
    const a = [M[0][0], M[1][0]], b = [M[0][1], M[1][1]];
    const v = Math.hypot(a[0], a[1]) >= Math.hypot(b[0], b[1]) ? a : b, L = Math.hypot(v[0], v[1]);
    return L < 1e-9 ? null : [v[0] / L, v[1] / L];
  }
  /** 穿过原点、方向 v 的整条直线 */
  const fullLine = (p, v, R, o) => p.seg(-v[0] * R, -v[1] * R, v[0] * R, v[1] * R, o);
  const unit = v => { const n = LA.norm(v) || 1; return v.map(x => x / n); };
  /** 绕单位轴 ax 转 t 弧度（罗德里格斯公式） */
  function rotAxis(ax, t) {
    const [x, y, z] = ax, c = Math.cos(t), s = Math.sin(t), k = 1 - c;
    return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
  }
  /** 一个特征值的显示 */
  const lamStr = l => U.fmt(l, 2);

  /* ---------- 增补用的小工具：n 阶特征多项式、复数、QR 分解与 QR 算法 ---------- */
  /** p(λ) = det(A − λI) 的系数，从 λⁿ 起（LA.charPoly 给的是 det(λI − A)，差一个 (−1)ⁿ） */
  const pCoef = A => { const s = A.length % 2 ? -1 : 1; return LA.charPoly(A).map(v => s * v); };
  const polyAt = (c, x) => c.reduce((s, v) => s * x + v, 0);
  /** 多项式 c[0]λⁿ + … + c[n] 的 TeX */
  function polyTex(c, dec = 2, v = '\\lambda') {
    const n = c.length - 1;
    let s = '';
    c.forEach((a, k) => {
      const e = n - k;
      if (Math.abs(a) < 1e-9) return;
      const mag = Math.abs(a), one = Math.abs(mag - 1) < 1e-9 && e > 0;
      s += (a < 0 ? '-' : (s ? '+' : '')) + (one ? '' : tn(mag, dec)) + (e > 1 ? v + '^{' + e + '}' : e === 1 ? v : '');
    });
    return s || '0';
  }
  /** 复数 [re, im] 的显示：实数照常，非实数写成 a ± bi（共轭的一对只写一次） */
  const cStr = (z, d = 2) => (Math.abs(z[1]) < 1e-9 ? U.fmt(z[0], d)
    : (Math.abs(z[0]) < 0.5 * Math.pow(10, -d) ? '' : U.fmt(z[0], d) + ' ') + '± ' + U.fmt(Math.abs(z[1]), d) + 'i');
  /** 特征值列表：实根从大到小，复根成对写成 a ± bi */
  function eigStr(zs, d = 2) {
    const re = zs.filter(z => Math.abs(z[1]) < 1e-9).map(z => z[0]).sort((a, b) => b - a);
    const cx = zs.filter(z => z[1] > 1e-9).sort((a, b) => b[0] - a[0]);
    return re.map(x => U.fmt(x, d)).concat(cx.map(z => cStr(z, d))).join(', ');
  }
  const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]], csub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cabs = a => Math.hypot(a[0], a[1]), conj = a => [a[0], -a[1]];
  const csqrt = a => { const r = cabs(a); const re = Math.sqrt((r + a[0]) / 2); let im = Math.sqrt(Math.max(0, (r - a[0]) / 2)); if (a[1] < 0) im = -im; return [re, im]; };
  const cprod = zs => zs.reduce((s, z) => cmul(s, z), [1, 0]);
  /**
   * QR 分解（格拉姆—施密特，每一列正交化两遍以保精度）：A = QR，Q 的列两两垂直、长度为 1，R 上三角。
   * 某一列落进前面各列的张成时（A 奇异），R 的对角元记 0，Q 补一个与前面都垂直的单位向量。
   */
  function qrGS(A) {
    const n = A.length, R = A.map(r => r.map(() => 0)), qs = [];
    const orth = v => { for (let pass = 0; pass < 2; pass++) for (const q of qs) { const d = LA.dot(q, v); v = v.map((x, i) => x - d * q[i]); } return v; };
    for (let j = 0; j < n; j++) {
      const a = A.map(r => r[j]);
      let v = a.slice();
      for (let pass = 0; pass < 2; pass++) qs.forEach((q, k) => { const d = LA.dot(q, v); R[k][j] += d; v = v.map((x, i) => x - d * q[i]); });
      const L = LA.norm(v);
      if (L > 1e-12 * (1 + LA.norm(a))) { R[j][j] = L; v = v.map(x => x / L); }
      else {
        R[j][j] = 0;
        for (let e = 0; e < n; e++) { const w = orth(a.map((_, i) => (i === e ? 1 : 0))), Lw = LA.norm(w); if (Lw > 0.5) { v = w.map(x => x / Lw); break; } }
      }
      qs.push(v);
    }
    return { Q: A.map((_, i) => qs.map(q => q[i])), R };
  }
  /** QR 算法的一步：A = QR → RQ */
  const qrStep = A => { const { Q, R } = qrGS(A); return LA.mul(R, Q); };
  /**
   * 实际用的 QR 算法：复数运算、威尔金森位移、逐个收缩（右下角的数小到可以忽略，就摘下一个特征值）。
   * 返回全部特征值 [re, im]。只给本章的小矩阵用。
   */
  function eigQR(A0) {
    const M = A0.map(r => r.map(v => [v, 0])), out = [];
    let m = A0.length, it = 0;
    while (m > 0) {
      if (m === 1) { out.push(M[0][0]); break; }
      const a = m - 1, b = m - 2, sub = cabs(M[a][b]), sc = cabs(M[a][a]) + cabs(M[b][b]) || 1;
      if (sub < 1e-14 * sc || it > 300) { out.push(M[a][a]); m--; it = 0; continue; }
      it++;
      // 位移：右下角 2×2 的两个特征值中离 M[a][a] 近的那个；每 10 步换一个"例外位移"，防止原地打转
      const p = M[b][b], q = M[b][a], r = M[a][b], s = M[a][a];
      const half = [(p[0] - s[0]) / 2, (p[1] - s[1]) / 2], mid = [(p[0] + s[0]) / 2, (p[1] + s[1]) / 2];
      const dsc = csqrt(cadd(cmul(half, half), cmul(q, r))), m1 = cadd(mid, dsc), m2 = csub(mid, dsc);
      let mu = cabs(csub(m1, s)) < cabs(csub(m2, s)) ? m1 : m2;
      if (it % 10 === 0) mu = cadd(s, [0.75 * sub, 0.43 * sub]);
      // (M − μI) = QR（复数格拉姆—施密特），再 M ← RQ + μI
      const qs = [], R = Array.from({ length: m }, () => Array.from({ length: m }, () => [0, 0]));
      const dotc = (x, y) => { let d = [0, 0]; for (let i = 0; i < m; i++) d = cadd(d, cmul(conj(x[i]), y[i])); return d; };
      const nrm = v => Math.sqrt(v.reduce((t, z) => t + z[0] * z[0] + z[1] * z[1], 0));
      for (let j = 0; j < m; j++) {
        let v = U.range(m).map(i => (i === j ? csub(M[i][j], mu) : M[i][j].slice()));
        for (let pass = 0; pass < 2; pass++) qs.forEach((qq, k) => { const d = dotc(qq, v); R[k][j] = cadd(R[k][j], d); v = v.map((z, i) => csub(z, cmul(d, qq[i]))); });
        const L = nrm(v);
        if (L > 1e-300) { R[j][j] = [L, 0]; v = v.map(z => [z[0] / L, z[1] / L]); }
        else {
          for (let e = 0; e < m; e++) {
            let w = U.range(m).map(i => [i === e ? 1 : 0, 0]);
            for (let pass = 0; pass < 2; pass++) qs.forEach(qq => { const d = dotc(qq, w); w = w.map((z, i) => csub(z, cmul(d, qq[i]))); });
            const Lw = nrm(w);
            if (Lw > 0.5) { v = w.map(z => [z[0] / Lw, z[1] / Lw]); break; }
          }
        }
        qs.push(v);
      }
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
        let t = [0, 0];
        for (let k = i; k < m; k++) t = cadd(t, cmul(R[i][k], qs[j][k]));
        M[i][j] = i === j ? cadd(t, mu) : t;
      }
    }
    return out.map(z => [Math.abs(z[0]) < 1e-13 ? 0 : z[0], Math.abs(z[1]) < 1e-9 * Math.max(1, Math.abs(z[0])) ? 0 : z[1]]);
  }
  /** 很小的数只写数量级（热力图的格子里用） */
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const supNum = e => String(e).split('').map(ch => SUP[ch]).join('');
  function tiny(x) {
    const a = Math.abs(x);
    if (a < 1e-15) return '0';
    if (a >= 0.005) return U.fmt(x, 2, { fixed: true });
    return (x < 0 ? '−' : '') + '10' + supNum(Math.floor(Math.log10(a)));
  }
  /** 可编辑的数字格（矩阵、系数）：返回 input；onVal(v) 只在输入合法时调用 */
  function numCell(value, label, onVal) {
    const inp = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', 'aria-label': label });
    inp.value = LA.fmt(value, 3).replace('−', '-');
    inp.addEventListener('keydown', e => e.stopPropagation());
    inp.addEventListener('focus', () => inp.select());
    inp.addEventListener('input', () => {
      const v = U.parseNum(inp.value), ok = isFinite(v) && Math.abs(v) <= 99;
      inp.classList.toggle('bad', !ok);
      if (ok) onVal(v);
    });
    return inp;
  }

  Book.chapter({
    id: "chareq",
    title: "找出 λ",
    subtitle: "特征值与特征方程",
    blurb: "行列式等于 0 的那一刻，就是特征值。",
    question: "特征向量藏在哪里，一眼看不出来。**能不能先算出伸缩的倍数 λ，再回头找方向？**",
    outro: "$\\det(A-\\lambda I)=0$。每列和为 1 的转移矩阵，一定有特征值 1。",
    scenes: [
      /* ================= 1 叙事：行星会不会失控 ================= */
      {
        id: 'secular', kind: 'story', title: '行星会不会失控',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '牛顿用万有引力解释了行星的椭圆轨道。可行星之间也在互相拉扯：每一次都很微弱，几万年、几十万年攒下来呢？轨道会不会越拉越扁，直到某颗行星撞进太阳，或者被甩出去？牛顿自己就担心过。',
            '18 世纪 70–80 年代，**拉格朗日**与**拉普拉斯**接下了这个问题。他们关心轨道的形状和朝向在漫长岁月里怎样慢慢变化——拉丁语叫 saecularis，"世纪的、长期的"，中文译作"久期"。',
            '近似之后，几颗行星轨道的扁度（偏心率）和朝向彼此牵连，满足一组线性方程。解怎样随时间变化，取决于一个代数方程的根。这个方程叫**久期方程**（secular equation）——它就是本章的主角，今天叫**特征方程**。',
            '根若都是实数，每颗行星的偏心率只在一个范围里来回摆动，太阳系（至少在这个近似下）是稳定的；若有一对根不是实数，偏心率就会越摆越大。右图是两颗行星的示意，切换两种情形，按"播放"看看。',
            '拉普拉斯还解开了一桩悬案：天文学家早就发现，木星好像越跑越快，土星越跑越慢。18 世纪 80 年代中期他算出，这只是一个周期约 900 年的来回摆动。',
            '让人放心的结论来得更晚。1829 年，**柯西**证明：只要方程组的系数表是**对称**的（第 $i$ 行第 $j$ 列等于第 $j$ 行第 $i$ 列），这个方程的根就全是实数。行星问题换一组合适的变量，恰好就是这种形式。',
            '从此，"特征值"从天上走到了地上：分子的能级、传染病会不会蔓延……还有网页排名。这一章要回答：特征向量藏在哪里一眼看不出来，**能不能先算出伸缩的倍数 λ，再回头找方向？**',
          ]);

          const G = [0.35, 1.0], VV = [[0.8, 0.6], [-0.6, 0.8]], CA = [0.22, 0.16], PH = [0, 2], SIG = 0.11, TMAX = 40, AX = [1.25, 2.3];
          let mode = 'real', t = 0, anim = null;
          const ecc = tt => {
            const z = [[0, 0], [0, 0]];
            for (let m = 0; m < 2; m++) {
              const amp = CA[m] * (mode === 'grow' && m === 1 ? Math.exp(SIG * tt) : 1), th = G[m] * tt + PH[m];
              for (let j = 0; j < 2; j++) { z[j][0] += amp * VV[m][j] * Math.cos(th); z[j][1] += amp * VV[m][j] * Math.sin(th); }
            }
            return z;
          };
          const eAt = tt => ecc(tt).map(z => Math.hypot(z[0], z[1]));
          /** 失控的时刻：偏心率第一次超过 0.95 */
          const tFail = () => { if (mode !== 'grow') return Infinity; for (let s = 0; s <= TMAX; s += 0.05) if (Math.max(...eAt(s)) >= 0.95) return s; return Infinity; };
          let TF = tFail();
          const F = W.figure(fig, { title: '两颗行星的轨道（示意）', legend: [['green', '行星 1'], ['accent', '行星 2'], ['ink', '太阳']] });
          const p = new Plot(F.body, {
            xmin: -3.6, xmax: 3.6, ymin: -5.9, ymax: 3.1, equal: true, height: 360, axes: false, grid: false,
            draw(p) {
              const c = C(), tt = Math.min(t, TF), z = ecc(tt), cut = p.Y(-3.2);
              p.px(g => {
                g.beginPath(); g.rect(0, 0, p.W, cut); g.clip();
                [0, 1].forEach(j => {
                  const e = Math.min(0.97, Math.hypot(z[j][0], z[j][1])), w = Math.atan2(z[j][1], z[j][0]), a = AX[j], pts = [];
                  for (let k = 0; k <= 160; k++) { const th = k / 160 * Math.PI * 2, r = a * (1 - e * e) / (1 + e * Math.cos(th - w)); pts.push([r * Math.cos(th), r * Math.sin(th)]); }
                  p.path(pts, { color: j ? c.accent : c.green, width: 2, close: true });
                  const rp = a * (1 - e);
                  p.dot(rp * Math.cos(w), rp * Math.sin(w), { color: j ? c.accent : c.green, r: 4 });
                });
                p.dot(0, 0, { color: c.ink, r: 6.5, halo: true });
              });
              // 底部：偏心率随时间
              const x0 = 44, x1 = p.W - 14, y0 = cut + 10, y1 = p.H - 18;
              if (y1 - y0 > 30) {
                const X = s => x0 + (x1 - x0) * s / TMAX, Y = e => y1 - (y1 - y0) * Math.min(1, e);
                p.px(g => {
                  g.strokeStyle = c.axis; g.lineWidth = 1;
                  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y1); g.lineTo(x1, y1); g.stroke();
                  [0, 1].forEach(j => {
                    g.strokeStyle = j ? c.accent : c.green; g.lineWidth = 1.8; g.beginPath();
                    for (let s = 0; s <= tt + 1e-9; s += 0.1) { const e = eAt(Math.min(s, tt))[j], px = X(s), py = Y(e); if (s) g.lineTo(px, py); else g.moveTo(px, py); }
                    g.stroke();
                  });
                  g.strokeStyle = c.gold; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(tt), y0); g.lineTo(X(tt), y1); g.stroke(); g.setLineDash([]);
                });
                p.labelPx('偏心率', 6, y0 + 2, { size: 11, color: c.muted, base: 'top' });
                p.labelPx('1', x0 - 6, Y(1), { size: 10.5, color: c.muted, align: 'right' });
                p.labelPx('0', x0 - 6, y1, { size: 10.5, color: c.muted, align: 'right' });
                p.labelPx('时间 →', x1, y1 + 10, { size: 11, color: c.muted, align: 'right' });
                if (t >= TF) p.labelPx('轨道被拉成细长条：失控', x0 + 10, y0 + 4, { size: 12, color: c.accent, base: 'top', bg: true });
              }
            },
          });
          const seg = W.seg([{ label: '根都是实数', value: 'real' }, { label: '假如有一对根不是实数', value: 'grow' }], { value: mode, onChange: v => { mode = v; TF = tFail(); upd(); } });
          const st = W.slider({ label: '时间', min: 0, max: TMAX, step: 0.1, value: 0, fmt: v => U.fmt(v / TMAX * 100, 0) + '%', onInput: v => { stop(); t = v; upd(); } });
          const play = W.playBtn(on => {
            if (on) {
              if (t >= TMAX - 0.01 || t >= TF) t = 0;
              anim = U.loop(dt => { t = Math.min(TMAX, t + dt * 2.6); st.value = t; upd(); if (t >= TMAX || t >= TF) { play.playing = false; anim = null; return false; } });
            } else stop();
          }, { small: true, label: '播放' });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          F.controls.append(seg, play, st);
          F.setCaption('小圆点标出离太阳最近的位置。数字都是示意，偏心率画得夸张了（真实行星的大多小于 0.1）。');
          const ro = W.readouts(fig);
          const r1 = W.readout('行星 1 的偏心率', { parent: ro, color: 'green' });
          const r2 = W.readout('行星 2 的偏心率', { parent: ro, color: 'accent' });
          const rR = W.readout('久期方程的根', { parent: ro, color: 'blue' });
          function upd() {
            const e = eAt(Math.min(t, TF));
            r1.set(fx(Math.min(0.97, e[0]))); r2.set(fx(Math.min(0.97, e[1])));
            rR.set(mode === 'real' ? '两个实根' : '一对非实根');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：行列式等于 0 的时刻 ================= */
      {
        id: 'detzero', kind: 'lesson', title: '行列式等于 0 的时刻',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '特征向量满足 $A\\ck{\\vec v}=\\ck{\\lambda}\\ck{\\vec v}$。可 $\\lambda$ 和 $\\vec v$ 都不知道，两个未知量缠在一起；第二章只能拖着向量一圈圈地找。有没有办法把 $\\vec v$ 先撇开，**单独**求出 $\\lambda$？' });
          U.paras(text, [
            '把右边移过来：$A\\vec v-\\lambda\\vec v=\\vec 0$。而 $\\lambda\\vec v=\\lambda I\\vec v$（$I$ 是单位矩阵），于是 $$(A-\\lambda I)\\,\\vec v=\\vec 0.$$',
            '$\\vec v=\\vec 0$ 当然满足它，可零向量没有方向，不算特征向量。我们要的是：有一个**非零**的 $\\vec v$ 被 $A-\\lambda I$ 送到原点。',
            '卷一第五章说过：一个矩阵把某个非零向量压成 $\\vec 0$，平面一定被压扁了——行列式为 0。反过来，行列式为 0 时，一定有一整条直线被压到原点。',
          ]);
          W.keybox(text, {
            title: '特征方程', tex: '\\det(A-\\ck{\\lambda} I)=0',
            note: '先解这个只含 $\\lambda$ 的方程，再回到 $(A-\\lambda I)\\vec v=\\vec 0$，用卷一的消元解出方向 $\\vec v$。',
          });
          U.paras(text, [
            '2×2 时，它是一个二次方程：$$\\det\\begin{bmatrix}a-\\lambda&b\\\\c&d-\\lambda\\end{bmatrix}=(a-\\lambda)(d-\\lambda)-bc.$$',
            '右图拖动{x|金色}的 $\\lambda$。上图是 $A-\\lambda I$ 把网格变成什么样，下图是 $\\det(A-\\lambda I)$ 随 $\\lambda$ 变化的曲线。$\\lambda$ 走到曲线与横轴的交点时，网格压扁成一条线，被压到原点的那条直线亮起{k|蓝色}——那就是特征方向。',
          ]);
          W.callout(text, { kind: 'key', title: '回头找方向', text: '第一个矩阵的根是 $\\lambda=2.5$ 和 $1$。取 $\\lambda=2.5$：$$A-2.5I=\\begin{bmatrix}-0.5&1\\\\0.5&-1\\end{bmatrix},$$ 两行都说 $-0.5x+y=0$，所以 $\\ck{\\vec v}=(2,1)$。验算：$A\\vec v=(5,2.5)=2.5\\,\\vec v$。' });
          W.quiz(text, {
            q: '$A=\\begin{bmatrix}4&2\\\\1&3\\end{bmatrix}$ 的特征方程是哪一个？',
            options: ['$\\lambda^2-7\\lambda+10=0$', '$\\lambda^2+7\\lambda+10=0$', '$\\lambda^2-7\\lambda+14=0$', '$\\lambda^2-10\\lambda+7=0$'], answer: 0,
            explain: '$(4-\\lambda)(3-\\lambda)-2\\times1=\\lambda^2-7\\lambda+10=(\\lambda-2)(\\lambda-5)$：特征值是 2 和 5。',
            onResult: ok => { if (ok) ctx.award('b3-char'); },
          });

          const PRE = {
            two: { label: '两个特征值', A: [[2, 1], [0.5, 1.5]] },
            one: { label: '重根', A: [[1.5, 1], [0, 1.5]] },
            rot: { label: '旋转', A: [[0.9, -0.9], [0.9, 0.9]] },
          };
          let key = 'two', A = PRE.two.A, lam = -0.5, moved = false;
          const roots = () => quadRoots(tr2(A), det2(A));
          const snapL = v => { v = Math.round(v * 100) / 100; for (const r of roots()) if (Math.abs(v - r) < 0.06) return r; return v; };
          const F = W.figure(fig, { title: '$A-\\lambda I$ 把平面变成什么样', legend: [['gold', '$\\lambda$'], ['blue', '特征方向'], ['violet', '像']] });
          const p = new Plot(F.body, {
            xmin: -3.2, xmax: 3.2, ymin: -2.1, ymax: 2.1, equal: true, height: 240, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), M = subL(A, lam), d = det2(M);
              LA.grid(p, M, { color: c.ink2, alpha: .3 });
              if (Math.abs(d) < 1e-9) {
                const im = imageDir(M), nu = nullDir(M);
                if (im) fullLine(p, im, 9, { color: Theme.a('violet', .55), width: 5, glow: false });
                if (nu) {
                  fullLine(p, nu, 9, { color: c.blue, width: 3 });
                  for (let k = -3; k <= 3; k++) if (k) p.dot(nu[0] * k * 0.55, nu[1] * k * 0.55, { color: c.blue, r: 3.5 });
                  p.label('这条线被压到原点', nu[0] * 1.7, nu[1] * 1.7, { dx: 10, dy: -10, size: 12, color: c.blue, bg: true });
                }
              } else LA.unitSquare(p, M, { color: d > 0 ? 'violet' : 'accent', fillAlpha: .24 });
              LA.basis(p, M, { labels: false, width: 2.6 });
            },
          });
          const q = new Plot(F.body, {
            xmin: -1.2, xmax: 4.2, ymin: -1.3, ymax: 4.6, height: 165, xlabel: 'λ', ylabel: '', xstep: 1, ystep: 2,
            draw(q) {
              const c = C(), f = l => det2(subL(A, l));
              q.fn(f, { color: c.ink2, width: 2.2 });
              q.vline(lam, { color: c.gold, dash: [4, 4], alpha: .8 });
              roots().forEach((r, i, rs) => {
                q.dot(r, 0, { color: c.blue, r: 5.5 });
                if (i === 0 || Math.abs(r - rs[0]) > 1e-6) q.tex('r' + i, '\\ck{' + tn(r, 2) + '}', r, 0, { dy: 16, size: 14, bg: true });
              });
              q.dot(lam, f(lam), { color: c.gold, r: 5 });
              q.labelPx('det(A − λI)', 10, 10, { size: 11.5, color: c.muted, base: 'top' });
            },
          });
          q.handle({ get: () => [lam, 0], color: 'gold', set: x => { lam = snapL(U.clamp(x, -1, 4)); moved = true; sl.value = lam; upd(); } });
          const eq = eqStrip(F);
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: key, onChange: v => { key = v; A = PRE[v].A; lam = -0.5; sl.value = lam; upd(); } });
          const sl = W.slider({ label: '$\\lambda$', min: -1, max: 4, step: 0.01, value: lam, color: 'gold', onInput: v => { lam = snapL(v); if (lam !== v) sl.value = lam; moved = true; upd(); } });
          F.controls.append(seg, sl);
          const ro = W.readouts(fig);
          const rl = W.readout('$\\lambda$', { parent: ro, color: 'gold' });
          const rd = W.readout('$\\det(A-\\lambda I)$', { parent: ro, big: true });
          const rs = W.readout('平面', { parent: ro });
          const rv = W.readout('特征方向', { parent: ro, color: 'blue' });
          function upd() {
            const M = subL(A, lam), d = det2(M), sq = Math.abs(d) < 1e-9;
            rl.set(fx(lam)); rd.set(fx(d, 3));
            rd.classList.toggle('c-blue', sq); rd.classList.toggle('c-accent', !sq && d < 0);
            rs.set(sq ? '压扁了' : d > 0 ? '面积 ×' + fx(d) : '翻面，面积 ×' + fx(-d));
            const nu = sq ? nullDir(M) : null;
            rv.set(nu ? '(' + fx(nu[0]) + ', ' + fx(nu[1]) + ')' : '—');
            eq.innerHTML = U.tex('\\det' + LA.texMat(M, { color: true, dec: 2 }) + '=' + quadTex(tr2(A), det2(A)) + '\\,\\big|_{\\lambda=' + tn(lam) + '}=' + tn(d, 3), false);
            F.setCaption(key === 'rot' ? '旋转把每个方向都转开：曲线浮在横轴上方，网格怎么也压不扁——**没有实的特征值**。' : key === 'one' ? '两个根挤成一个（重根）：只压扁一次，也只有一条特征方向。' : '曲线穿过横轴两次：两个特征值，两条特征方向。下图的金点也可以拖。');
            if (sq && moved) ctx.award('b3-char');
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：只看迹和行列式 ================= */
      {
        id: 'trdet', kind: 'lesson', title: '只看迹和行列式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '每次都把 $\\det(A-\\lambda I)$ 展开，有点麻烦。看一眼 2×2 的结果：$\\lambda^2-(a+d)\\lambda+(ad-bc)$。四个数 $a,b,c,d$ 只以两种组合出现。是不是只看这两个数，就知道特征值的一切？' });
          U.paras(text, [
            '对角线上的数之和 $a+d$ 叫**迹**（trace），记作 $\\operatorname{tr}A$；$ad-bc$ 是老朋友行列式。于是 $$\\lambda^2-\\operatorname{tr}A\\cdot\\lambda+\\det A=0.$$',
            '中学的韦达定理马上给出两根的和与积：',
          ]);
          W.keybox(text, {
            title: '迹与行列式', tex: '\\ck{\\lambda_1}+\\ck{\\lambda_2}=\\operatorname{tr}A,\\qquad \\ck{\\lambda_1}\\ck{\\lambda_2}=\\det A',
            note: '判别式 $\\Delta=\\operatorname{tr}^2-4\\det$：大于 0 两个实根，等于 0 重根，小于 0 没有实根。',
          });
          U.paras(text, [
            '所以每个 2×2 矩阵都可以画成右图 $(\\operatorname{tr},\\det)$ 平面上的一个点。抛物线 $\\det=\\operatorname{tr}^2/4$ 是分界：下方两个实根，线上重根，上方没有实根——矩阵把每个方向都转开了，像第二章的旋转。',
            '下方还能再分：$\\det<0$ 时两根一正一负（一个方向伸长、另一个方向翻过来）；$\\det>0$ 时两根同号，正负看迹。',
            '拖动{x|金点}走一走。留意那条{k|蓝色虚线} $\\det=\\operatorname{tr}-1$：把 $\\lambda=1$ 代进特征方程，$1-\\operatorname{tr}+\\det=0$——线上的矩阵都有特征值 1。它恰好在 $(2,1)$ 处与抛物线相切。两幕之后它还会出现。',
          ]);
          W.quiz(text, {
            q: '一个矩阵的迹是 2、行列式是 5。它的特征值是什么样的？',
            options: ['两个正的实数', '一正一负', '没有实的特征值', '重根'], answer: 2, cols: 2,
            explain: '$\\Delta=2^2-4\\times5=-16<0$：点在抛物线上方，没有实的特征值，矩阵把每个方向都转开。',
            onResult: ok => { if (ok) ctx.award('b3-trdet'); },
          });

          let T = 3, D = 1.5;
          const seen = new Set();
          const kind = () => { const dl = T * T - 4 * D; return Math.abs(dl) < 0.02 ? 'double' : dl > 0 ? 'real' : 'complex'; };
          const F = W.figure(fig, { title: '$(\\operatorname{tr},\\det)$ 平面', class: 'ce-lg', legend: [['gold', '这个矩阵'], ['ink', '$\\operatorname{tr}^2=4\\det$'], ['blue', '$\\lambda=1$ 是根', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -4.5, xmax: 4.5, ymin: -3, ymax: 5.4, height: 250, xlabel: 'tr', ylabel: 'det', xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), par = x => x * x / 4;
              p.px(g => {
                g.beginPath();
                for (let k = 0; k <= 120; k++) { const x = p.v.xmin + (p.v.xmax - p.v.xmin) * k / 120; const px = p.X(x), py = p.Y(par(x)); if (k) g.lineTo(px, py); else g.moveTo(px, py); }
                g.lineTo(p.W, 0); g.lineTo(0, 0); g.closePath();
                g.fillStyle = Theme.a('muted', .22); g.fill();
              });
              p.fn(par, { color: c.ink2, width: 2 });
              p.fn(x => x - 1, { color: c.blue, width: 1.6, dash: [6, 5] });
              p.label('没有实根：转动', 1.6, 4.5, { align: 'center', size: 12, color: c.ink2, bg: true });
              p.label('两个正根', 3.7, 0.45, { align: 'center', size: 11.5, color: c.muted });
              p.label('两个负根', -3.7, 0.45, { align: 'center', size: 11.5, color: c.muted });
              p.label('一正一负', -1.9, -2.1, { align: 'center', size: 11.5, color: c.muted });
              p.dot(T, D, { color: c.gold, r: 3 });
            },
          });
          p.handle({ get: () => [T, D], color: 'gold', set: (x, y) => { T = Math.round(U.clamp(x, -4.3, 4.3) * 10) / 10; D = Math.round(U.clamp(y, -2.8, 5.2) * 10) / 10; upd(); } });
          const F2 = W.figure(fig, { title: '它的特征方程 $\\lambda^2-\\operatorname{tr}\\,\\lambda+\\det$', legend: [['ink', '抛物线'], ['blue', '根 = 特征值']] });
          const q = new Plot(F2.body, {
            xmin: -4.2, xmax: 4.2, ymin: -3.5, ymax: 5.5, height: 170, xlabel: 'λ', ylabel: '', xstep: 1, ystep: 2,
            draw(q) {
              const c = C();
              q.fn(l => l * l - T * l + D, { color: c.ink2, width: 2.2 });
              const rs = quadRoots(T, D);
              rs.forEach((r, i) => { q.dot(r, 0, { color: c.blue, r: 5.5 }); if (i === 0 || Math.abs(r - rs[0]) > 0.05) q.tex('q' + i, '\\ck{' + tn(r, 2) + '}', r, 0, { dy: 16, size: 13.5, bg: true }); });
              if (!rs.length) q.labelPx('碰不到横轴：没有实根', q.W / 2, 14, { align: 'center', base: 'top', size: 12, color: c.ink2, bg: true });
            },
          });
          const eq = eqStrip(F2);
          const ro = W.readouts(fig);
          const rT = W.readout('$\\operatorname{tr}$', { parent: ro });
          const rD = W.readout('$\\det$', { parent: ro });
          const rDl = W.readout('$\\Delta=\\operatorname{tr}^2-4\\det$', { parent: ro });
          const rL = W.readout('特征值', { parent: ro, color: 'blue', big: true });
          function upd() {
            const dl = T * T - 4 * D, rs = quadRoots(T, D), k = kind();
            seen.add(k);
            rT.set(fx(T, 1)); rD.set(fx(D, 1)); rDl.set(fx(dl));
            rL.set(k === 'complex' ? '没有实根' : k === 'double' ? lamStr(T / 2) + '（重根）' : lamStr(rs[0]) + ', ' + lamStr(rs[1]));
            eq.innerHTML = U.tex(quadTex(T, D, 1) + '=0\\ \\Rightarrow\\ ' + (k === 'complex' ? '\\Delta<0' : '\\lambda=\\tfrac{' + tn(T, 1) + '\\pm\\sqrt{' + tn(Math.max(0, dl), 2) + '}}{2}'), false);
            if (seen.has('real') && seen.has('complex')) ctx.award('b3-trdet');
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：3×3 的三次方程（两节） ================= */
      {
        id: 'cubic', kind: 'lesson', title: '3×3：三次方程',
        render(body, ctx) {
          const PRE = {
            sym: { label: '对称', A: [[2, 1, 0], [1, 2, 1], [0, 1, 2]], view: [-1.2, 4.6, -4.5, 5] },
            rot: { label: '旋转', A: rotAxis(unit([1, 1, 1]), Math.PI / 2), view: [-1.6, 2.6, -4, 4] },
            tri: { label: '三角形', A: [[3, 1, 2], [0, -1, 1], [0, 0, 1.5]], view: [-2.2, 4, -7, 7] },
          };
          let key = ctx.state.key && PRE[ctx.state.key] ? ctx.state.key : 'sym', lam = 0.2;
          const A = () => PRE[key].A;
          const f = l => LA.det(subL(A(), l));
          const eig = () => LA.eigvals(A());
          const realRoots = () => eig().filter(z => Math.abs(z[1]) < 1e-7).map(z => z[0]).sort((a, b) => b - a);

          /* ---- 第一节：曲线 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '空间里的变换是 3×3 矩阵。办法照旧：$\\det(A-\\lambda I)=0$。可展开以后，$\\lambda$ 出现了三次方——一个**三次方程**。它有几个根？怎么解？' });
          U.paras(s1.text, [
            '按第一行展开（卷一第五章）可以算出 $$\\det(A-\\lambda I)=-\\lambda^3+\\operatorname{tr}A\\,\\lambda^2-c\\,\\lambda+\\det A,$$ 其中 $c$ 是三个 2×2"主子式"之和。三个根之和仍是迹，之积仍是行列式。',
            '看右图的三次曲线：$\\lambda$ 很大时 $-\\lambda^3$ 说了算，曲线左边高、右边低，中间**一定**穿过横轴——3×3 矩阵至少有一个实的特征值。',
            '"三角形"那一个最省事：对角线以下全是 0，$\\det(A-\\lambda I)$ 就是对角线相乘，根就是对角元。',
          ]);
          W.callout(s1.text, { kind: 'note', title: '没有公式也没关系', text: '三次方程有 1545 年卡尔达诺发表的求根公式，四次也有；五次以上，1824 年阿贝尔证明了**没有**一般的求根公式。所以计算机并不去解特征方程，而是用迭代一步步逼近特征值——今天最常用的是 1961 年前后弗朗西斯与库布拉诺夫斯卡娅各自提出的 QR 算法。右图的根也是迭代算出来的。' });
          U.paras(s1.text, [
            '谷歌的矩阵有几十亿行，特征方程是几十亿次的方程——想都不用想。终章用的是一种更简单的迭代：一遍遍地乘。',
          ]);

          const F = W.figure(s1.fig, { title: '$\\det(A-\\lambda I)$：一条三次曲线', legend: [['gold', '$\\lambda$'], ['blue', '实根 = 特征值']] });
          const p = new Plot(F.body, {
            xmin: PRE[key].view[0], xmax: PRE[key].view[1], ymin: PRE[key].view[2], ymax: PRE[key].view[3], height: 290, xlabel: 'λ', ylabel: '', xstep: 1,
            draw(p) {
              const c = C();
              p.fn(f, { color: c.ink2, width: 2.2 });
              p.vline(lam, { color: c.gold, dash: [4, 4], alpha: .8 });
              realRoots().forEach((r, i) => { p.dot(r, 0, { color: c.blue, r: 5.5 }); p.tex('c' + i, '\\ck{' + tn(r, 2) + '}', r, 0, { dy: 16, size: 13.5, bg: true }); });
              p.dot(lam, f(lam), { color: c.gold, r: 5 });
            },
          });
          p.handle({ get: () => [lam, 0], color: 'gold', set: x => { lam = Math.round(U.clamp(x, p.v.xmin, p.v.xmax) * 100) / 100; sl.value = lam; upd(); } });
          const eq = eqStrip(F);
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: key, onChange: v => { key = v; ctx.state.key = v; ctx.save(); const w = PRE[v].view; p.setView(w[0], w[1], w[2], w[3]); lam = U.clamp(lam, w[0], w[1]); sl.value = lam; upd(); } });
          const sl = W.slider({ label: '$\\lambda$', min: -2.2, max: 4.6, step: 0.01, value: lam, color: 'gold', onInput: v => { lam = U.clamp(v, p.v.xmin, p.v.xmax); upd(); } });
          F.controls.append(seg, sl);
          const ro = W.readouts(s1.fig);
          const rd = W.readout('$\\det(A-\\lambda I)$', { parent: ro });
          const rr = W.readout('实根', { parent: ro, color: 'blue', big: true });
          const rt = W.readout('$\\operatorname{tr}A$ · $\\det A$', { parent: ro });

          /* ---- 第二节：空间里的特征方向 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '每个实根都对应空间里一条特征方向：沿着它的向量只被伸缩。右图画出单位立方体的像，和每个实根的特征方向（{k|蓝色}直线）。拖动画面可以转动视角。',
            '"旋转"那一个只有一个实根，正好是 1：它的特征方向**纹丝不动**——那就是转轴。',
            '这是 1775 年欧拉证明的结论：球绕球心怎么转，总有一条直径的方向不变。用特征方程看：三次曲线必过横轴，所以旋转至少有一个实的特征值；旋转不改变长度，它只能是 1 或 −1（再看一眼行列式，就知道一定有一个是 1）。地球的自转、陀螺、手机里的姿态传感器……空间里转来转去，最后总可以看成绕一根轴转。',
          ]);
          const view = { yaw: -0.62, pitch: 0.42 };
          const F2 = W.figure(s2.fig, { title: '单位立方体的像与特征方向', legend: [['green', '$A\\hat\\imath$'], ['accent', '$A\\hat\\jmath$'], ['violet', '$A\\hat k$'], ['blue', '特征方向']] });
          const q = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, grid: false, axes: false,
            draw(q) {
              const c = C(), M = A();
              const cam = LA.camFit(q, view, { fit: 2.1, center: [0.4, 0.4, 0.4] });
              LA.axes3(q, cam, { len: 2.2, alpha: .4, labels: ['x', 'y', 'z'] });
              LA.box3(q, cam, M, { color: c.ink2, fillAlpha: .06 });
              realRoots().forEach((r, i) => {
                const v = LA.eigvec(M, r);
                if (!v) return;
                LA.line3(q, cam, [LA.scale(v, -2.6), LA.scale(v, 2.6)], { color: c.blue, width: 2.6 });
                const e = cam.P(...LA.scale(v, 2.75));
                q.texPx('e' + i, '\\ck{\\lambda=' + tn(r, 2) + '}', e[0] + 6, e[1] - 6, { ax: 0, ay: 1, size: 13.5, bg: true });
              });
              const col = j => [M[0][j], M[1][j], M[2][j]];
              LA.arrow3(q, cam, [0, 0, 0], col(0), { color: c.green, width: 2.4 });
              LA.arrow3(q, cam, [0, 0, 0], col(1), { color: c.accent, width: 2.4 });
              LA.arrow3(q, cam, [0, 0, 0], col(2), { color: c.violet, width: 2.4 });
            },
          });
          LA.orbit(q, view, { minPitch: -0.2, maxPitch: 1.4 });
          const seg2 = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: key, onChange: v => { seg.value = v; seg.querySelectorAll('button')[Object.keys(PRE).indexOf(v)].click(); } });
          F2.controls.append(seg2);
          F2.setCaption('"对称"有三条互相垂直的特征方向；"旋转"绕着 $(1,1,1)$ 方向转了 90°，只剩转轴一条。');

          function upd() {
            const M = A(), rs = realRoots(), cp = LA.charPoly(M);
            // det(A − λI) = −(λ³ + c1 λ² + c2 λ + c3)
            const t = -cp[1], cc = cp[2], d = -cp[3];
            rd.set(fx(f(lam), 3));
            rr.set(rs.length ? rs.map(r => lamStr(r)).join(', ') + (rs.length === 1 ? '（另两个不是实数）' : '') : '—');
            rt.set(fx(t) + ' · ' + fx(d));
            const term = (v, s) => (Math.abs(v) < 1e-9 ? '' : (v > 0 ? '+' : '-') + (Math.abs(Math.abs(v) - 1) < 1e-9 && s ? '' : tn(Math.abs(v), 2)) + s);
            eq.innerHTML = U.tex('\\det(A-\\lambda I)=-\\lambda^3' + term(t, '\\lambda^2') + term(-cc, '\\lambda') + term(d, ''), false);
            if (seg2.value !== key) seg2.value = key;
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 6 讲解（增补）：n×n 的特征多项式（两节） ================= */
      {
        id: 'charn', kind: 'lesson', title: 'n×n 的特征多项式',
        render(body, ctx) {
          const EX1 = [[4, 1, 0, 0], [0, 4, 4, 0], [1, 0, 3, 2], [0, 0, 2, 4]];
          const B0 = [[4, 1], [2, 3]], D0 = [[1, 2], [2, 1]], C0 = [[1, 0], [3, -1]];
          const blk = Cm => [[...B0[0], ...Cm[0]], [...B0[1], ...Cm[1]], [0, 0, ...D0[0]], [0, 0, ...D0[1]]];
          const tm = M => LA.texMat(M);

          /* ---- 第一节：n 次多项式；迹与行列式 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '卷一终章的 GPS 方程组是 4×4 的，网页排名的矩阵有几十亿行。2×2 给出二次方程、3×3 给出三次方程——$n\\times n$ 呢？$\\det(A-\\lambda I)$ 一定是 $\\lambda$ 的多项式吗？几次？它的系数和矩阵有什么关系？' });
          U.paras(s1.text, ['设 $A=[a_{ij}]\\in\\mathbb R^{n\\times n}$。$A-\\lambda I$ 只是把对角线上的每个数都减去 $\\lambda$：']);
          W.keybox(s1.text, {
            title: '定义　特征多项式',
            tex: 'p_A(\\lambda)=\\det(A-\\lambda I)=\\begin{vmatrix}a_{11}-\\lambda&a_{12}&\\cdots&a_{1n}\\\\a_{21}&a_{22}-\\lambda&\\cdots&a_{2n}\\\\\\vdots&&\\ddots&\\vdots\\\\a_{n1}&a_{n2}&\\cdots&a_{nn}-\\lambda\\end{vmatrix}',
            note: '$\\lambda$ 是 $A$ 的特征值 ⇔ $p_A(\\lambda)=0$。本章第二幕的论证对任何 $n$ 都成立：$(A-\\lambda I)\\vec v=\\vec0$ 有非零解 ⇔ $A-\\lambda I$ 不可逆 ⇔ 行列式为 0。',
          });
          W.keybox(s1.text, {
            title: '定理　次数与两个系数',
            tex: 'p_A(\\lambda)=(-1)^n\\lambda^n+(-1)^{n-1}(\\operatorname{tr}A)\\,\\lambda^{n-1}+\\cdots+\\det A',
            note: '$p_A$ 是 $n$ 次多项式；首项系数 $(-1)^n$，$\\lambda^{n-1}$ 的系数是 $(-1)^{n-1}\\operatorname{tr}A$（迹 $\\operatorname{tr}A=a_{11}+\\cdots+a_{nn}$），常数项是 $\\det A$。中间的系数也都由 $A$ 的元素算出，但没有这么简单的说法。',
          });
          U.paras(s1.text, [
            '**证明**　用卷一第五章的莱布尼茨公式：$\\det(A-\\lambda I)$ 是 $n!$ 项之和，每一项从每行、每列各取一个元素相乘。$\\lambda$ 只出现在对角线上，所以每一项都是 $\\lambda$ 的多项式，次数等于这一项取到的对角元个数，至多 $n$。',
            '取到全部 $n$ 个对角元的只有一项：$(a_{11}-\\lambda)(a_{22}-\\lambda)\\cdots(a_{nn}-\\lambda)$。别的项都要漏掉某个对角元：第 $i$ 行改取第 $j$ 列（$j\\ne i$），第 $j$ 列就被占了，第 $j$ 行的对角元也取不到——**至少漏掉两个**，次数 $\\le n-2$。',
            '所以 $\\lambda^n$、$\\lambda^{n-1}$ 只来自对角线那一项。乘开：$\\lambda^n$ 的系数是 $(-1)^n$；$\\lambda^{n-1}$ 的项是 $n$ 个括号里 $n-1$ 个取 $-\\lambda$、剩下一个取 $a_{ii}$，合起来是 $(-1)^{n-1}(a_{11}+\\cdots+a_{nn})\\lambda^{n-1}$。最后令 $\\lambda=0$：常数项 $p_A(0)=\\det A$。',
          ]);
          W.qed(s1.text);
          U.paras(s1.text, ['**代数基本定理**说：$n$ 次多项式在复数范围内恰好有 $n$ 个根（重根按重数计）。所以 $p_A(\\lambda)=(\\lambda_1-\\lambda)(\\lambda_2-\\lambda)\\cdots(\\lambda_n-\\lambda)$。']);
          W.keybox(s1.text, {
            title: '定理　特征值之和与积',
            tex: '\\ck{\\lambda_1}+\\ck{\\lambda_2}+\\cdots+\\ck{\\lambda_n}=\\operatorname{tr}A,\\qquad \\ck{\\lambda_1}\\ck{\\lambda_2}\\cdots\\ck{\\lambda_n}=\\det A',
            note: '$\\lambda_1,\\dots,\\lambda_n$ 是 $p_A$ 在复数范围内的全部根，重根按重数计。因式 $(\\lambda_0-\\lambda)$ 在 $p_A$ 里出现的次数，叫特征值 $\\lambda_0$ 的**代数重数**。',
          });
          U.paras(s1.text, [
            '**证明**　把 $(\\lambda_1-\\lambda)\\cdots(\\lambda_n-\\lambda)$ 乘开：$\\lambda^{n-1}$ 的系数是 $(-1)^{n-1}(\\lambda_1+\\cdots+\\lambda_n)$，常数项是 $\\lambda_1\\cdots\\lambda_n$。与上一个定理逐项对比即得。$p_A$ 的系数是实数，非实数的根成对出现（$a\\pm b\\mathrm i$），虚部在和与积里互相抵消。$n=2$ 就是「只看迹和行列式」那一幕的公式卡。',
          ]);
          W.qed(s1.text);
          U.paras(s1.text, [
            '**例 1**　求 $A=' + tm(EX1) + '$ 的特征多项式与特征值。',
            '沿第 1 行展开 $\\det(A-\\lambda I)$，只有两项不是 0：$$\\begin{aligned}p(\\lambda)=\\;&(4-\\lambda)\\begin{vmatrix}4-\\lambda&4&0\\\\0&3-\\lambda&2\\\\0&2&4-\\lambda\\end{vmatrix}\\\\&-1\\cdot\\begin{vmatrix}0&4&0\\\\1&3-\\lambda&2\\\\0&2&4-\\lambda\\end{vmatrix}\\end{aligned}$$',
            '第一个 3×3 沿第 1 列展开：$(4-\\lambda)\\big[(3-\\lambda)(4-\\lambda)-4\\big]=(4-\\lambda)(\\lambda^2-7\\lambda+8)$。第二个也沿第 1 列展开，只剩第 2 行的 1，符号 $(-1)^{2+1}$：$-\\begin{vmatrix}4&0\\\\2&4-\\lambda\\end{vmatrix}=-4(4-\\lambda)$。',
            '合起来，公因式 $(4-\\lambda)$ 提出来：$$\\begin{aligned}p(\\lambda)&=(4-\\lambda)^2(\\lambda^2-7\\lambda+8)+4(4-\\lambda)\\\\&=(4-\\lambda)(-\\lambda^3+11\\lambda^2-36\\lambda+36).\\end{aligned}$$',
            '三次因式的整数根只能是 36 的因数，试 $\\lambda=2$：$-8+44-72+36=0$。再做一次除法，$-\\lambda^3+11\\lambda^2-36\\lambda+36=-(\\lambda-2)(\\lambda-3)(\\lambda-6)$，所以 $$p(\\lambda)=(\\lambda-2)(\\lambda-3)(\\lambda-4)(\\lambda-6)=\\lambda^4-15\\lambda^3+80\\lambda^2-180\\lambda+144.$$',
            '验算：$2+3+4+6=15=\\operatorname{tr}A$，$2\\cdot3\\cdot4\\cdot6=144=\\det A$。特征向量照旧解 $(A-\\lambda I)\\vec v=\\vec0$。例如 $\\lambda=4$：$A-4I$ 的前两行给出 $x_2=0$、$x_3=0$，第 3 行给出 $x_1-x_3+2x_4=0$，所以 $\\ck{\\vec v}=(2,0,0,-1)$。',
            '右图可以改 $A$ 的任意一格，也可以选预置的矩阵。下图是 $p(\\lambda)$ 的曲线，拖动{x|金色}扫描线读出 $\\det(A-\\lambda I)$。上图右边是**复平面**：横轴是实部、纵轴是虚部，{k|蓝点}是全部 4 个特征值。曲线只看得见实根；"置换""伴随"两个预置还有不在实轴上的根。',
          ]);

          const PRE = {
            ex1: { label: '例 1', A: EX1, cap: '例 1：四个实根 2、3、4、6，曲线四次穿过横轴。' },
            blk: { label: '分块', A: blk(C0), cap: '例 2（下一节）：分块上三角，特征值就是两个对角块的特征值 5、2 与 3、−1。' },
            sym: { label: '对称', A: [[2, 1, 0, 0], [1, 2, 1, 0], [0, 1, 2, 1], [0, 0, 1, 2]], cap: '对称矩阵的特征值都是实数（柯西，1829）。这四个是 $2\\pm1.618$、$2\\pm0.618$：黄金比又出现了。' },
            perm: { label: '置换', A: [[0, 0, 0, 1], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]], cap: '把四个坐标轮换一圈的置换矩阵：$p(\\lambda)=\\lambda^4-1$，特征值 $\\pm1$、$\\pm\\mathrm i$ 均匀地排在单位圆上。和 $0=\\operatorname{tr}A$，积 $-1=\\det A$。' },
            comp: { label: '伴随', A: [[1, 1, 1, 2], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]], cap: '下一幕的伴随矩阵：$p(\\lambda)=(\\lambda-2)(\\lambda+1)(\\lambda^2+1)$，复平面上多出 $\\pm\\mathrm i$。' },
          };
          let key = 'ex1', A = EX1.map(r => r.slice()), lam = 1, eig = [], edits = 0;
          const seen = new Set([key]);
          const F = W.figure(s1.fig, { title: '一个 4×4 矩阵与它的特征值', legend: [['blue', '特征值'], ['gold', '扫描的 $\\lambda$']] });
          const row = el('div', { class: 'ce-row' });
          const grid = el('div', { class: 'ce-mi' });
          const cpBox = el('div', { class: 'ce-grow' });
          row.append(grid, cpBox);
          F.body.appendChild(row);
          const ins = U.range(4).map(i => U.range(4).map(j => {
            const inp = numCell(A[i][j], '第 ' + (i + 1) + ' 行第 ' + (j + 1) + ' 列', v => { A[i][j] = v; edits++; key = 'custom'; seg.value = 'custom'; recompute(true); });
            grid.appendChild(inp);
            return inp;
          }));
          const cp = new Plot(cpBox, {
            xmin: -3, xmax: 3, ymin: -2, ymax: 2, equal: true, height: 160, xlabel: 'Re', ylabel: 'Im',
            draw(q) {
              const c = C();
              q.circle(0, 0, 1, { color: Theme.a('ink2', .35), width: 1, dash: [3, 4], glow: false });
              q.dot(lam, 0, { color: c.gold, r: 3.5, glow: false });
              eig.forEach(z => q.dot(z[0], z[1], { color: c.blue, r: 5.5 }));
            },
          });
          const pv = new Plot(F.body, {
            xmin: -1, xmax: 7, ymin: -10, ymax: 10, height: 205, xlabel: 'λ', ylabel: '',
            draw(q) {
              const c = C(), cf = pCoef(A);
              q.fn(l => polyAt(cf, l), { color: c.ink2, width: 2.2 });
              q.vline(lam, { color: c.gold, dash: [4, 4], alpha: .8 });
              eig.filter(z => z[1] === 0).forEach((z, i, rs) => {
                q.dot(z[0], 0, { color: c.blue, r: 5.5 });
                if (!rs.slice(0, i).some(w => Math.abs(w[0] - z[0]) < (q.v.xmax - q.v.xmin) * 0.04)) q.tex('r' + i, '\\ck{' + tn(z[0], 2) + '}', z[0], 0, { dy: 16, size: 13, bg: true });
              });
              q.dot(lam, polyAt(cf, lam), { color: c.gold, r: 5 });
              q.labelPx('p(λ) = det(A − λI)', 10, 10, { size: 11.5, color: c.muted, base: 'top' });
            },
          });
          pv.handle({ get: () => [lam, 0], color: 'gold', set: x => { lam = snapL(U.clamp(x, pv.v.xmin, pv.v.xmax)); upd(); } });
          const snapL = v => { const w = (pv.v.xmax - pv.v.xmin) * 0.015; for (const z of eig) if (z[1] === 0 && Math.abs(v - z[0]) < w) return z[0]; return Math.round(v * 100) / 100; };
          const eq = eqStrip(F);
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), {
            value: key, onChange: v => {
              key = v; A = PRE[v].A.map(r => r.slice()); seen.add(v);
              ins.forEach((r, i) => r.forEach((inp, j) => { inp.value = LA.fmt(A[i][j], 3).replace('−', '-'); inp.classList.remove('bad'); }));
              recompute(true);
            },
          });
          F.controls.append(seg);
          const ro = W.readouts(s1.fig);
          const rD = W.readout('$\\det(A-\\lambda I)$', { parent: ro, color: 'gold' });
          const rT = W.readout('$\\operatorname{tr}A$ ＝ 特征值之和', { parent: ro });
          const rP = W.readout('$\\det A$ ＝ 特征值之积', { parent: ro });
          const rE = W.readout('特征值', { parent: ro, color: 'blue' });
          function recompute(view) {
            eig = LA.eigvals(A);
            if (view) {
              const re = eig.map(z => z[0]), lo = Math.min(...re), hi = Math.max(...re), pad = Math.max(1.2, 0.3 * (hi - lo));
              const x0 = lo - pad, x1 = hi + pad, cf = pCoef(A);
              let big = 0;
              for (let s = 0; s <= 80; s++) { const x = lo - 0.3 + (hi - lo + 0.6) * s / 80; big = Math.max(big, Math.abs(polyAt(cf, x))); }
              big = Math.max(big, 0.5);
              pv.setView(x0, x1, -1.25 * big, 1.6 * big);
              const ctr = re.reduce((s, x) => s + x, 0) / re.length;
              const R = Math.max(1.4, 1.25 * Math.max(...eig.map(z => Math.hypot(z[0] - ctr, z[1]))));
              cp.setView(ctr - R, ctr + R, -R, R);
              if (lam < x0 || lam > x1) lam = Math.round((lo + hi) / 2 * 100) / 100 + 0.37;
            }
            if (edits > 0 || seen.size >= 3) ctx.award('b3-charn');
            F.setCaption(key === 'custom' ? '你改过的矩阵。格子里可以写小数、分数，也可以写负数。' : PRE[key].cap);
            upd();
          }
          function upd() {
            const cf = pCoef(A), tr = A.reduce((s, r, i) => s + r[i], 0), dA = LA.det(A);
            const sum = eig.reduce((s, z) => s + z[0], 0), prod = cprod(eig)[0];
            rD.set(fx(polyAt(cf, lam), 3));
            rT.set(U.fmt(tr, 2) + ' ＝ ' + U.fmt(sum, 2));
            rP.set(U.fmt(dA, 2) + ' ＝ ' + U.fmt(prod, 2));
            rE.set(eigStr(eig));
            eq.innerHTML = U.tex('p(\\lambda)=' + polyTex(cf) + ',\\qquad p(\\cx{' + tn(lam) + '})=' + tn(polyAt(cf, lam), 2), false);
            pv.request(); cp.request();
          }
          recompute(true);

          /* ---- 第二节：分块三角形 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, ['三角矩阵（对角线以下全是 0）的特征值一眼可见：$\\det(A-\\lambda I)$ 就是对角线相乘。更常见、也同样省事的是**分块**三角矩阵：']);
          W.keybox(s2.text, {
            title: '定理　分块三角矩阵',
            tex: 'A=\\begin{bmatrix}B&C\\\\0&D\\end{bmatrix}\\ \\Longrightarrow\\ \\begin{aligned}\\det A&=\\det B\\cdot\\det D\\\\p_A(\\lambda)&=p_B(\\lambda)\\,p_D(\\lambda)\\end{aligned}',
            note: '$B$ 是 $k\\times k$、$D$ 是 $(n-k)\\times(n-k)$ 的方阵，左下角是全零块。所以 $A$ 的特征值 = $B$ 的特征值 + $D$ 的特征值（计重数），**与 $C$ 无关**。三角矩阵是它的特例：特征值就是对角元。',
          });
          U.paras(s2.text, [
            '**证明**　莱布尼茨公式的每一项从每行每列各取一个元素。看后 $n-k$ 行：它们在前 $k$ 列的元素全是 0。一项要不为 0，这 $n-k$ 行只能取后 $n-k$ 列——恰好把后 $n-k$ 列用完，于是前 $k$ 行只能取前 $k$ 列。',
            '所以不为 0 的项都是"$B$ 的一项 × $D$ 的一项"；逆序只在各自内部产生，符号正好是两者符号之积。全部加起来就是 $\\det B\\cdot\\det D$。把它用在 $A-\\lambda I=\\begin{bmatrix}B-\\lambda I&C\\\\0&D-\\lambda I\\end{bmatrix}$ 上，就得到 $p_A=p_B\\,p_D$。',
          ]);
          W.qed(s2.text);
          U.paras(s2.text, [
            '**例 2**　$A=' + tm(blk(C0)) + '$，左上块 $B=\\begin{bmatrix}4&1\\\\2&3\\end{bmatrix}$，右下块 $D=\\begin{bmatrix}1&2\\\\2&1\\end{bmatrix}$。',
            '$p_B=\\lambda^2-7\\lambda+10=(\\lambda-5)(\\lambda-2)$，$p_D=\\lambda^2-2\\lambda-3=(\\lambda-3)(\\lambda+1)$，所以 $A$ 的特征值是 $5,2,3,-1$。验算：和 $9=\\operatorname{tr}A$，积 $-30=\\det A$。',
            '特征向量分两类。$\\lambda=5,2$ 来自 $B$：取 $\\vec v=(\\vec u,\\vec 0)$，$B\\vec u=\\lambda\\vec u$；后两个分量是 0，$C$ 根本用不上：$\\ck{\\vec v_5}=(1,1,0,0)$，$\\ck{\\vec v_2}=(1,-2,0,0)$。',
            '$\\lambda=3,-1$ 来自 $D$：先取 $D\\vec w=\\lambda\\vec w$，再补前两个分量 $\\vec x$，使 $(B-\\lambda I)\\vec x+C\\vec w=\\vec0$。$\\lambda=3$，$\\vec w=(1,1)$，$C\\vec w=(1,2)$：解 $\\begin{bmatrix}1&1\\\\2&0\\end{bmatrix}\\vec x=\\begin{bmatrix}-1\\\\-2\\end{bmatrix}$ 得 $\\vec x=(-1,0)$，$\\ck{\\vec v_3}=(-1,0,1,1)$。',
            '$\\lambda=-1$，$\\vec w=(1,-1)$，$C\\vec w=(1,4)$：解 $\\begin{bmatrix}5&1\\\\2&4\\end{bmatrix}\\vec x=\\begin{bmatrix}-1\\\\-4\\end{bmatrix}$ 得 $\\vec x=(0,-1)$，$\\ck{\\vec v_{-1}}=(0,-1,1,-1)$。',
            '右图随便换右上块 $C$：$p_A$ 的曲线纹丝不动（特征值只看 $B$ 和 $D$），后两条特征向量却跟着变——$C$ 管方向，不管倍数。',
          ]);
          let Cb = C0.map(r => r.slice()), told = false;
          const pB = l => (B0[0][0] - l) * (B0[1][1] - l) - B0[0][1] * B0[1][0];
          const pD = l => (D0[0][0] - l) * (D0[1][1] - l) - D0[0][1] * D0[1][0];
          const F2 = W.figure(s2.fig, { title: '$p_A=p_B\\cdot p_D$：右上块 $C$ 管不着', legend: [['green', '$p_B$'], ['accent', '$p_D$'], ['ink', '$p_A$'], ['blue', '特征值']] });
          const q2 = new Plot(F2.body, {
            xmin: -2.2, xmax: 6.4, ymin: -36, ymax: 30, height: 270, xlabel: 'λ', ylabel: '', xstep: 1, ystep: 10,
            draw(q) {
              const c = C();
              q.fn(pB, { color: c.green, width: 2 });
              q.fn(pD, { color: c.accent, width: 2 });
              q.fn(l => pB(l) * pD(l), { color: c.ink, width: 2.8 });
              [5, 2, 3, -1].forEach((r, i) => { q.dot(r, 0, { color: c.blue, r: 5.5 }); q.tex('b' + i, '\\ck{' + r + '}', r, 0, { dy: 16, size: 13.5, bg: true }); });
            },
          });
          const eq2 = eqStrip(F2);
          const texBlk = M => {
            const rows = M.map((r, i) => r.map((v, j) => { const t = LA.texNum(v); return i < 2 && j < 2 ? '\\ci{' + t + '}' : i >= 2 && j >= 2 ? '\\cj{' + t + '}' : i >= 2 ? '\\cm{0}' : t; }).join('&'));
            return '\\left[\\begin{array}{cc|cc}' + rows[0] + '\\\\' + rows[1] + '\\\\\\hline ' + rows[2] + '\\\\' + rows[3] + '\\end{array}\\right]';
          };
          const bRnd = W.btn('随机换右上块 $C$', () => {
            do { Cb = [[U.randint(-3, 3), U.randint(-3, 3)], [U.randint(-3, 3), U.randint(-3, 3)]]; } while (Cb.flat().every(v => v === 0));
            upd2();
            ctx.award('b3-charn');
            if (!told) { told = true; more(ctx, s2.text, [W.callout(null, { kind: 'good', title: '曲线一动不动', text: '$C$ 换了，四个特征值还是 $5,2,3,-1$；变的只是 $\\lambda=3,-1$ 的特征向量的前两个分量。' })]); }
          }, { small: true, icon: 'refresh' });
          const bBack = W.btn('还原', () => { Cb = C0.map(r => r.slice()); upd2(); }, { small: true, kind: 'quiet' });
          F2.controls.append(bRnd, bBack);
          F2.setCaption('三条曲线不随 $C$ 变化：$p_A$ 的四个根，就是 $p_B$ 的两个根加上 $p_D$ 的两个根。');
          const ro2 = W.readouts(s2.fig);
          const rv = [5, 2, 3, -1].map(l => W.readout('$\\lambda=' + l + '$ 的特征向量', { parent: ro2, color: 'blue' }));
          const vecStr = v => '(' + v.map(x => LA.frac(x, 18)).join(', ') + ')';
          function upd2() {
            rv[0].set(vecStr([1, 1, 0, 0])); rv[1].set(vecStr([1, -2, 0, 0]));
            [[3, [1, 1]], [-1, [1, -1]]].forEach(([l, w], k) => {
              const Cw = LA.mv(Cb, w), x = LA.solve([[B0[0][0] - l, B0[0][1]], [B0[1][0], B0[1][1] - l]], Cw.map(t => -t));
              rv[2 + k].set(vecStr([...x, ...w]));
            });
            eq2.innerHTML = U.tex('A=' + texBlk(blk(Cb)), false);
            q2.request();
          }
          upd2();
        },
      },

      /* ================= 7 讲解（增补）：每个多项式都是特征多项式 ================= */
      {
        id: 'companion', kind: 'lesson', title: '每个多项式都是特征多项式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一幕从矩阵得到多项式。反过来呢？随便给一个多项式，比如 $\\lambda^5-\\lambda-1$，有没有一个矩阵，它的特征多项式恰好就是这个？要是有，"求特征值"和"解多项式方程"就是同一件事——难度也一样。' });
          U.paras(text, ['给一个首项系数为 1 的 $n$ 次多项式 $q(\\lambda)=\\lambda^n+a_{n-1}\\lambda^{n-1}+\\cdots+a_1\\lambda+a_0$。把它的系数取负号排在第一行，下面放一条斜着的 1：']);
          W.keybox(text, {
            title: '定义　伴随矩阵（友矩阵）',
            tex: 'C(q)=\\begin{bmatrix}-a_{n-1}&-a_{n-2}&\\cdots&-a_1&-a_0\\\\1&0&\\cdots&0&0\\\\0&1&\\cdots&0&0\\\\\\vdots&&\\ddots&&\\vdots\\\\0&0&\\cdots&1&0\\end{bmatrix}',
            note: '英文 companion matrix，也叫弗罗贝尼乌斯型；有的书把系数排在最后一列或最后一行，特征多项式都一样。中文里"伴随矩阵"也常指由代数余子式排成的 $\\operatorname{adj}A$，那是另一回事。',
          });
          W.keybox(text, {
            title: '定理',
            tex: '\\det\\big(\\lambda I-C(q)\\big)=q(\\lambda),\\qquad p_{C}(\\lambda)=\\det\\big(C-\\lambda I\\big)=(-1)^n\\,q(\\lambda)',
            note: '$q$ 的每个根 $r$ 都是 $C(q)$ 的特征值，$\\ck{\\vec v}=(r^{n-1},\\dots,r,1)$ 是对应的特征向量。',
          });
          U.paras(text, [
            '**特征向量**　设 $q(r)=0$，$\\vec v=(r^{n-1},\\dots,r,1)$。$C\\vec v$ 的第 1 个分量是 $-a_{n-1}r^{n-1}-\\cdots-a_1r-a_0$，由 $q(r)=0$，它等于 $r^n$；其余每个分量只是把 $\\vec v$ 的上一个分量抄下来。所以 $C\\vec v=(r^n,r^{n-1},\\dots,r)=r\\,\\vec v$。',
            '**特征多项式**　$\\lambda I-C$ 的第一行是 $\\lambda+a_{n-1},\\,a_{n-2},\\dots,a_0$，下面是对角线上的 $\\lambda$ 和左下方一条 $-1$。沿第一行展开：划去第 1 行、第 $j$ 列，剩下的是分块对角的——左上 $j-1$ 阶上三角、对角线全是 $-1$，右下 $n-j$ 阶下三角、对角线全是 $\\lambda$。',
            '所以余子式 $M_{1j}=(-1)^{j-1}\\lambda^{n-j}$，代数余子式 $(-1)^{1+j}M_{1j}=\\lambda^{n-j}$，于是 $$\\det(\\lambda I-C)=(\\lambda+a_{n-1})\\lambda^{n-1}+a_{n-2}\\lambda^{n-2}+\\cdots+a_0=q(\\lambda).$$',
          ]);
          W.qed(text);
          U.paras(text, [
            '**例**　$q(\\lambda)=\\lambda^4-10\\lambda^3+35\\lambda^2-50\\lambda+24=(\\lambda-1)(\\lambda-2)(\\lambda-3)(\\lambda-4)$，$$C=\\begin{bmatrix}10&-35&50&-24\\\\1&0&0&0\\\\0&1&0&0\\\\0&0&1&0\\end{bmatrix}.$$ 取 $r=2$，$\\vec v=(8,4,2,1)$：$C\\vec v=(80-140+100-24,\\;8,\\;4,\\;2)=(16,8,4,2)=2\\vec v$。',
            '所以**任何**首项为 1 的多项式方程，都能改写成求某个矩阵的特征值。假如有一个只用加减乘除和开方、对所有 $5\\times5$ 矩阵都管用的特征值公式，套在 $C(q)$ 上，就成了五次方程的求根公式——本章后面「五次以上没有公式，那怎么算？」一幕会讲，这样的公式不存在。',
            '反过来的用法也很常见：MATLAB 的求根函数 roots求多项式的根，做法正是构造伴随矩阵，再求它的特征值。',
            '右图输入系数（或选预置），程序生成伴随矩阵 $C$，再用两种完全不同的办法算：{k|蓝圈}是直接对多项式求根；{x|金点}是对矩阵 $C$ 跑（带位移的）QR 算法——本章后面会讲——得到的特征值。',
          ]);

          const PRE = {
            four: { label: '四个整数根', c: [-10, 35, -50, 24], cap: '$(\\lambda-1)(\\lambda-2)(\\lambda-3)(\\lambda-4)$：上面的例子。' },
            cube: { label: '$\\lambda^3-1$', c: [0, 0, -1], cap: '$\\lambda^3-1$ 的伴随矩阵把三个坐标轮换一圈（一个置换矩阵）。三个根均匀地排在单位圆上，只有一个是实数。' },
            quint: { label: '$\\lambda^5-\\lambda-1$', c: [0, 0, 0, -1, -1], cap: '$\\lambda^5-\\lambda-1=0$ 不能用根式求解；可它的伴随矩阵的五个特征值照样算得出来。' },
            two: { label: '$\\lambda^2+1$', c: [0, 1], cap: '$\\lambda^2+1$ 的伴随矩阵 $\\begin{bmatrix}0&-1\\\\1&0\\end{bmatrix}$ 就是转 90°：特征值 $\\pm\\mathrm i$。' },
          };
          let key = 'four', cf = PRE[key].c.slice(), roots = [], eigs = [], edits = 0;
          const compM = c => [c.map(v => -v), ...U.range(c.length - 1).map(i => U.range(c.length).map(j => (j === i ? 1 : 0)))];
          const F = W.figure(fig, { title: '从多项式到矩阵', legend: [['blue', '多项式的根'], ['gold', '$C$ 的特征值（QR 算法）']] });
          const coefRow = el('div', { class: 'ce-ci' });
          const row = el('div', { class: 'ce-row' });
          const matBox = el('div', { class: 'ce-cm' });
          const plBox = el('div', { class: 'ce-grow' });
          row.append(matBox, plBox);
          F.body.append(coefRow, row);
          const p = new Plot(plBox, {
            xmin: -2, xmax: 2, ymin: -2, ymax: 2, equal: true, height: 220, xlabel: 'Re', ylabel: 'Im',
            draw(q) {
              const c = C();
              q.circle(0, 0, 1, { color: Theme.a('ink2', .35), width: 1, dash: [3, 4], glow: false });
              roots.forEach(z => q.circle(z[0], z[1], q.v.xmax > 0 ? (q.v.xmax - q.v.xmin) * 0.03 : 0.1, { color: c.blue, width: 2.2 }));
              eigs.forEach(z => q.dot(z[0], z[1], { color: c.gold, r: 3.6 }));
            },
          });
          function buildInputs() {
            coefRow.innerHTML = '';
            const n = cf.length;
            coefRow.appendChild(el('span', { html: U.tex('q(\\lambda)=\\lambda^{' + n + '}') }));
            cf.forEach((v, k) => {
              const e = n - 1 - k;
              coefRow.appendChild(el('span', { html: U.tex('+') }));
              coefRow.appendChild(numCell(v, 'λ 的 ' + e + ' 次项系数', x => { cf[k] = x; edits++; key = 'custom'; seg.value = 'custom'; recompute(); }));
              if (e > 0) coefRow.appendChild(el('span', { html: U.tex(e > 1 ? '\\lambda^{' + e + '}' : '\\lambda') }));
            });
          }
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: key, onChange: v => { key = v; cf = PRE[v].c.slice(); dseg.value = cf.length; buildInputs(); recompute(); } });
          const dseg = W.seg([2, 3, 4, 5].map(d => ({ label: d + ' 次', value: d })), {
            value: cf.length, onChange: d => {
              const old = cf; cf = U.range(d).map(k => { const back = d - 1 - k; return back < old.length ? old[old.length - 1 - back] : 0; });
              key = 'custom'; seg.value = 'custom'; buildInputs(); recompute();
            },
          });
          F.controls.append(seg, dseg);
          const ro = W.readouts(fig);
          const rR = W.readout('多项式的根', { parent: ro, color: 'blue' });
          const rE = W.readout('$C$ 的特征值（QR 算法）', { parent: ro, color: 'gold' });
          const rD = W.readout('两者最大相差', { parent: ro, big: true });
          function recompute() {
            const Cm = compM(cf);
            roots = LA.roots([1, ...cf]);
            eigs = eigQR(Cm);
            const R = Math.max(1.3, 1.25 * Math.max(...roots.map(cabs)));
            p.setView(-R, R, -R, R);
            matBox.innerHTML = U.tex('C=' + LA.texMat(Cm, { dec: 2 }));
            const used = [];
            const dmax = Math.max(...roots.map(z => { let bi = 0, bd = Infinity; eigs.forEach((w, i) => { const d = cabs(csub(w, z)); if (!used[i] && d < bd) { bd = d; bi = i; } }); used[bi] = true; return bd; }));
            rR.set(eigStr(roots, 3)); rE.set(eigStr(eigs, 3));
            rD.set(dmax < 1e-12 ? '< 10⁻¹²' : U.fmt(dmax, 2));
            F.setCaption(key === 'custom' ? '你写的多项式。两种算法各算各的，结果还是重合（重根附近会差一点：重根对误差特别敏感）。' : PRE[key].cap);
            if (edits > 0) ctx.award('b3-charn');
            p.request();
          }
          buildInputs();
          recompute();
        },
      },

      /* ================= 8 讲解（增补）：代数重数与几何重数 ================= */
      {
        id: 'multiplicity', kind: 'lesson', title: '代数重数与几何重数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const M4 = [[1, 0, 2, 1], [0, 1, 1, 0], [0, 0, 4, 1], [0, 0, 0, 4]];
          W.why(text, { text: '$\\begin{bmatrix}2&1\\\\0&2\\end{bmatrix}$ 和 $2I=\\begin{bmatrix}2&0\\\\0&2\\end{bmatrix}$ 的特征多项式都是 $(2-\\lambda)^2$：特征值都是"2，二重根"。可前者只有一条特征方向（第二章的剪切），后者每个方向都是特征方向。只数特征值在多项式里出现几次，显然不够。' });
          U.paras(text, ['同一个特征值 $\\lambda_0$，要数两个数：']);
          W.keybox(text, {
            title: '定义　代数重数与几何重数',
            tex: '\\begin{aligned}m_a(\\lambda_0)&=\\text{因式}\\ (\\lambda_0-\\lambda)\\ \\text{在}\\ p_A(\\lambda)\\ \\text{里的次数}\\\\m_g(\\lambda_0)&=\\dim N(A-\\lambda_0I)=n-\\operatorname{rank}(A-\\lambda_0I)\\end{aligned}',
            note: '代数重数数的是根，几何重数数的是方向：属于 $\\lambda_0$ 的特征向量连同 $\\vec0$ 组成特征空间 $E_{\\lambda_0}=N(A-\\lambda_0I)$，它有几维。秩用卷一的消元求。',
          });
          W.keybox(text, {
            title: '定理　几何重数不超过代数重数',
            tex: '1\\le m_g(\\lambda_0)\\le m_a(\\lambda_0)',
            note: '对 $A\\in\\mathbb R^{n\\times n}$ 的每个实特征值 $\\lambda_0$ 成立。两者相等，这个特征值就"不缺方向"；下一章会看到：每个特征值都不缺方向，矩阵才能对角化。',
          });
          U.paras(text, [
            '**证明**　$\\lambda_0$ 是特征值，$A-\\lambda_0I$ 不可逆，零空间至少一维：$m_g\\ge1$。',
            '设 $g=m_g(\\lambda_0)$，取 $E_{\\lambda_0}$ 的一组基 $\\vec v_1,\\dots,\\vec v_g$，再逐个添上不在已有张成里的标准基向量，扩充成 $\\mathbb R^n$ 的一组基，排成可逆矩阵 $P=[\\vec v_1\\ \\cdots\\ \\vec v_g\\ \\ \\vec w_{g+1}\\ \\cdots\\ \\vec w_n]$。',
            '$AP$ 的前 $g$ 列是 $A\\vec v_i=\\lambda_0\\vec v_i$，而 $P^{-1}\\vec v_i=\\vec e_i$，所以 $P^{-1}AP$ 的前 $g$ 列是 $\\lambda_0\\vec e_i$：$$P^{-1}AP=\\begin{bmatrix}\\lambda_0I_g&*\\\\0&D\\end{bmatrix}.$$',
            '相似矩阵的特征多项式相同：$\\det(P^{-1}AP-\\lambda I)=\\det\\big(P^{-1}(A-\\lambda I)P\\big)=\\det(A-\\lambda I)$。由上上一幕的分块三角定理，$p_A(\\lambda)=(\\lambda_0-\\lambda)^g\\,p_D(\\lambda)$——$(\\lambda_0-\\lambda)$ 至少出现 $g$ 次，$m_a\\ge g$。',
          ]);
          W.qed(text);
          U.paras(text, [
            '**例**　$\\begin{bmatrix}2&1\\\\0&2\\end{bmatrix}$：$m_a(2)=2$；$A-2I=\\begin{bmatrix}0&1\\\\0&0\\end{bmatrix}$ 秩 1，$m_g(2)=2-1=1$。而 $2I-2I$ 是零矩阵，秩 0，$m_g(2)=2=m_a(2)$。',
            '**4×4 的例子**　$A=' + LA.texMat(M4) + '$ 是上三角的，$p_A(\\lambda)=(1-\\lambda)^2(4-\\lambda)^2$：$m_a(1)=m_a(4)=2$。',
            '$A-I=' + LA.texMat(subL(M4, 1)) + '$ 只有后两列不为 0，秩 2，所以 $m_g(1)=2$：$E_1$ 由 $\\vec e_1,\\vec e_2$ 张成。',
            '$A-4I=' + LA.texMat(subL(M4, 4)) + '$ 已经是阶梯形，主元在第 1、2、4 列，秩 3，所以 $m_g(4)=1$：$E_4$ 只由 $\\ck{(2,1,3,0)}$ 张成。同样是二重根，1 一条方向也不缺，4 缺了一条。',
          ]);
          W.quiz(text, {
            q: '$\\begin{bmatrix}3&0&0\\\\0&3&1\\\\0&0&3\\end{bmatrix}$ 的特征值 3：代数重数、几何重数各是多少？',
            options: ['$3$ 和 $2$', '$3$ 和 $1$', '$3$ 和 $3$', '$2$ 和 $1$'], answer: 0, cols: 2,
            explain: '$p(\\lambda)=(3-\\lambda)^3$，$m_a=3$；$A-3I$ 只有一个非零元，秩 1，$m_g=3-1=2$。',
          });
          U.paras(text, [
            '右图：矩阵里有一个小量 $\\varepsilon$。$\\varepsilon\\ne0$ 时两个特征值不同，各有一条{k|特征方向}。拖着 $\\varepsilon\\to0$，两个特征值撞成一个二重根——两条方向怎么样？"剪切"里它们合成一条；"对角"里一直是两条，到 0 时整个平面都是；"分裂"里 $\\varepsilon$ 越过 0，两个实根变成一对复根，实的特征方向就没有了。',
            '这也说明重根很"脆弱"：矩阵的数稍有误差，重根就裂成两个靠得很近的根——下一章的若尔当形会再碰到这件事。',
          ]);

          const MODES = {
            shear: { label: '剪切', A: e => [[2, 1], [0, 2 + e]] },
            diag: { label: '对角', A: e => [[2, 0], [0, 2 + e]] },
            split: { label: '分裂', A: e => [[2, 1], [-e, 2]] },
          };
          let mode = 'shear', eps = 0.6, told = false;
          const zeroSeen = new Set();
          /** 当前矩阵的特征值（[re, im]）与实特征方向 */
          function info(e = eps) {
            if (mode === 'shear') return { ls: [[2 + e, 0], [2, 0]], dirs: e === 0 ? [[1, 0]] : [unit([1, e]), [1, 0]] };
            if (mode === 'diag') return { ls: [[2 + e, 0], [2, 0]], dirs: [[0, 1], [1, 0]], all: e === 0 };
            if (e <= 0) { const s = Math.sqrt(-e); return { ls: [[2 + s, 0], [2 - s, 0]], dirs: e === 0 ? [[1, 0]] : [unit([1, s]), unit([1, -s])] }; }
            const s = Math.sqrt(e); return { ls: [[2, s], [2, -s]], dirs: [] };
          }
          const F = W.figure(fig, { title: '$\\varepsilon\\to0$：两个特征值撞在一起', legend: [['blue', '特征方向 · 特征值'], ['violet', '单位圆的像']] });
          const p = new Plot(F.body, {
            xmin: -2.6, xmax: 2.6, ymin: -1.75, ymax: 1.75, equal: true, height: 250, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), M = MODES[mode].A(eps), I = info();
              LA.grid(p, M, { color: c.ink2, alpha: .18, step: 1 });
              p.circle(0, 0, 1, { color: Theme.a('ink2', .45), width: 1, dash: [3, 4], glow: false });
              const pts = U.range(97).map(k => { const t = k / 96 * Math.PI * 2; return LA.mv(M, [Math.cos(t), Math.sin(t)]).map(v => v / 2); });
              p.path(pts, { color: c.violet, width: 1.8, close: true });
              if (I.all) {
                for (let k = 0; k < 12; k++) { const t = k * Math.PI / 12; fullLine(p, [Math.cos(t), Math.sin(t)], 9, { color: Theme.a('blue', .45), width: 1.4, glow: false }); }
                p.label('每个方向都是特征方向', 0, 1.42, { align: 'center', size: 12.5, color: c.blue, bg: true });
              }
              I.dirs.forEach((d, i) => fullLine(p, d, 9, { color: c.blue, width: 2.6 }));
              if (!I.dirs.length) p.label('没有实的特征方向', 0, 1.42, { align: 'center', size: 12.5, color: c.ink2, bg: true });
              p.label('图中把像缩小了一半', -2.45, -1.55, { size: 10.5, color: c.muted });
            },
          });
          const q = new Plot(F.body, {
            xmin: 0.75, xmax: 3.25, ymin: -1.15, ymax: 1.15, height: 110, xlabel: 'Re', ylabel: 'Im', xstep: 0.5, ystep: 1,
            draw(q) {
              const c = C(), I = info();
              const tr = [[], []];
              for (let k = 0; k <= 80; k++) info(-1 + 2 * k / 80).ls.forEach((z, i) => tr[i].push(z));
              tr.forEach(t => q.path(t, { color: Theme.a('ink2', .4), width: 1.2, glow: false }));
              const same = Math.abs(I.ls[0][0] - I.ls[1][0]) + Math.abs(I.ls[0][1] - I.ls[1][1]) < 1e-12;
              I.ls.forEach(z => q.dot(z[0], z[1], { color: c.blue, r: same ? 7 : 5 }));
              if (same) q.label('二重根', I.ls[0][0], 0, { dx: 12, dy: -12, size: 12, color: c.blue, bg: true });
            },
          });
          const seg = W.seg(Object.keys(MODES).map(k => ({ label: MODES[k].label, value: k })), { value: mode, onChange: v => { mode = v; upd(); } });
          const sl = W.slider({ label: '$\\varepsilon$', min: -1, max: 1, step: 0.01, value: eps, color: 'gold', onInput: v => { eps = Math.abs(v) < 0.025 ? 0 : v; if (eps !== v) sl.value = eps; upd(); } });
          F.controls.append(seg, sl);
          const eq = eqStrip(F);
          const ro = W.readouts(fig);
          const rL = W.readout('特征值', { parent: ro, color: 'blue' });
          const rA = W.readout('两条特征方向的夹角', { parent: ro });
          const rM = W.readout('$\\varepsilon=0$ 时：$m_a$ · $m_g$', { parent: ro, big: true });
          function upd() {
            const M = MODES[mode].A(eps), I = info();
            rL.set(I.ls[0][1] ? cStr(I.ls[0]) : I.ls.map(z => U.fmt(z[0], 2)).join(', '));
            if (I.all) rA.set('任意');
            else if (I.dirs.length === 2) { const d = Math.abs(LA.dot(I.dirs[0], I.dirs[1])); rA.set(U.fmt(Math.acos(Math.min(1, d)) * 180 / Math.PI, 1) + '°'); }
            else rA.set(I.dirs.length === 1 ? '合成一条' : '—');
            if (eps === 0) {
              const g = 2 - LA.rank(subL(M, 2));
              rM.set('2 · ' + g);
              zeroSeen.add(mode);
            } else rM.set('—');
            eq.innerHTML = U.tex('A=' + LA.texMat(M, { dec: 2 }) + ',\\quad p(\\lambda)=' + quadTex(tr2(M), det2(M)), false);
            F.setCaption(mode === 'shear' ? '$\\varepsilon\\ne0$：特征值 $2$ 和 $2+\\varepsilon$，方向 $(1,0)$ 和 $(1,\\varepsilon)$；$\\varepsilon\\to0$ 时第二条方向倒向第一条。' : mode === 'diag' ? '特征方向始终是两条坐标轴；$\\varepsilon=0$ 时变成 $2I$，每个方向都是。' : '$p(\\lambda)=(2-\\lambda)^2+\\varepsilon$：$\\varepsilon<0$ 两个实根 $2\\pm\\sqrt{-\\varepsilon}$，$\\varepsilon>0$ 一对复根 $2\\pm\\mathrm i\\sqrt{\\varepsilon}$。');
            if (!told && zeroSeen.has('shear') && zeroSeen.has('diag')) {
              told = true;
              ctx.award('b3-mult');
              more(ctx, text, [W.callout(null, { kind: 'good', title: '同一个二重根，两种命运', text: '在 $\\varepsilon=0$ 处，"剪切"只剩一条方向，几何重数 1，小于代数重数 2；"对角"一条也不少，两种重数都是 2。特征多项式一样，几何重数不一样。' })]);
            }
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 9 讲解：每列和为 1（两节） ================= */
      {
        id: 'stochastic', kind: 'lesson', title: '每列和为 1',
        render(body, ctx) {
          /* ---- 第一节：压扁 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '回到终极问题。排名向量 $\\ck{\\vec x}$ 满足 $M\\vec x=\\vec x$：它是特征值为 1 的特征向量。可是，凭什么 $M$ **一定**有特征值 1？要是 $\\det(M-I)\\neq0$，排名就根本不存在。' });
          U.paras(s1.text, [
            '$M$ 的每一列加起来都是 1：每个网页把自己的一票全部分给它链接的网页，不多不少。',
            '所以 $M$ 不改变"总票数"：$M\\vec x=x_1\\cdot(\\text{第 1 列})+x_2\\cdot(\\text{第 2 列})+\\cdots$，每一列的和都是 1，$M\\vec x$ 的分量之和就等于 $x_1+x_2+\\cdots$。',
            '于是 $(M-I)\\vec x=M\\vec x-\\vec x$ 的分量之和**总是 0**。不管 $\\vec x$ 是什么，$M-I$ 都把它送进"分量和为 0"的那条直线（三维以上是一个平面）。',
            '整个平面被送进一条直线：压扁了！所以 $\\det(M-I)=0$，一定有非零的 $\\vec v$ 使 $(M-I)\\vec v=\\vec 0$，也就是 $M\\vec v=\\vec v$。',
          ]);
          W.keybox(s1.text, {
            title: '每列和为 1 ⇒ 有特征值 1', tex: '\\textstyle\\sum_i m_{ij}=1\\ (\\text{每一列})\\ \\Longrightarrow\\ \\det(M-I)=0',
            note: '2×2 时，$\\operatorname{tr}M=2-p-q$，$\\det M=1-p-q$：恰好落在上上一幕那条蓝色虚线 $\\det=\\operatorname{tr}-1$ 上。',
          });
          U.paras(s1.text, [
            '右图的 $M=\\begin{bmatrix}1-p&q\\\\p&1-q\\end{bmatrix}$ 每列和为 1。拖动 $p$、$q$：网格总被压进{b|紫色}的直线 $x+y=0$；被压到原点的{k|蓝色}方向，就是 $M$ 的特征值 1 的特征向量。',
          ]);
          W.callout(s1.text, { kind: 'think', title: '另一种说法', text: '"每列和为 1"也可以写成 $(1,1,\\dots,1)\\,M=(1,1,\\dots,1)$：横着的全 1 向量是转置 $M^{\\mathsf T}$ 的特征向量，特征值 1。而 $M$ 与 $M^{\\mathsf T}$ 的行列式相同、特征方程也相同，所以 $M$ 也有特征值 1。' });

          let P = 0.3, Q = 0.2, u = 1, mode = 'MI', xv = [2.2, -0.4], tw = null, changes = 0;
          const Mx = () => [[1 - P, Q], [P, 1 - Q]];
          const G = () => subL(Mx(), u);
          const F = W.figure(s1.fig, { title: '$M$ 与 $M-I$', legend: [['gold', '$\\vec x$'], ['violet', '像'], ['blue', '$M\\vec v=\\vec v$']] });
          const p = new Plot(F.body, {
            xmin: -2.8, xmax: 2.8, ymin: -2.1, ymax: 2.3, equal: true, height: 320, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), N = G(), v = unit([Q, P]), y = LA.mv(N, xv);
              if (u > 0.999) fullLine(p, [Math.SQRT1_2, -Math.SQRT1_2], 9, { color: Theme.a('violet', .5), width: 5, glow: false });
              LA.grid(p, N, { color: c.ink2, alpha: .3 });
              fullLine(p, v, 9, { color: c.blue, width: 2.6, alpha: .9 });
              p.label(u > 0.999 ? '被压到原点' : '方向不变', v[0] * 1.9, v[1] * 1.9, { dx: 8, dy: -12, size: 12, color: c.blue, bg: true });
              if (u > 0.999) p.label('x + y = 0', -1.75, 1.75, { size: 12, color: c.violet, bg: true, mono: true });
              LA.basis(p, N, { labels: false, width: 2.4 });
              LA.arrow(p, xv, { color: c.gold, width: 2.6 });
              LA.arrow(p, y, { color: c.violet, width: 2.6 });
              p.tex('lx', '\\cx{\\vec x}', xv[0], xv[1], { dx: 12, dy: -10, size: 14, bg: true });
              p.tex('ly', u > 0.999 ? '\\cb{(M-I)\\vec x}' : '\\cb{M\\vec x}', y[0], y[1], { dx: 12, dy: 12, size: 14, bg: true });
            },
          });
          p.handle({ get: () => xv, color: 'gold', set: (x, y) => { xv = [Math.round(U.clamp(x, -2.4, 2.4) * 10) / 10, Math.round(U.clamp(y, -1.9, 2.1) * 10) / 10]; changes++; upd(); } });
          const seg = W.seg([{ label: '看 $M$', value: 'M' }, { label: '看 $M-I$', value: 'MI' }], { value: mode, onChange: v => { mode = v; if (tw) tw.stop(); const u0 = u, u1 = v === 'MI' ? 1 : 0; tw = U.tween(1100, e => { u = U.lerp(u0, u1, e); upd(); }, () => { tw = null; u = u1; upd(); }, U.smoother); } });
          const sp = W.slider({ label: '$p$（1 → 2）', min: 0.05, max: 0.95, step: 0.05, value: P, onInput: v => { P = v; changes++; upd(); } });
          const sq = W.slider({ label: '$q$（2 → 1）', min: 0.05, max: 0.95, step: 0.05, value: Q, onInput: v => { Q = v; changes++; upd(); } });
          F.controls.append(seg, sp, sq);
          const ro = W.readouts(s1.fig);
          const rD = W.readout('$\\det(M-I)$', { parent: ro, color: 'blue', big: true });
          const rS = W.readout('$\\vec x$ 的分量和', { parent: ro, color: 'gold' });
          const rT = W.readout('像的分量和', { parent: ro, color: 'violet' });
          const rV = W.readout('$\\vec v$（和为 1）', { parent: ro, color: 'blue' });
          function upd() {
            const N = G(), y = LA.mv(N, xv), s = Q + P;
            rD.set(fx(det2(subL(Mx(), 1)), 3));
            rS.set(fx(xv[0] + xv[1])); rT.set(fx(y[0] + y[1]));
            rV.set('(' + fx(Q / s) + ', ' + fx(P / s) + ')');
            if (changes >= 3) ctx.award('b3-stoch');
            p.request();
          }
          upd();

          /* ---- 第二节：网页排名一定存在 ---- */
          const s2 = L.split(body);
          const W6 = LA.WEB, M6 = W6.M, n6 = W6.n;
          const vRaw = LA.eigvec(M6, 1), vS = vRaw.reduce((a, b) => a + b, 0), V6 = vRaw.map(x => x / vS);
          const dM = LA.det(subL(M6, 1));
          const ord = V6.map((x, i) => i).sort((a, b) => V6[b] - V6[a]);
          U.paras(s2.text, [
            '序章那个 6 个网页的示意网络，$M$ 是 6×6 的，每列和为 1。实时算出：$\\det(M-I)=' + tn(dM, 6) + '$。',
            '解 $(M-I)\\vec v=\\vec 0$（卷一的消元），再按总和为 1 缩放，得到右图的{k|蓝色}排名：' + ord.map(i => W6.names[i] + ' ' + U.fmt(V6[i], 3, { fixed: true })).join('、') + '。',
            '按"乘一次 $M$"：每个网页把分数平分给它链接的网页。从 $\\vec v$ 出发，乘完一模一样——每个网页收回的票，恰好等于它原来的分数。换成从{x|均匀分布}出发试试：数字会变，乘几次之后慢慢靠近 $\\vec v$（为什么，第四章再说）。',
            '首页第一：百科的入链最多，可它把全部的票都投给了首页。',
          ]);
          W.callout(s2.text, { kind: 'world', title: '终极问题', text: '这还不是谷歌最后用的排名：真实的网络有死胡同、有出不去的小圈子（第七章），还要加上 15% 的随机跳转（终章，那时首页是 0.334）。但这一章已经保证了一件事：**排名向量一定存在**——只因为每个网页不多不少地投出了自己的一票。' });

          const POS = [[-1.0, 0.0], [-2.5, 1.3], [0.4, 1.45], [2.6, 0.45], [1.65, -1.3], [-0.45, -1.6]];
          const U6 = new Array(n6).fill(1 / n6);
          let start = 'v', xs = V6.slice(), k6 = 0, u6 = 0, tw6 = null, told = false;
          const Mxs = () => LA.mv(M6, xs);
          const radPx = val => 7 + 42 * Math.sqrt(Math.max(0, val));
          const F6 = W.figure(s2.fig, { title: '6 个网页：乘一次 $M$', legend: [[start === 'v' ? 'blue' : 'gold', '各页分数'], ['ink', '链接']] });
          const r6 = new Plot(F6.body, {
            xmin: -3.5, xmax: 3.5, ymin: -2.35, ymax: 2.25, equal: true, height: 320, axes: false, grid: false,
            draw(r6) {
              const c = C(), y = Mxs(), cur = xs.map((x, i) => U.lerp(x, y[i], U.smooth(u6))), wpx = r6.sx(1);
              const col = start === 'v' ? 'blue' : 'gold';
              W6.links.forEach((out, j) => out.forEach(i => {
                const a = POS[j], b = POS[i], d = unit(LA.sub(b, a)), nrm = [-d[1], d[0]];
                const two = W6.links[i].includes(j), off = two ? 0.07 : 0;
                const ra = radPx(cur[j]) / wpx + 0.04, rb = radPx(cur[i]) / wpx + 0.06;
                const A0 = [a[0] + d[0] * ra + nrm[0] * off, a[1] + d[1] * ra + nrm[1] * off], B0 = [b[0] - d[0] * rb + nrm[0] * off, b[1] - d[1] * rb + nrm[1] * off];
                r6.arrow(A0[0], A0[1], B0[0], B0[1], { color: Theme.a('ink2', .5), width: 1.3, head: 7, glow: false });
                if (u6 > 0 && u6 < 1) {
                  const s = U.smooth(u6), share = xs[j] / out.length;
                  r6.dot(U.lerp(A0[0], B0[0], s), U.lerp(A0[1], B0[1], s), { color: c[col], r: 2 + 16 * Math.sqrt(share), alpha: 0.85 });
                }
              }));
              POS.forEach((q, i) => {
                const R = radPx(cur[i]);
                r6.px(g => { g.beginPath(); g.arc(r6.X(q[0]), r6.Y(q[1]), R, 0, Math.PI * 2); g.fillStyle = Theme.a(col, .3); g.fill(); g.lineWidth = 1.8; g.strokeStyle = c[col]; g.stroke(); });
                const out = R < 24;
                r6.label(W6.names[i], q[0], q[1], { align: 'center', size: 12, color: c.ink, dy: out ? -R - 9 : -6, bg: out });
                r6.label(U.fmt(cur[i], 3, { fixed: true }), q[0], q[1], { align: 'center', size: 11, color: c.ink2, dy: out ? R + 9 : 9, mono: true, bg: out });
              });
            },
          });
          const bMul = W.btn('乘一次 $M$', () => mul(), { small: true, icon: 'step' });
          const seg6 = W.seg([{ label: '从排名 $\\vec v$ 出发', value: 'v' }, { label: '从均匀分布出发', value: 'u' }], {
            value: start, onChange: v => {
              if (tw6) { tw6.stop(); tw6 = null; }
              start = v; xs = (v === 'v' ? V6 : U6).slice(); k6 = 0; u6 = 0;
              F6.extra.innerHTML = ''; W.legend(F6.extra, [[v === 'v' ? 'blue' : 'gold', '各页分数'], ['ink', '链接']]);
              upd6();
            },
          });
          F6.controls.append(seg6, bMul);
          F6.setCaption('圆的面积正比于分数。乘的时候，小圆点是沿着链接流过去的票。');
          const ro6 = W.readouts(s2.fig);
          const rk = W.readout('乘了几次', { parent: ro6 });
          const rc = W.readout('这一次的变化 $\\sum|M\\vec x-\\vec x|$', { parent: ro6, big: true });
          const rh = W.readout('首页', { parent: ro6, color: 'blue' });
          function mul() {
            if (tw6) return;
            tw6 = U.tween(1000, e => { u6 = e; r6.request(); }, () => {
              tw6 = null; xs = Mxs(); u6 = 0; k6++; upd6();
              if (start === 'v' && !told) {
                told = true;
                ctx.award('b3-stoch');
                more(ctx, s2.text, [W.callout(null, { kind: 'good', title: '乘了以后不变', text: '从 $\\vec v$ 出发，每个网页的分数一位小数都没变：$M\\vec v=\\vec v$。这就是"特征值 1 的特征向量"在网页上的样子。' })]);
              }
            }, x => x);
          }
          function upd6() {
            const y = Mxs();
            rk.set(String(k6));
            rc.set(U.fmt(y.reduce((s, v, i) => s + Math.abs(v - xs[i]), 0), 4, { fixed: true }));
            rh.set(U.fmt(xs[0], 3, { fixed: true }));
            rh.classList.toggle('c-blue', start === 'v'); rh.classList.toggle('c-gold', start !== 'v');
            r6.request();
          }
          upd6();
        },
      },

      /* ================= 10 应用 · 量子物理：氨分子的两个能级 ================= */
      {
        id: 'maser', kind: 'world', tag: '量子物理', title: '氨分子的两个能级',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1926 年薛定谔写下量子力学的波动方程之后，物理学家有了一条规矩：一个系统能取的**能量**，就是某个矩阵（算符）的**特征值**；处在那个能量上的状态，就是它的特征向量。',
            '氨分子 NH₃ 像一把三角伞：三个氢原子围成一个平面，氮原子在平面的一侧——上面（↑），或者下面（↓）。单看两种状态，能量一样，都是 $E_0$。',
            '可氮原子能"隧穿"过氢原子的平面，在两种状态之间串门。用一个 2×2 矩阵描述：对角线是两种状态各自的能量，$-A$ 是串门的强度：$$H=\\begin{bmatrix}E_0&-A\\\\-A&E_0\\end{bmatrix}.$$',
            '特征方程 $(E_0-E)^2-A^2=0$，两个根 $\\ck{E=E_0\\pm A}$：一个能级分裂成两个，间隔 $2A$。特征向量是 $(1,1)$ 和 $(1,-1)$——氮原子"既在上面又在下面"的两种均匀混合。',
            '能级之差对应一种光的频率：$f=\\Delta E/h$（$h$ 是普朗克常数）。氨的这个间隔约 **23.87 GHz**，是波长约 1.26 厘米的微波。',
          ]);
          W.callout(text, { kind: 'world', title: '第一台微波激射器', text: '1954 年，汤斯和同事戈登、蔡格用这条谱线做出了第一台**微波激射器**（maser）：氨分子束先穿过一个不均匀的电场，高能级的分子被聚到轴线上、低能级的被甩开，只让高能级的进入谐振腔，它们一齐放出 23.87 GHz 的微波。激光（laser）是它的光波版本；汤斯因此分享了 1964 年的诺贝尔物理学奖。' });
          U.paras(text, [
            '电场为什么能把两种分子分开？右图拖动"电场"：它把 ↑、↓ 两种状态的能量推开 $\\pm\\delta$，矩阵变成 $\\begin{bmatrix}E_0+\\delta&-A\\\\-A&E_0-\\delta\\end{bmatrix}$，能级是 $\\ck{E_0\\pm\\sqrt{A^2+\\delta^2}}$。上能级在电场里能量升高，所以被推向电场弱的地方——轴线。',
            '**这里的线性代数**：能级就是特征值。两条{k|蓝色}曲线永远不相交，即使对角线上的两个数（虚线）交叉了——串门的 $-A$ 把它们"推开"。把隧穿强度拖到 0，交叉才回来。',
          ]);

          let dl = 0, A = 11.935, which = 'lo';
          const lev = () => { const s = Math.sqrt(A * A + dl * dl); return [s, -s]; };
          const state = lo => {
            const E = lo ? -Math.sqrt(A * A + dl * dl) : Math.sqrt(A * A + dl * dl);
            let v = [A, dl - E];
            if (Math.hypot(v[0], v[1]) < 1e-9) v = lo ? (dl > 0 ? [0, 1] : [1, 0]) : (dl > 0 ? [1, 0] : [0, 1]);
            const L0 = Math.hypot(v[0], v[1]);
            return [v[0] / L0, v[1] / L0];
          };
          const F = W.figure(fig, { title: '能级随电场变化（GHz）', legend: [['blue', '能级 = 特征值'], ['ink', '对角元 $E_0\\pm\\delta$', 'dash'], ['gold', '此刻的电场']] });
          const p = new Plot(F.body, {
            xmin: -32, xmax: 62, ymin: -42, ymax: 42, height: 320, xlabel: '', ylabel: 'E', xstep: 10, ystep: 10, xfmt: x => (x > 30 ? '' : U.fmt(x, 0)),
            draw(p) {
              const c = C(), [hi, lo] = lev();
              p.fn(x => x, { color: c.ink2, width: 1.4, dash: [6, 5], from: -30, to: 30 });
              p.fn(x => -x, { color: c.ink2, width: 1.4, dash: [6, 5], from: -30, to: 30 });
              p.fn(x => Math.sqrt(A * A + x * x), { color: c.blue, width: 2.6, from: -30, to: 30 });
              p.fn(x => -Math.sqrt(A * A + x * x), { color: c.blue, width: 2.6, from: -30, to: 30 });
              p.seg(dl, -40, dl, 40, { color: c.gold, width: 1.2, dash: [4, 4], alpha: .8 });
              p.arrow(dl, lo + 1.5, dl, hi - 1.5, { color: c.violet, width: 1.6, head: 7, arrow2: true });
              p.label('ΔE/h', dl, 0, { dx: 8, size: 11.5, color: c.violet, bg: true });
              p.dot(dl, hi, { color: c.blue, r: which === 'hi' ? 6.5 : 4.5 });
              p.dot(dl, lo, { color: c.blue, r: which === 'lo' ? 6.5 : 4.5 });
              // 右侧：分子示意（先盖住这一块的网格）
              const v = state(which === 'lo'), cx = p.X(47), cy = p.Y(0), w = Math.min(54, (p.W - p.X(33)) * 0.36);
              p.px(g => { g.fillStyle = c.panel; g.fillRect(p.X(33), 0, p.W - p.X(33), p.H); g.strokeStyle = Theme.a('ink2', .25); g.beginPath(); g.moveTo(p.X(33) + .5, 0); g.lineTo(p.X(33) + .5, p.H); g.stroke(); });
              p.label('δ', 31, 0, { dy: -10, align: 'right', size: 15, math: true, color: c.ink2 });
              p.px(g => {
                g.fillStyle = Theme.a('ink2', .1); g.strokeStyle = Theme.a('ink2', .45); g.lineWidth = 1;
                g.beginPath(); g.ellipse(cx, cy, w, w * 0.32, 0, 0, Math.PI * 2); g.fill(); g.stroke();
                [0, 1, 2].forEach(k => { const t = k * 2.094 + 0.5; g.beginPath(); g.arc(cx + w * 0.8 * Math.cos(t), cy + w * 0.26 * Math.sin(t), 6, 0, Math.PI * 2); g.fillStyle = c.ink2; g.fill(); });
                [[-1, v[0]], [1, v[1]]].forEach(([sg, amp]) => {
                  const y = cy + sg * w * 0.95, a = amp * amp;
                  g.globalAlpha = 0.18 + 0.82 * a;
                  g.strokeStyle = Theme.a('ink2', .6); g.setLineDash([3, 3]);
                  [0, 1, 2].forEach(k => { const t = k * 2.094 + 0.5; g.beginPath(); g.moveTo(cx + w * 0.8 * Math.cos(t), cy + w * 0.26 * Math.sin(t)); g.lineTo(cx, y); g.stroke(); });
                  g.setLineDash([]);
                  g.beginPath(); g.arc(cx, y, 11, 0, Math.PI * 2); g.fillStyle = c.blue; g.fill();
                  g.globalAlpha = 1;
                });
              });
              p.labelPx('N ↑ ' + U.fmt(v[0] * v[0] * 100, 0) + '%', cx, cy - w * 0.95 - 22, { align: 'center', size: 11.5, color: c.ink2, bg: true });
              p.labelPx('N ↓ ' + U.fmt(v[1] * v[1] * 100, 0) + '%', cx, cy + w * 0.95 + 22, { align: 'center', size: 11.5, color: c.ink2, bg: true });
              p.labelPx(which === 'lo' ? '下能级的状态' : '上能级的状态', cx, 14, { align: 'center', base: 'top', size: 11.5, color: c.muted });
            },
          });
          const sd = W.slider({ label: '电场（$\\delta$，GHz）', min: -30, max: 30, step: 0.5, value: dl, color: 'gold', onInput: v => { dl = v; upd(); } });
          const sa = W.slider({ label: '隧穿强度 $A$', min: 0, max: 20, step: 0.005, value: A, fmt: v => U.fmt(v, 2, { fixed: true }), onInput: v => { A = v; upd(); } });
          const seg = W.seg([{ label: '看下能级', value: 'lo' }, { label: '看上能级', value: 'hi' }], { value: which, onChange: v => { which = v; upd(); } });
          F.controls.append(sd, sa, seg);
          const ro = W.readouts(fig);
          const rE = W.readout('两个能级', { parent: ro, color: 'blue' });
          const rf = W.readout('间隔 $\\Delta E/h$', { parent: ro, big: true });
          const rw = W.readout('波长', { parent: ro });
          function upd() {
            const [hi] = lev(), f = 2 * hi;
            rE.set('±' + fx(hi, 2) + ' GHz');
            rf.set(fx(f, 2) + ' GHz');
            rw.set(f < 0.05 ? '—' : U.fmt(29.9792458 / f, 2, { fixed: true }) + ' cm');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 化学：苯为什么格外稳定 ================= */
      {
        id: 'huckel', kind: 'world', tag: '化学', title: '苯为什么格外稳定',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '苯（C₆H₆）的六个碳原子连成一个环，它比化学家预料的稳定得多。为什么？',
            '1931 年，**休克尔**用了一个大胆的近似：碳原子之间那些能"流动"的 π 电子，能量只看**哪个原子和哪个相连**。把连接关系写成一张**邻接矩阵**（第 $i$、$j$ 个原子相连记 1，否则记 0），它的特征值 $x$ 就给出能级 $$E=\\alpha+x\\,\\beta,$$ $\\alpha$、$\\beta$ 是两个常数，$\\beta<0$：$x$ 越大，能量越**低**。',
            '每个能级最多放两个电子。$n$ 个碳原子贡献 $n$ 个 π 电子，从最低的能级往上放。',
            '苯的特征值是 $2,1,1,-1,-1,-2$。六个电子放进最低的三个能级：总能量 $6\\alpha+2(2+1+1)\\beta=6\\alpha+8\\beta$。要是电子只待在三个孤立的双键里（每个像乙烯，$x=\\pm1$），只有 $6\\alpha+6\\beta$。多出来的 $2\\beta$（$\\beta$ 是负数，能量更低），就是苯格外稳定的原因——化学家叫它"芳香性"。',
            '右图选一个分子，拖动滑块（或点能级图上的一条横线）选一个能级，左边画出对应的特征向量——**分子轨道**：圆的大小是这个原子上分量的大小，颜色是正负。',
          ]);
          W.callout(text, { kind: 'note', title: '一个巧合？', text: '丁二烯（四个碳原子连成一串）的特征值是 $\\pm1.618$、$\\pm0.618$——黄金比 $\\varphi$ 和 $\\varphi-1$。下一章斐波那契数列里还会见到它。' });

          const MOL = {
            eth: { label: '乙烯', P: [[-0.7, 0], [0.7, 0]], E: [[0, 1]] },
            but: { label: '丁二烯', P: [[-1.5, -0.4], [-0.5, 0.4], [0.5, -0.4], [1.5, 0.4]], E: [[0, 1], [1, 2], [2, 3]] },
            ben: { label: '苯', P: [0, 1, 2, 3, 4, 5].map(k => [Math.cos(Math.PI / 2 + k * Math.PI / 3), Math.sin(Math.PI / 2 + k * Math.PI / 3)]), E: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
            nap: { label: '萘', P: [[0, 0.5], [-0.866, 1], [-1.732, 0.5], [-1.732, -0.5], [-0.866, -1], [0, -0.5], [0.866, -1], [1.732, -0.5], [1.732, 0.5], [0.866, 1]], E: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0]] },
          };
          let key = 'ben', sel = 0, data = null;
          function build() {
            const m = MOL[key], n = m.P.length, Ad = Array.from({ length: n }, () => new Array(n).fill(0));
            m.E.forEach(([a, b]) => { Ad[a][b] = Ad[b][a] = 1; });
            const es = LA.eigSym(Ad);
            // 能级分组（简并的并排画）
            const groups = [];
            es.values.forEach((x, i) => { const g = groups.find(gg => Math.abs(gg.x - x) < 1e-6); if (g) g.idx.push(i); else groups.push({ x, idx: [i] }); });
            const occ = es.values.map((_, i) => (i < n / 2 ? 2 : 0));
            const Epi = es.values.reduce((s, x, i) => s + occ[i] * x, 0);
            data = { n, Ad, vals: es.values, vecs: es.vectors, groups, occ, Epi, deloc: Epi - n };
          }
          build();
          // 画布左边是分子，右边是能级图（像素坐标）
          const lay = p => ({ mx: p.W * 0.3, my: p.H * 0.5, ms: Math.min(p.W * 0.13, p.H * 0.27), lx0: p.W * 0.62, lx1: p.W - 18, ly: x => p.H * 0.5 + x * Math.min(p.H * 0.16, 62) });
          const F = W.figure(fig, { title: '分子与能级（休克尔近似）', legend: [['blue', '分量为正'], ['accent', '分量为负'], ['gold', '电子']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C(), m = MOL[key], Ly = lay(p), v = data.vecs.map(r => r[sel]);
              const P = m.P.map(q => [Ly.mx + q[0] * Ly.ms, Ly.my - q[1] * Ly.ms]);
              p.px(g => {
                g.strokeStyle = Theme.a('ink2', .7); g.lineWidth = 2.4;
                m.E.forEach(([a, b]) => { g.beginPath(); g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); g.stroke(); });
                P.forEach((q, i) => {
                  const amp = v[i], R = 4 + Ly.ms * 0.5 * Math.abs(amp);
                  if (Math.abs(amp) > 1e-6) { g.beginPath(); g.arc(q[0], q[1], R, 0, Math.PI * 2); g.fillStyle = Theme.a(amp > 0 ? 'blue' : 'accent', .38); g.fill(); g.lineWidth = 1.6; g.strokeStyle = amp > 0 ? c.blue : c.accent; g.stroke(); }
                  g.beginPath(); g.arc(q[0], q[1], 3.6, 0, Math.PI * 2); g.fillStyle = c.ink; g.fill();
                });
                // 能级图
                g.strokeStyle = c.axis; g.lineWidth = 1;
                g.beginPath(); g.moveTo(Ly.lx0 - 10, Ly.ly(2.6)); g.lineTo(Ly.lx0 - 10, Ly.ly(-2.6)); g.stroke();
                const wBar = (Ly.lx1 - Ly.lx0) * 0.42;
                data.groups.forEach(gr => {
                  const k = gr.idx.length, gap = 8, tot = k * wBar / Math.max(1, k * 0.75) + (k - 1) * gap, bw = (tot - (k - 1) * gap) / k;
                  gr.idx.forEach((i, s) => {
                    const x0 = Ly.lx0 + 6 + s * (bw + gap), y = Ly.ly(gr.x), on = i === sel;
                    g.strokeStyle = on ? c.blue : c.ink2; g.lineWidth = on ? 3 : 1.8;
                    g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + bw, y); g.stroke();
                    for (let e = 0; e < data.occ[i]; e++) {
                      const ex = x0 + bw * (e ? 0.64 : 0.36), up = e === 0;
                      g.strokeStyle = c.gold; g.fillStyle = c.gold; g.lineWidth = 1.6;
                      g.beginPath(); g.moveTo(ex, y + 8); g.lineTo(ex, y - 8); g.stroke();
                      const hy = up ? y - 9 : y + 9, dir = up ? 1 : -1;
                      g.beginPath(); g.moveTo(ex, hy); g.lineTo(ex - 3.5, hy + dir * 5); g.lineTo(ex + 3.5, hy + dir * 5); g.closePath(); g.fill();
                    }
                  });
                });
              });
              data.groups.forEach((gr, k) => p.labelPx('α ' + (gr.x >= 0 ? '+ ' : '− ') + (Math.abs(Math.abs(gr.x) - 1) < 1e-9 ? '' : U.fmt(Math.abs(gr.x), 3)) + 'β', Ly.lx0 - 16, Ly.ly(gr.x), { align: 'right', size: 10.5, color: data.groups[k].idx.includes(sel) ? c.blue : c.muted, mono: true }));
              p.labelPx('能量 ↑', Ly.lx0 - 10, Math.max(14, Ly.ly(-2.6) - 4), { align: 'center', base: 'bottom', size: 11, color: c.muted });
            },
          });
          p.pointer({
            down: (x, y) => {
              const Ly = lay(p), px = p.X(x), py = p.Y(y);
              if (px < Ly.lx0 - 20) return false;
              let best = -1, bd = 1e9;
              data.vals.forEach((v, i) => { const d = Math.abs(Ly.ly(v) - py); if (d < bd) { bd = d; best = i; } });
              if (best >= 0 && bd < 16) {
                const gr = data.groups.find(g2 => g2.idx.includes(best));
                sel = gr.idx.length > 1 && gr.idx.includes(sel) ? gr.idx[(gr.idx.indexOf(sel) + 1) % gr.idx.length] : best;
                sk.value = sel + 1; upd();
              }
              return true;
            },
          });
          const seg = W.seg(Object.keys(MOL).map(k => ({ label: MOL[k].label, value: k })), { value: key, onChange: v => { key = v; build(); sel = 0; sk.input.max = data.n; sk.value = 1; upd(); } });
          const sk = W.slider({ label: '能级（从低到高）', min: 1, max: data.n, step: 1, value: 1, decimals: 0, fmt: v => '第 ' + Math.round(v) + ' 个', onInput: v => { sel = Math.round(v) - 1; upd(); } });
          F.controls.append(seg, sk);
          F.setCaption('能级图里越往下能量越低（$\\beta<0$），并排的横线是相同的特征值。');
          const ro = W.readouts(fig);
          const rx = W.readout('这个能级的特征值 $x$', { parent: ro, color: 'blue' });
          const rE = W.readout('π 电子总能量', { parent: ro });
          const rD = W.readout('比孤立的双键多', { parent: ro, big: true });
          function upd() {
            rx.set(fx(data.vals[sel], 3));
            rE.set(data.n + 'α ' + (data.Epi >= 0 ? '+ ' : '− ') + fx(Math.abs(data.Epi), 3) + 'β');
            rD.set(fx(data.deloc, 3) + 'β');
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用 · 流行病学：一个病人传染几个人 ================= */
      {
        id: 'r0', kind: 'world', tag: '流行病学', title: '一个病人传染几个人',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一个病人平均传染几个人？这个数叫**基本再生数** $R_0$。$R_0>1$，病例一代比一代多；$R_0<1$，疫情慢慢熄灭。',
            '可人群并不一样：孩子在学校里天天挨着坐，大人在单位、在家里。把人分成两群，排一张表 $K$（**下一代矩阵**）：第 $j$ 列是一个第 $j$ 群的病人，平均在两群里各造成多少新病例。下面的数都是示意： $$K=\\begin{bmatrix}1.6s&0.4m\\\\0.5m&0.7\\end{bmatrix}\\quad\\begin{matrix}\\leftarrow\\text{孩子}\\\\\\leftarrow\\text{大人}\\end{matrix}$$ $s$ 是学校里的接触，$m$ 是孩子和大人之间的接触。',
            '一代一代地传：$\\vec x_{k+1}=K\\vec x_k$。传了很多代以后，病例每一代乘一个固定的倍数——就是 $K$ 最大的特征值。1990 年，迪克曼、赫斯特贝克与梅茨把它定义为 $R_0$。',
            '拖动两个滑块，看 $R_0$ 什么时候降到 1 以下。也看看柱子上方每一代比上一代多几倍：几代之后就稳定在 $R_0$。',
          ]);
          W.callout(text, { kind: 'key', title: '只看对角线不够', text: '把 $s$ 调到 0.5：孩子传孩子 0.8、大人传大人 0.7，各自都小于 1——可 $R_0$ 仍是 1.2。孩子把病带给大人，大人又带回给孩子，这一圈"回声"让病传下去。要知道整体会不会蔓延，得解特征方程。' });
          U.paras(text, [
            '**这里的线性代数**：$R_0$ 是特征方程 $\\lambda^2-\\operatorname{tr}K\\,\\lambda+\\det K=0$ 较大的根。$R_0=1$ 的分界，正是 $\\lambda=1$ 成为根的时刻：$1-\\operatorname{tr}K+\\det K=0$。',
          ]);

          let s = 1, m = 1;
          const K = () => [[1.6 * s, 0.4 * m], [0.5 * m, 0.7]];
          const R0 = () => { const r = quadRoots(tr2(K()), det2(K())); return r.length ? r[0] : NaN; };
          const NG = 8;
          const gens = () => { const out = [[1, 0]]; for (let k = 1; k <= NG; k++) out.push(LA.mv(K(), out[k - 1])); return out; };
          const F = W.figure(fig, { title: '一代又一代（从 1 个生病的孩子开始，示意）', legend: [['green', '孩子'], ['accent', '大人'], ['blue', '$R_0$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), G = gens(), tot = G.map(x => x[0] + x[1]), top = Math.max(...tot) * 1.12;
              const x0 = 46, x1 = p.W - 14, y0 = 30, y1 = p.H - 30, bw = (x1 - x0) / (NG + 1);
              const Y = v => y1 - (y1 - y0) * v / top;
              p.px(g => {
                g.strokeStyle = c.axis; g.lineWidth = 1;
                g.beginPath(); g.moveTo(x0, y0 - 8); g.lineTo(x0, y1); g.lineTo(x1, y1); g.stroke();
                G.forEach((x, k) => {
                  const bx = x0 + k * bw + bw * 0.18, w = bw * 0.64;
                  g.fillStyle = Theme.a('green', .55); g.fillRect(bx, Y(x[0]), w, y1 - Y(x[0]));
                  g.fillStyle = Theme.a('accent', .55); g.fillRect(bx, Y(x[0] + x[1]), w, Y(x[0]) - Y(x[0] + x[1]));
                });
                const r = R0();
                if (isFinite(r)) {
                  g.strokeStyle = c.blue; g.setLineDash([5, 4]); g.lineWidth = 1.4; g.beginPath();
                  for (let k = 2; k <= NG; k++) { const px = x0 + k * bw + bw / 2, py = Y(tot[2] * Math.pow(r, k - 2)); if (k > 2) g.lineTo(px, py); else g.moveTo(px, py); }
                  g.stroke(); g.setLineDash([]);
                }
              });
              G.forEach((x, k) => {
                const bx = x0 + k * bw + bw / 2;
                p.labelPx(String(k), bx, y1 + 6, { align: 'center', base: 'top', size: 10.5, color: c.muted, num: true });
                if (k && tot[k - 1] > 1e-9) p.labelPx('×' + U.fmt(tot[k] / tot[k - 1], 2, { fixed: true }), bx, Math.max(y0 - 10, Y(tot[k]) - 12), { align: 'center', size: 10, color: c.ink2, mono: true });
              });
              p.labelPx('第几代', x1, y1 + 18, { align: 'right', base: 'top', size: 10.5, color: c.muted });
              p.labelPx(U.fmt(top / 1.12, 1), x0 - 6, Y(top / 1.12), { align: 'right', size: 10.5, color: c.muted, num: true });
              p.labelPx('病例', 6, 10, { size: 11, color: c.muted, base: 'top' });
            },
          });
          const eq = eqStrip(F);
          const ss = W.slider({ label: '学校里的接触 $s$', min: 0, max: 1.5, step: 0.05, value: s, color: 'green', onInput: v => { s = v; upd(); } });
          const sm = W.slider({ label: '孩子与大人之间 $m$', min: 0, max: 1.5, step: 0.05, value: m, color: 'accent', onInput: v => { m = v; upd(); } });
          F.controls.append(ss, sm);
          const ro = W.readouts(fig);
          const rR = W.readout('$R_0$（最大特征值）', { parent: ro, color: 'blue', big: true });
          const rd = W.readout('对角线 $K_{11}$ · $K_{22}$', { parent: ro });
          const rC = W.readout('结论', { parent: ro });
          function upd() {
            const k = K(), r = R0();
            rR.set(fx(r, 3));
            rd.set(fx(k[0][0]) + ' · ' + fx(k[1][1]));
            rC.set(r > 1.0005 ? '蔓延' : r < 0.9995 ? '熄灭' : '临界');
            rR.classList.toggle('c-accent', r > 1.0005); rR.classList.toggle('c-blue', r <= 1.0005);
            eq.innerHTML = U.tex('K=' + LA.texMat(k, { dec: 2 }) + ',\\quad ' + quadTex(tr2(k), det2(k), 2) + '=0\\ \\Rightarrow\\ R_0=' + tn(r, 3), false);
            p.request();
          }
          upd();
        },
      },

      /* ================= 13 高观点：不解方程，先圈出特征值 ================= */
      {
        id: 'gersh', kind: 'deep', title: '不解方程，先圈出特征值',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '特征方程的次数一高就没法直接解。可很多时候我们并不需要精确的 $\\lambda$，只想知道它**大概在哪**：会不会大于 1？有没有负的？有没有不解方程的办法？' });
          U.paras(text, [
            '1931 年，**格什戈林**给出一个简单得出奇的估计：看矩阵的第 $i$ 行，以对角元 $a_{ii}$ 为圆心、以这一行其余各数的绝对值之和 $R_i$ 为半径画一个圆盘。',
          ]);
          W.keybox(text, {
            title: '格什戈林圆盘定理', tex: '|\\ck{\\lambda}-a_{ii}|\\le R_i=\\sum_{j\\ne i}|a_{ij}|\\quad\\text{对某一个 }i\\text{ 成立}',
            note: '每个特征值都落在某一个圆盘里。圆盘互不重叠时，每个圆盘里恰好一个。',
          });
          U.paras(text, [
            '为什么？设 $A\\vec v=\\lambda\\vec v$，挑出 $\\vec v$ 里绝对值最大的分量 $v_i$。第 $i$ 行说：$(\\lambda-a_{ii})v_i=\\sum_{j\\ne i}a_{ij}v_j$。右边每个 $|v_j|\\le|v_i|$，所以右边的绝对值不超过 $R_i|v_i|$。两边除以 $|v_i|$，就是 $|\\lambda-a_{ii}|\\le R_i$。',
            '为什么是"盘"而不是一段区间？特征值可能不是实数（第二章的旋转），那时它们住在一个平面上，圆盘是为它们准备的。这里的例子特征值都是实数，看圆盘盖住数轴的那一段就够了。',
            '右图拖动圆心（对角元），或者把"非对角元"调小：圆盘越小，特征值越贴近对角元。对角元"占优"的矩阵，特征值一眼就能估出来。',
            '按**列**画也一样（矩阵和它的转置特征值相同）。换成"每列和为 1"：第 $j$ 列的圆心是 $m_{jj}$，半径是这一列其余的数之和 $1-m_{jj}$。每个圆盘的最右端都恰好是 1！',
          ]);
          W.callout(text, { kind: 'deep', title: '终极问题', text: '所以每列和为 1 的非负矩阵，**所有**特征值都满足 $|\\lambda|\\le1$：上一幕找到的特征值 1，已经是最大的了。这是"一遍遍地乘，排名会稳定下来"的前提——第四章、终章会用到。网页矩阵的对角元都是 0（不链接自己），每个圆盘都是以 0 为圆心、半径为 1 的圆。' });

          const OFF = [[0, 0.9, 0.4], [0.9, 0, 0.7], [0.4, 0.7, 0]];
          const P0 = [[0.5, 0.3, 0.2], [0.3, 0.6, 0.1], [0.2, 0.1, 0.7]];
          const COL = ['green', 'accent', 'violet'];
          let mode = 'sym', dg = [-1, 1.2, 3.4], t = 1;
          const Mat = () => {
            if (mode === 'sym') return OFF.map((r, i) => r.map((v, j) => (i === j ? dg[i] : t * v)));
            return P0.map((r, i) => r.map((v, j) => (i === j ? 1 + t * (v - 1) : t * v)));
          };
          const discs = () => { const M = Mat(); return M.map((r, i) => ({ c: M[i][i], R: r.reduce((s, v, j) => s + (j === i ? 0 : Math.abs(v)), 0) })); };
          const eigs = () => LA.eigSym(Mat()).values;
          const VIEW = { sym: [-4.4, 6.4, -2.6, 2.6], sto: [-1.7, 1.8, -1.2, 1.2] };
          const F = W.figure(fig, { title: '圆盘与特征值', class: 'ce-lg', legend: [['green', '第 1 行'], ['accent', '第 2 行'], ['violet', '第 3 行'], ['blue', '特征值']] });
          const p = new Plot(F.body, {
            xmin: VIEW.sym[0], xmax: VIEW.sym[1], ymin: VIEW.sym[2], ymax: VIEW.sym[3], equal: true, height: 290, xlabel: '', ylabel: '', xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), D = discs();
              if (mode === 'sto') { p.circle(0, 0, 1, { color: c.ink2, width: 1.2, dash: [5, 4], glow: false }); p.label('|λ| = 1', 0.72, 0.82, { size: 11.5, color: c.ink2, bg: true }); }
              D.forEach((d, i) => {
                p.circle(d.c, 0, Math.max(d.R, 1e-3), { fill: Theme.a(COL[i], .1), color: Theme.a(COL[i], .85), width: 1.6, glow: false });
                p.seg(d.c - d.R, 0, d.c + d.R, 0, { color: c[COL[i]], width: 4, alpha: .55, glow: false });
              });
              const hh = (p.v.ymax - p.v.ymin) * 0.07;
              eigs().forEach((l, i) => {
                p.seg(l, -hh, l, hh, { color: c.blue, width: 2.4 });
                p.dot(l, hh, { color: c.blue, r: 4.5 });
                p.tex('g' + i, '\\ck{' + tn(l, 2) + '}', l, hh, { dy: -14 - (i % 2) * 15, size: 12.5, bg: true });
              });
              if (mode === 'sym') D.forEach((d, i) => p.tex('d' + i, '\\htmlClass{m-' + ({ green: 'd', accent: 't', violet: 'v' })[COL[i]] + '}{a_{' + (i + 1) + (i + 1) + '}}', d.c, 0, { dy: 22, size: 12.5 }));
            },
          });
          [0, 1, 2].forEach(i => p.handle({ get: () => [discs()[i].c, 0], color: COL[i], hidden: () => mode !== 'sym', set: x => { dg[i] = Math.round(U.clamp(x, -3.5, 5.5) * 10) / 10; upd(); } }));
          const seg = W.seg([{ label: '对称矩阵', value: 'sym' }, { label: '每列和为 1', value: 'sto' }], { value: mode, onChange: v => { mode = v; const w = VIEW[v]; p.setView(w[0], w[1], w[2], w[3]); const rc = v === 'sym' ? '行' : '列'; F.extra.innerHTML = ''; W.legend(F.extra, [['green', '第 1 ' + rc], ['accent', '第 2 ' + rc], ['violet', '第 3 ' + rc], ['blue', '特征值']]); upd(); } });
          const st = W.slider({ label: '非对角元 ×', min: 0, max: 2, step: 0.05, value: t, onInput: v => { t = v; upd(); } });
          F.controls.append(seg, st);
          const eq = eqStrip(F);
          const ro = W.readouts(fig);
          const rE = W.readout('特征值', { parent: ro, color: 'blue' });
          const rM = W.readout('最大的 $|\\lambda|$', { parent: ro, big: true });
          const rC = W.readout('都在某个圆盘里？', { parent: ro });
          function upd() {
            const M = Mat(), D = discs(), es = eigs();
            rE.set(es.map(l => lamStr(l)).join(', '));
            rM.set(fx(Math.max(...es.map(Math.abs)), 3));
            const ok = es.every(l => D.some(d => Math.abs(l - d.c) <= d.R + 1e-9));
            rC.set(ok ? '是 ✓' : '否');
            eq.innerHTML = U.tex((mode === 'sym' ? 'A=' : 'M=') + LA.texMat(M, { dec: 2 }), false);
            F.setCaption(mode === 'sym' ? '彩色的点是对角元（圆心），可以沿数轴拖动。粗线是圆盘盖住数轴的那一段。' : '按列画圆盘：每个都以 1 为最右端，全都在虚线的单位圆里。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 14 高观点（增补）：五次以上没有公式，那怎么算？（两节） ================= */
      {
        id: 'abel', kind: 'deep', title: '五次以上没有公式，那怎么算？',
        render(body, ctx) {
          /* ---- 第一节：QR 算法 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '本章说过，五次以上的方程没有求根公式；伴随矩阵又说明，求特征值和解多项式方程一样难。可 5×5、几十亿×几十亿的矩阵天天都要算特征值。没有公式，计算机到底怎么算？' });
          U.paras(s1.text, [
            '二次方程的求根公式古已有之；三次、四次的公式在 16 世纪的意大利被找到，卡尔达诺 1545 年的《大术》发表了它们。此后两百多年，许多人都在找五次方程的公式。',
            '1824 年，年轻的挪威数学家**阿贝尔**自费印了一本小册子，证明：一般的五次方程，不可能用系数经有限次加、减、乘、除和开方把根写出来。几年后，法国的**伽罗瓦**给出了判断一个具体方程能否用根式求解的方法；他 1832 年死于决斗，年仅 20 岁，遗稿 1846 年才由刘维尔整理发表。按他的理论，$\\lambda^5-\\lambda-1=0$ 就不能用根式求解。',
            '所以 $5\\times5$ 以上的特征值没有公式，只能一步步逼近——**数值计算**。今天最成功的办法叫 **QR 算法**。它要用到一个工具：',
          ]);
          W.keybox(s1.text, {
            title: '定义　QR 分解',
            tex: 'A=QR,\\qquad Q^{\\mathsf T}Q=I,\\quad R\\ \\text{上三角}',
            note: '$Q$ 的列两两垂直、长度为 1（**正交矩阵**，于是 $Q^{-1}=Q^{\\mathsf T}$），$R$ 是上三角矩阵。每个方阵都能这样分解；卷三细讲，这里当它是一个黑箱。',
          });
          U.paras(s1.text, [
            '怎么分解：把 $A$ 的列 $\\vec a_1,\\vec a_2,\\dots$ 一个个"扶正"。$\\vec q_1$ 是 $\\vec a_1$ 方向的单位向量；$\\vec a_2$ 减掉它沿 $\\vec q_1$ 的分量，剩下的部分单位化成 $\\vec q_2$；如此下去（**格拉姆—施密特正交化**）。每个 $\\vec a_j$ 只用到 $\\vec q_1,\\dots,\\vec q_j$，记录系数的 $R$ 就是上三角的。',
          ]);
          W.keybox(s1.text, {
            title: '算法　QR 算法',
            tex: '\\begin{aligned}&A_0=A\\\\&A_k=Q_kR_k\\qquad(\\text{QR 分解})\\\\&A_{k+1}=R_kQ_k\\qquad(\\text{倒过来乘})\\end{aligned}',
            note: '英国的弗朗西斯（论文发表于 1961—1962 年）与苏联的库布拉诺夫斯卡娅（1961）各自提出。2000 年，美国的《计算科学与工程》杂志把它列为"20 世纪十大算法"之一。',
          });
          U.paras(s1.text, [
            '**为什么特征值不变**　由 $A_k=Q_kR_k$ 得 $R_k=Q_k^{\\mathsf T}A_k$，所以 $$A_{k+1}=R_kQ_k=Q_k^{\\mathsf T}A_kQ_k=Q_k^{-1}A_kQ_k.$$ 每一步都是相似变换，而相似矩阵的特征多项式相同（「代数重数与几何重数」一幕证过）。$A_1,A_2,\\dots$ 的特征值和 $A$ 一模一样。',
            '**为什么会变成三角形**（这里只说结论）：若特征值的模互不相同，$|\\lambda_1|>|\\lambda_2|>\\cdots>|\\lambda_n|$（另有一个通常成立的技术条件），则 $A_k$ 对角线以下的元素趋于 0，第 $(i+1,i)$ 个大约每步乘 $|\\lambda_{i+1}/\\lambda_i|$；对角线上依次留下 $\\lambda_1,\\dots,\\lambda_n$。',
            '它和第四章"一遍遍地乘"是一家人：可以验证 $A^k=(Q_1Q_2\\cdots Q_k)(R_k\\cdots R_2R_1)$——$Q_1\\cdots Q_k$ 正是把 $A^k$ 的各列一起"扶正"的结果，相当于同时对一整组向量做幂迭代。',
            '右图是一个 5×5 矩阵的 $A_k$：格子越亮，数的绝对值越大（对角线下方用朱色）。按"迭代一次"或"自动"，看对角线以下慢慢变暗。右边是对角元与真实特征值之差，纵轴是对数刻度：每下降一格，误差缩小到万分之一。',
            '"有复根"那一个：一对复特征值不会出现在对角线上——实矩阵的 $A_k$ 永远是实的。它们留在一个 2×2 的小块里（虚线框），小块的特征值才是那对复数。"$\\lambda^5-\\lambda-1$"是「每个多项式都是特征多项式」一幕的伴随矩阵：五个根没有根式，QR 算法照样一位一位地逼近它们；只是有两个根的模很接近（约 1.17 与 1.10），这一处收敛得很慢，几百步才准确到 7 位。第二节说的"位移"能让它快得多。',
          ]);

          const PRE = {
            sym: { label: '对称', A: [[6, 2, 1, 0, 1], [2, 5, 1, 1, 0], [1, 1, 4, 1, 1], [0, 1, 1, 3, 1], [1, 0, 1, 1, 2]] },
            cx: { label: '有复根', A: [[1, 3, 0, 1, -2], [-2, 4, 2, 4, 0], [3, 0, 0, 0, 2], [2, 1, 0, 0, 0], [0, 3, 2, 0, 0]] },
            quint: { label: '$\\lambda^5-\\lambda-1$', A: [[0, 0, 0, 1, 1], [1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0]] },
          };
          const KMAX = 300, NN = 5;
          let key = 'sym', Ak = null, k = 0, hist = [], truth = [], timer = null, told = false;
          /** 从 A_k 读出特征值的近似：对角元；有复特征值的 2×2 小块算出那对复数 */
          function blocksOf(M) {
            const sc = Math.max(1e-300, ...M.flat().map(Math.abs)), out = [];
            for (let i = 0; i < NN;) {
              if (i < NN - 1 && Math.abs(M[i + 1][i]) > 1e-10 * sc) {
                const a = M[i][i], b = M[i][i + 1], c = M[i + 1][i], d = M[i + 1][i + 1], t = a + d, D = t * t / 4 - (a * d - b * c);
                if (D < 0) { out.push({ i, size: 2, z: [[t / 2, Math.sqrt(-D)], [t / 2, -Math.sqrt(-D)]] }); i += 2; continue; }
              }
              out.push({ i, size: 1, z: [[M[i][i], 0]] }); i++;
            }
            return out;
          }
          function errors(M) {
            const est = blocksOf(M).flatMap(b => b.z), used = [];
            return truth.map(z => {
              let bi = -1, bd = Infinity;
              est.forEach((e, i) => { const d = cabs(csub(e, z)); if (!used[i] && d < bd) { bd = d; bi = i; } });
              if (bi >= 0) used[bi] = true;
              return bd;
            });
          }
          Ak = PRE[key].A.map(r => r.slice()); truth = LA.eigvals(Ak); hist = [errors(Ak)];
          const sci = x => { const e = Math.floor(Math.log10(x)); return U.fmt(x / Math.pow(10, e), 1) + '×10' + supNum(e); };
          const F = W.figure(s1.fig, { title: 'QR 算法：$A_k$ 一步步变成三角形', class: 'ce-lg', legend: [['ink', '$|a_{ij}|$ 越大越亮'], ['accent', '对角线下方'], ['blue', '对角线 · 特征值']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: w => (w < 560 ? Math.round(w * 1.3) : 300), axes: false, grid: false,
            draw(p) {
              const c = C(), wide = p.W >= 560 || p.H < p.W * 0.95, roomy = p.W >= 560, M = Ak;
              const hs = wide ? Math.min(p.H - 36, p.W * (roomy ? 0.44 : 0.5)) : Math.min(p.W - 24, p.H * 0.5);
              const cs = hs / NN, x0 = wide ? 14 : (p.W - hs) / 2, y0 = wide ? (p.H - hs) / 2 + 8 : 22;
              const blocks = blocksOf(M);
              p.labelPx('A', x0, y0 - 14, { size: 13, math: true, color: c.ink2 });
              p.labelPx(String(k), x0 + 10, y0 - 9, { size: 10, num: true, color: c.ink2 });
              p.px(g => {
                for (let i = 0; i < NN; i++) for (let j = 0; j < NN; j++) {
                  const a = Math.abs(M[i][j]), lg = a < 1e-16 ? -16 : Math.log10(a), t = U.clamp((lg + 12) / 13, 0, 1);
                  const col = i > j ? 'accent' : i === j ? 'blue' : 'ink2';
                  g.fillStyle = Theme.a(col, 0.04 + 0.62 * Math.pow(t, 1.6));
                  p._rr(x0 + j * cs + 2, y0 + i * cs + 2, cs - 4, cs - 4, 5); g.fill();
                  if (i === j) { g.strokeStyle = Theme.a('blue', .75); g.lineWidth = 1.4; p._rr(x0 + j * cs + 2, y0 + i * cs + 2, cs - 4, cs - 4, 5); g.stroke(); }
                }
                g.setLineDash([4, 3]); g.strokeStyle = c.blue; g.lineWidth = 1.4;
                blocks.filter(b => b.size === 2).forEach(b => { p._rr(x0 + b.i * cs - 1, y0 + b.i * cs - 1, 2 * cs + 2, 2 * cs + 2, 7); g.stroke(); });
                g.setLineDash([]);
              });
              const fs = Math.max(9, Math.min(13, cs * 0.24));
              if (cs >= 30) for (let i = 0; i < NN; i++) for (let j = 0; j < NN; j++) {
                const a = Math.abs(M[i][j]), lg = a < 1e-16 ? -16 : Math.log10(a);
                p.labelPx(tiny(M[i][j]), x0 + (j + 0.5) * cs, y0 + (i + 0.5) * cs + 1, { align: 'center', size: fs, mono: true, color: i === j ? c.ink : c.ink2, alpha: lg < -3 ? 0.55 : 1 });
              }
              // 误差图（对数刻度）
              const ax0 = wide ? x0 + hs + (roomy ? 58 : 40) : 50, ax1 = p.W - (roomy ? 56 : 46), ay0 = wide ? y0 : y0 + hs + 30, ay1 = wide ? y0 + hs : p.H - 24;
              if (ax1 - ax0 < 60 || ay1 - ay0 < 40) return;
              const LO = -14, HI = 2, kx = Math.max(20, Math.ceil(k / 20) * 20);
              const X = t => ax0 + (ax1 - ax0) * t / kx, Y = lg => ay1 - (ay1 - ay0) * (U.clamp(lg, LO, HI) - LO) / (HI - LO);
              p.px(g => {
                g.strokeStyle = c.axis; g.lineWidth = 1;
                g.beginPath(); g.moveTo(ax0, ay0); g.lineTo(ax0, ay1); g.lineTo(ax1, ay1); g.stroke();
                g.strokeStyle = Theme.a('ink2', .14);
                [0, -4, -8, -12].forEach(d => { g.beginPath(); g.moveTo(ax0, Y(d) + .5); g.lineTo(ax1, Y(d) + .5); g.stroke(); });
              });
              [0, -4, -8, -12].forEach(d => p.labelPx('10' + supNum(d), ax0 - 6, Y(d), { align: 'right', size: 10.5, num: true, color: c.muted }));
              p.labelPx('0', ax0, ay1 + 9, { align: 'center', size: 10, num: true, color: c.muted });
              p.labelPx(String(kx), ax1, ay1 + 9, { align: 'center', size: 10, num: true, color: c.muted });
              p.labelPx('k', (ax0 + ax1) / 2, ay1 + 10, { align: 'center', size: 12, math: true, color: c.muted });
              p.labelPx('|对角元 − 特征值|', ax0 + 6, ay0 - 8, { size: 10.5, color: c.muted });
              const ends = [];
              truth.forEach((z, i) => {
                const al = 1 - i * 0.14;
                p.px(g => {
                  g.strokeStyle = Theme.a('blue', al); g.lineWidth = 1.8; g.beginPath();
                  hist.forEach((e, t) => { const px = X(t), py = Y(Math.log10(Math.max(e[i], 1e-16))); if (t) g.lineTo(px, py); else g.moveTo(px, py); });
                  g.stroke();
                });
                if (z[1] >= 0) ends.push({ y: Y(Math.log10(Math.max(hist[hist.length - 1][i], 1e-16))), s: cStr(z, 2), al });
              });
              ends.sort((a, b) => a.y - b.y);
              for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 12);
              ends.forEach(e => p.labelPx(e.s, X(k) + 6, Math.min(ay1 + 4, e.y), { size: 10, color: c.blue, alpha: e.al, bg: true }));
            },
          });
          const seg = W.seg(Object.keys(PRE).map(kk => ({ label: PRE[kk].label, value: kk })), { value: key, onChange: v => { key = v; reset(); } });
          const bStep = W.btn('迭代一次', () => { stop(); step(); upd(); }, { small: true, icon: 'step' });
          const play = W.playBtn(on => { if (on) start(); else stop(); }, { small: true, label: '自动' });
          const bReset = W.btn('重来', () => reset(), { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, bStep, play, bReset);
          F.setCaption('很小的数只写出数量级，例如 10⁻⁵。真实特征值由另一种算法事先算好，只用来量误差。');
          const ro = W.readouts(s1.fig);
          const rK = W.readout('迭代次数 $k$', { parent: ro, color: 'gold' });
          const rE = W.readout('最大误差', { parent: ro, big: true });
          const rN = W.readout('已准确到 8 位', { parent: ro });
          const rT = W.readout('真实特征值', { parent: ro, color: 'blue' });
          function step() { if (k >= KMAX) return; Ak = qrStep(Ak); k++; hist.push(errors(Ak)); }
          function start() {
            if (k >= KMAX || Math.max(...hist[hist.length - 1]) < 1e-13) reset();
            play.playing = true;
            timer = U.interval(() => {
              const n = k < 20 ? 1 : k < 60 ? 2 : 4;
              for (let t = 0; t < n; t++) step();
              upd();
              if (k >= KMAX || Math.max(...hist[hist.length - 1]) < 1e-13) stop();
            }, 120);
          }
          function stop() { if (timer) { clearInterval(timer); timer = null; } play.playing = false; }
          function reset() {
            stop();
            Ak = PRE[key].A.map(r => r.slice()); k = 0;
            truth = LA.eigvals(Ak);
            hist = [errors(Ak)];
            upd();
          }
          function upd() {
            const e = hist[hist.length - 1], mx = Math.max(...e);
            rK.set(String(k));
            rE.set(mx < 1e-14 ? '< 10⁻¹⁴' : mx < 1e-3 ? sci(mx) : U.fmt(mx, 3));
            rN.set(e.filter(x => x < 1e-8).length + ' / ' + NN);
            rT.set(eigStr(truth, 2));
            if (!told && mx < 1e-6) {
              told = true;
              ctx.award('b3-qr');
              more(ctx, s1.text, [W.callout(null, { kind: 'good', title: '对角线上留下了特征值', text: '迭代 ' + k + ' 次，五个特征值都准确到了小数点后 6 位。每一步只做了一次 QR 分解和一次矩阵乘法——没有解任何方程。' })]);
            }
            p.request();
          }
          reset();

          /* ---- 第二节：舒尔定理 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, ['QR 算法最后逼近的那个三角形，有一个定理保证它存在：']);
          W.keybox(s2.text, {
            title: '定理（舒尔，1909）',
            tex: 'A=UTU^{-1},\\qquad T\\ \\text{上三角}',
            note: '任何复方阵都相似于一个上三角矩阵 $T$，而且可以选 $U$ 的列两两垂直、长度为 1（"酉矩阵"，正交矩阵的复数版本）。$T$ 的对角线就是 $A$ 的全部特征值。实矩阵若有非实的特征值，在实数范围内只能做到"拟上三角"：对角线上是 1×1 和 2×2 的块——正是上一节看到的。',
          });
          U.paras(s2.text, [
            '**证明**（特征值都是实数的情形）对 $n$ 归纳，$n=1$ 显然。取一个特征值 $\\lambda_1$ 和单位特征向量 $\\vec q_1$，用格拉姆—施密特把它扩充成 $\\mathbb R^n$ 中一组两两垂直的单位向量 $\\vec q_1,\\dots,\\vec q_n$，排成正交矩阵 $Q$。',
            '$AQ$ 的第一列是 $A\\vec q_1=\\lambda_1\\vec q_1$，所以 $Q^{\\mathsf T}AQ$ 的第一列是 $(\\lambda_1,0,\\dots,0)$：$$Q^{\\mathsf T}AQ=\\begin{bmatrix}\\lambda_1&*\\\\0&A_1\\end{bmatrix}.$$',
            '由「n×n 的特征多项式」一幕的分块三角定理，$A_1$ 的特征值就是 $A$ 其余的特征值，也都是实数。按归纳假设 $A_1=U_1T_1U_1^{\\mathsf T}$；令 $U=Q\\begin{bmatrix}1&0\\\\0&U_1\\end{bmatrix}$，它仍是正交矩阵，且 $$U^{\\mathsf T}AU=\\begin{bmatrix}\\lambda_1&*\\\\0&T_1\\end{bmatrix}$$ 是上三角的。复数的情形一字不改，只是向量换成复向量。',
          ]);
          W.qed(s2.text);
          U.paras(s2.text, [
            '2×2 时看得最清楚。右图转动一组互相垂直的单位向量 $\\ci{\\vec q_1},\\cj{\\vec q_2}$，把 $A$ 写在这组基下：$T=Q^{\\mathsf T}AQ$。左下角 $t_{21}=\\vec q_2\\cdot A\\vec q_1$ 是 $\\cb{A\\vec q_1}$ 偏离 $\\vec q_1$ 方向的那一点。转到 $\\vec q_1$ 落在{k|特征方向}上，$t_{21}=0$：$T$ 成了上三角——舒尔形。',
            '换成"复特征值"（一个旋转）：$A\\vec q_1$ 总被转开，$t_{21}$ 怎么转都不为 0。实数范围里只能停在一个 2×2 的块。',
            '实际的程序还有两个关键的改进：先用正交相似变换把矩阵化成"上海森伯格形"（对角线下方只留一条斜线），每步 QR 便宜得多；再加上**位移**——对 $A_k-\\mu I$ 做 QR 分解，$\\mu$ 取得离某个特征值越近，那个特征值收敛得越快。这和"想要离 $\\mu$ 最近的特征值，就对 $(A-\\mu I)^{-1}$ 做幂迭代"（**反幂法**）是同一个想法。「每个多项式都是特征多项式」一幕的金点，就是用带位移的版本算出来的。',
          ]);

          const PS = { real: { label: '实特征值', A: [[2, 1], [0.5, 1.5]] }, rot: { label: '复特征值', A: [[0.9, -0.9], [0.9, 0.9]] } };
          let sk = 'real', th = 60, hit = false;
          const Am = () => PS[sk].A;
          const Qm = t => { const r = t * Math.PI / 180; return [[Math.cos(r), -Math.sin(r)], [Math.sin(r), Math.cos(r)]]; };
          const Tm = t => { const Q = Qm(t); return LA.mul(LA.T(Q), LA.mul(Am(), Q)); };
          const zeros = () => {
            const E = LA.eig2(Am());
            if (!E.real) return [];
            return [E.v1, E.v2].map(v => { let a = Math.atan2(v[1], v[0]) * 180 / Math.PI; while (a < 0) a += 180; while (a >= 180) a -= 180; return a; });
          };
          const snapT = v => { for (const z of zeros()) if (Math.abs(v - z) < 2) return z; return Math.round(v * 2) / 2; };
          const F2 = W.figure(s2.fig, { title: '转一组正交基，让 $Q^{\\mathsf T}AQ$ 变成上三角', legend: [['green', '$\\vec q_1$'], ['accent', '$\\vec q_2$'], ['violet', '$A\\vec q_1$'], ['blue', '特征方向']] });
          const pa = new Plot(F2.body, {
            xmin: -2.6, xmax: 2.6, ymin: -1.7, ymax: 1.9, equal: true, height: 230, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), A = Am(), Q = Qm(th), q1 = [Q[0][0], Q[1][0]], q2 = [Q[0][1], Q[1][1]], y = LA.mv(A, q1), T = Tm(th);
              LA.grid(p, A, { color: c.ink2, alpha: .14 });
              const E = LA.eig2(A);
              if (E.real) [E.v1, E.v2].forEach(v => fullLine(p, v, 9, { color: c.blue, width: 2.2, alpha: .85 }));
              const along = LA.scale(q1, T[0][0]);
              p.seg(along[0], along[1], y[0], y[1], { color: c.accent, width: 1.6, dash: [4, 3] });
              LA.arrow(p, y, { color: c.violet, width: 2.6 });
              LA.arrow(p, q1, { color: c.green, width: 2.8 });
              LA.arrow(p, q2, { color: c.accent, width: 2.8 });
              p.tex('q1', '\\ci{\\vec q_1}', q1[0], q1[1], { dx: 12, dy: -10, size: 14, bg: true });
              p.tex('q2', '\\cj{\\vec q_2}', q2[0], q2[1], { dx: -12, dy: -10, size: 14, bg: true });
              p.tex('aq', '\\cb{A\\vec q_1}', y[0], y[1], { dx: 14, dy: 12, size: 14, bg: true });
            },
          });
          pa.handle({ get: () => { const Q = Qm(th); return [Q[0][0], Q[1][0]]; }, color: 'green', set: (x, y) => { let a = Math.atan2(y, x) * 180 / Math.PI; while (a < 0) a += 180; while (a >= 180) a -= 180; th = snapT(a); sl.value = th; upd2(); } });
          const pb = new Plot(F2.body, {
            xmin: 0, xmax: 180, ymin: -1.6, ymax: 1.6, height: 130, xlabel: 'θ', ylabel: '', xstep: 30, ystep: 1, xfmt: v => U.fmt(v, 0) + '°',
            draw(q) {
              const c = C();
              q.fn(t => Tm(t)[1][0], { color: c.accent, width: 2.2 });
              zeros().forEach(z => q.dot(z, 0, { color: c.blue, r: 5.5 }));
              q.vline(th, { color: c.gold, dash: [4, 4], alpha: .8 });
              q.dot(th, Tm(th)[1][0], { color: c.gold, r: 5 });
              q.labelPx('t₂₁ = q₂ · Aq₁', 10, 8, { size: 11.5, color: c.muted, base: 'top' });
            },
          });
          pb.handle({ get: () => [th, 0], color: 'gold', set: x => { th = snapT(U.clamp(x, 0, 179.5)); sl.value = th; upd2(); } });
          const eq2 = eqStrip(F2);
          const seg2 = W.seg(Object.keys(PS).map(kk => ({ label: PS[kk].label, value: kk })), { value: sk, onChange: v => { sk = v; upd2(); } });
          const sl = W.slider({ label: '$\\theta$（$\\vec q_1$ 的方向）', min: 0, max: 179.5, step: 0.5, value: th, color: 'gold', fmt: v => U.fmt(v, 1) + '°', onInput: v => { th = snapT(v); if (th !== v) sl.value = th; upd2(); } });
          F2.controls.append(seg2, sl);
          const ro2 = W.readouts(s2.fig);
          const rt = W.readout('$t_{21}$', { parent: ro2, color: 'accent', big: true });
          const rd = W.readout('$T$ 的对角线', { parent: ro2 });
          const rs = W.readout('$T$', { parent: ro2 });
          function upd2() {
            const T = Tm(th), z = Math.abs(T[1][0]) < 1e-9;
            rt.set(fx(T[1][0], 3));
            rt.classList.toggle('c-blue', z); rt.classList.toggle('c-accent', !z);
            rd.set(fx(T[0][0]) + ', ' + fx(T[1][1]));
            rs.set(z ? '上三角 ✓' : sk === 'rot' ? '永远有 2×2 块' : '不是三角形');
            eq2.innerHTML = U.tex('T=Q^{\\mathsf T}AQ=' + LA.texMat(T, { dec: 2, hl: [1, 0] }), false);
            F2.setCaption(sk === 'real' ? '拖动绿色箭头或滑块。$t_{21}$ 在两个角度为 0：$\\vec q_1$ 沿特征值 2.5 或 1 的特征方向，对角线上就是 2.5、1 或 1、2.5。' : '旋转 45° 再放大约 1.27 倍：$t_{21}$ 恒为 $0.9$，实的上三角形不存在；特征值是 $0.9\\pm0.9\\mathrm i$。');
            if (z && !hit) { hit = true; ctx.award('b3-qr'); }
            pa.request(); pb.request();
          }
          upd2();
        },
      },

      /* ================= 15 趣题：只给迹和行列式 ================= */
      {
        id: 'fromtrace', kind: 'puzzle', title: '只给迹和行列式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一个 2×2 矩阵，我不告诉你它的四个数，只告诉你两个：迹和行列式。你能说出它的两个特征值吗？',
            '在右图的数轴上拖动两个{x|金点} $\\lambda_1$、$\\lambda_2$。虚线是目标的特征方程 $\\lambda^2-\\operatorname{tr}\\,\\lambda+\\det$，实线是你的 $(\\lambda-\\lambda_1)(\\lambda-\\lambda_2)$。两条曲线重合，就找对了。一共四题。',
          ]);
          const ROUNDS = [{ t: 5, d: 6 }, { t: 1, d: -6 }, { t: 4, d: 4 }, { t: 0, d: 1 }];
          let ri = 0, l1 = -1, l2 = 0.5, solved = false, asked = false;
          const match = () => { const r = ROUNDS[ri]; return Math.abs(l1 + l2 - r.t) < 0.051 && Math.abs(l1 * l2 - r.d) < 0.051; };
          const F = W.figure(fig, { title: '', legend: [['gold', '你的两个根'], ['ink', '目标', 'dash'], ['blue', '找对了']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -4.2, xmax: 5.2, ymin: -7.5, ymax: 8, height: 320, xlabel: 'λ', ylabel: '', xstep: 1, ystep: 2,
            draw(p) {
              const c = C(), r = ROUNDS[ri], ok = solved;
              p.fn(l => l * l - r.t * l + r.d, { color: c.ink2, width: 2, dash: [7, 5] });
              p.fn(l => (l - l1) * (l - l2), { color: ok ? c.blue : c.gold, width: 2.4 });
              if (ok) [l1, l2].forEach((l, i) => p.dot(l, 0, { color: c.blue, r: 7 }));
            },
          });
          [0, 1].forEach(i => p.handle({ get: () => [i ? l2 : l1, 0], color: () => (solved ? C().blue : C().gold), hidden: () => solved,
            set: x => { const v = Math.round(U.clamp(x, -4, 5) * 10) / 10; if (i) l2 = v; else l1 = v; upd(); } }));
          const nextBtn = W.btn('下一题', () => load(ri + 1), { small: true, icon: 'right' });
          const giveUp = W.btn('找不到？', () => askWhy(), { small: true, kind: 'quiet', icon: 'hint' });
          F.controls.append(nextBtn, giveUp);
          const ro = W.readouts(fig);
          const rS = W.readout('$\\lambda_1+\\lambda_2$', { parent: ro, color: 'gold' });
          const rP = W.readout('$\\lambda_1\\lambda_2$', { parent: ro, color: 'gold' });
          const rT = W.readout('目标 $\\operatorname{tr}$ · $\\det$', { parent: ro });
          function load(i) {
            ri = i; solved = false; l1 = -1; l2 = 0.5;
            head.innerHTML = U.md('第 ' + (i + 1) + ' / 4 题：$\\operatorname{tr}=' + ROUNDS[i].t + '$，$\\det=' + ROUNDS[i].d + '$');
            nextBtn.style.display = 'none';
            giveUp.style.display = i === 3 && !asked ? '' : 'none';
            upd();
          }
          function upd() {
            const r = ROUNDS[ri];
            rS.set(fx(l1 + l2, 1)); rP.set(fx(l1 * l2, 2)); rT.set(r.t + ' · ' + r.d);
            if (!solved && match()) {
              solved = true;
              const msg = ['和是 5、积是 6：$2$ 和 $3$。', '和是 1、积是 −6：$3$ 和 $-2$。积为负，两根一定一正一负。', '和是 4、积是 4：$2$ 和 $2$，重根——两个点得叠在一起。'][ri];
              more(ctx, text, [W.callout(null, { kind: 'good', title: '第 ' + (ri + 1) + ' 题 ✓', text: msg })]);
              if (ri < 3) nextBtn.style.display = '';
            }
            p.request();
          }
          function askWhy() {
            if (asked) return;
            asked = true; giveUp.style.display = 'none';
            const box = el('div');
            W.quiz(box, {
              q: '迹是 0、行列式是 1。和为 0、积为 1 的两个实数——存在吗？',
              options: ['存在：$1$ 和 $-1$', '存在：$0$ 和 $1$', '不存在', '存在：$1$ 和 $1$'], answer: 2, cols: 2,
              explain: '不存在。', wrongExplain: '不存在。',
              onResult: () => reveal(),
            });
            more(ctx, text, [box]);
          }
          function reveal() {
            const tmp = el('div');
            U.paras(tmp, [
              '和为 0，说明 $\\lambda_2=-\\lambda_1$；那么积 $=-\\lambda_1^2\\le0$，不可能是 1。看右图：目标抛物线 $\\lambda^2+1$ 整条浮在横轴上方，金点放在哪里都够不着。',
              '这样的矩阵确实存在：$\\begin{bmatrix}0&-1\\\\1&0\\end{bmatrix}$，迹 0、行列式 1——**转 90°**。它把每个方向都转开，当然没有实的特征向量（第二章）。',
              '数学家为这种"平方等于 −1"的根发明了新的数——复数。本书不需要它：记住"没有实根，就是在转"就够了。',
              '前三题的诀窍，就是这一章的公式卡：$\\lambda_1+\\lambda_2=\\operatorname{tr}$，$\\lambda_1\\lambda_2=\\det$。',
            ]);
            ctx.award('b3-trdet');
            more(ctx, text, Array.from(tmp.children));
          }
          load(0);
        },
      },

      /* ================= 16 挑战：特征值练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '特征值练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：解特征方程、三角形矩阵、分块三角矩阵、迹与行列式、没有实根的矩阵、转移矩阵。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const mt = M => '$' + LA.texMat(M) + '$';
          const QS = [
            { kind: 'num', show: [[4, 1], [2, 3]], ans: 5, q: '右图的 $A=\\begin{bmatrix}4&1\\\\2&3\\end{bmatrix}$。它较大的那个特征值是多少？', hint: '特征方程是 $\\lambda^2-7\\lambda+10=0$。', ansTex: '5', sol: '$\\lambda^2-7\\lambda+10=(\\lambda-2)(\\lambda-5)$：特征值 5 和 2。' },
            { kind: 'mc', show: [[2, 1.5], [0, -1]], q: '$\\begin{bmatrix}2&1.5\\\\0&-1\\end{bmatrix}$ 的特征值是？', opts: ['$2$ 和 $-1$', '$2$ 和 $1.5$', '$1.5$ 和 $-1$', '$1$ 和 $-2$'], answer: 0, explain: '三角形矩阵：$\\det(A-\\lambda I)=(2-\\lambda)(-1-\\lambda)$，对角元就是特征值。' },
            { kind: 'mc', show: [[2, 1], [1, 2]], q: '$A=\\begin{bmatrix}2&1&5&7\\\\1&2&3&0\\\\0&0&4&1\\\\0&0&0&-1\\end{bmatrix}$ 的四个特征值是？（右图是它左上角的 2×2 块）', opts: ['$3,\\ 1,\\ 4,\\ -1$', '$2,\\ 2,\\ 4,\\ -1$', '$7,\\ 1,\\ 4,\\ -1$', '$3,\\ 1,\\ 5,\\ 7$'], answer: 0, explain: '分块上三角：特征值 = 左上块 $\\begin{bmatrix}2&1\\\\1&2\\end{bmatrix}$ 的 $3,1$，加上右下块（三角形）的对角元 $4,-1$；右上角的 5、7、3、0 管不着。验算：和 $7=\\operatorname{tr}A$。' },
            { kind: 'mc', show: I2(), after: [[3, 1], [0, 3]], q: '迹为 6、行列式为 9 的 2×2 矩阵，特征值是？', opts: ['$3$ 和 $3$（重根）', '$2$ 和 $4$', '$1$ 和 $9$', '没有实的特征值'], answer: 0, explain: '$\\lambda^2-6\\lambda+9=(\\lambda-3)^2$。比如右图的 $\\begin{bmatrix}3&1\\\\0&3\\end{bmatrix}$，只有一条特征方向。' },
            { kind: 'mc', show: I2(), q: '哪一个矩阵**没有**实的特征值？', opts: [mt([[1, 2], [2, 1]]), mt([[1, -2], [1, 1]]), mt([[3, 1], [0, 3]]), mt([[0, 1], [1, 0]])], answer: 1, mats: [[[1, 2], [2, 1]], [[1, -2], [1, 1]], [[3, 1], [0, 3]], [[0, 1], [1, 0]]], explain: '迹 2、行列式 3：$\\Delta=4-12<0$。其余三个的 $\\Delta$ 分别是 $16$、$0$、$4$。' },
            { kind: 'num', show: [[0.7, 0.4], [0.3, 0.6]], ans: 0.3, q: '转移矩阵 $\\begin{bmatrix}0.7&0.4\\\\0.3&0.6\\end{bmatrix}$ 每列和为 1，所以有一个特征值是 1。另一个是多少？', hint: '两个特征值之和等于迹。', ansTex: '0.3', sol: '迹 $=0.7+0.6=1.3$，另一个是 $1.3-1=0.3$。验算：积 $=0.42-0.12=0.3=\\det$。' },
          ];
          let qi = 0, score = 0, M = QS[0].show, shown = false, tw = null;
          const F = W.figure(fig, { title: '', legend: [['green', '第一列'], ['accent', '第二列'], ['blue', '特征方向']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -5, xmax: 5, ymin: -3.2, ymax: 3.6, equal: true, height: 380, axes: false, xstep: 1, ystep: 1,
            draw(p) {
              const c = C();
              LA.grid(p, M, { color: c.ink2, alpha: .3 });
              if (shown) {
                const E = LA.eig2(M);
                if (E.real && Math.abs(det2(subL(M, E.l1))) < 1e-6) {
                  const ls = Math.abs(E.l1 - E.l2) < 1e-9 ? [E.l1] : [E.l1, E.l2];
                  ls.forEach((l, i) => {
                    const nu = nullDir(subL(M, l));
                    if (!nu) return;
                    fullLine(p, nu, 9, { color: c.blue, width: 2.6 });
                    p.tex('e' + i, '\\ck{\\lambda=' + tn(l, 2) + '}', nu[0] * 2.1, nu[1] * 2.1, { dx: 8, dy: -10, size: 13.5, bg: true });
                  });
                }
              }
              LA.basis(p, M, { labels: false });
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          const ro = W.readouts(fig);
          const rE = W.readout('图中矩阵的特征值', { parent: ro, color: 'blue' });
          function sync() {
            const E = LA.eig2(M);
            rE.set(!shown ? '?' : E.real ? (Math.abs(E.l1 - E.l2) < 1e-9 ? lamStr(E.l1) + '（重根）' : lamStr(E.l1) + ', ' + lamStr(E.l2)) : '没有实的');
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function animTo(T) {
            if (tw) tw.stop();
            const M0 = M.map(r => r.slice());
            tw = U.tween(1100, e => { M = LA.lerpM(M0, T, e); sync(); }, () => { tw = null; M = T.map(r => r.slice()); sync(); }, U.smoother);
          }
          function load(i) {
            qi = i; shown = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            if (tw) { tw.stop(); tw = null; }
            M = QS[i].show.map(r => r.slice());
            nextBtn.style.display = 'none';
            sync();
          }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'ce-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: 1e-6, placeholder: '输入一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 $' + qq.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.opts, answer: qq.answer, cols: 2, explain: qq.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            const qq = QS[i], els = [];
            shown = true;
            if (qq.after) animTo(qq.after);
            else if (qq.mats) animTo(qq.mats[qq.answer]);
            sync();
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '特征方程、迹与行列式，已经用得很顺手了。' : '记住三件事：$\\det(A-\\lambda I)=0$；两根之和是迹、之积是行列式；每列和为 1，就有特征值 1。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：先找出 λ',
        render(body, ctx) {
          const W6 = LA.WEB, v = LA.eigvec(W6.M, 1), s = v.reduce((a, b) => a + b, 0);
          Book.milestone(body, ctx, {
            text: [
              '特征向量 $\\vec v$ 和伸缩倍数 $\\lambda$ 原本缠在一起。把 $A\\vec v=\\lambda\\vec v$ 改写成 $(A-\\lambda I)\\vec v=\\vec 0$，就能先求 $\\lambda$：要有非零解，$A-\\lambda I$ 必须把平面压扁。 $$\\det(A-\\lambda I)=0.$$ 2×2 时，它就是二次方程 $\\lambda^2-\\operatorname{tr}A\\,\\lambda+\\det A=0$。',
              '回到网页排名。排名向量满足 $M\\vec x=\\vec x$。因为 $M$ 每列和为 1，$M-I$ 会把一切都送进"分量和为 0"的平面——压扁了，所以 $\\det(M-I)=0$：**特征值 1 一定存在**，排名向量一定存在。示意网络里，首页 ' + U.fmt(v[0] / s, 3, { fixed: true }) + '，排第一。格什戈林圆盘还告诉我们：其余的特征值都不超过 1。',
              '还剩两个问题。它唯一吗、全是正数吗？（第七章）几十亿个网页，特征方程想都不用想，怎么算？——一遍遍地乘。下一章说明：为什么乘很多次，向量会转向最大特征值的方向。',
            ],
            notes: [
              '**特征方程** $\\det(A-\\lambda I)=0$：有非零的 $\\vec v$ 被 $A-\\lambda I$ 送到原点 ⇔ 平面被压扁。先求 $\\lambda$，再用消元解 $(A-\\lambda I)\\vec v=\\vec 0$。',
              '**迹与行列式**：$\\lambda_1+\\lambda_2=\\operatorname{tr}A$，$\\lambda_1\\lambda_2=\\det A$。$\\operatorname{tr}^2<4\\det$ 时没有实根：矩阵在转。',
              '**3×3**：特征方程是三次的，至少一个实根——空间里的旋转总有一根轴（欧拉，1775）。五次以上没有求根公式（阿贝尔，1824），计算机用迭代。',
              '**每列和为 1** ⇒ $\\det(M-I)=0$ ⇒ 有特征值 1。2×2 时它们都在 $\\det=\\operatorname{tr}-1$ 这条线上。',
              '**久期方程**：拉格朗日、拉普拉斯研究行星轨道的长期变化；柯西（1829）证明对称矩阵的特征值都是实数。',
              '**能级是特征值**：氨分子的两个能级相差约 23.87 GHz（微波激射器，1954）；休克尔（1931）用邻接矩阵的特征值算 π 电子能级，苯多出 $2\\beta$ 的稳定。',
              '**$R_0$ 是下一代矩阵最大的特征值**：两群各自小于 1，合起来仍可能大于 1。',
              '**格什戈林圆盘**：每个特征值都在某个以对角元为圆心、以该行其余元素绝对值之和为半径的圆盘里。',
              '**$n\\times n$**：$\\det(A-\\lambda I)$ 是 $n$ 次多项式；复数范围内计重数，特征值之和 = 迹、之积 = 行列式；分块三角矩阵的特征值 = 对角块的特征值。每个首一多项式都是某个伴随矩阵的特征多项式。',
              '**重数与 QR 算法**：$1\\le$ 几何重数 $\\le$ 代数重数。五次以上没有公式，实际用 QR 算法（弗朗西斯、库布拉诺夫斯卡娅，1961 年前后）：$A_{k+1}=R_kQ_k$ 一步步逼近舒尔（1909）的三角形。',
            ],
            next: '下一章：乘一百次。有了特征值和特征向量，换到特征向量组成的基里，矩阵只是沿坐标轴伸缩——乘一百次也不费事。斐波那契数列里的黄金比 $\\varphi$，就是一个特征值。',
          });
        },
      },
    ],
  });
})();
