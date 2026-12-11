/* =========================================================
   《偶然》卷二共用工具 PR2（卷一的 PR 照常可用）
   ---------------------------------------------------------
   玩具语言模型（示意：59 个常用汉字的二元模型；logit ∈ [−2, 2]，由固定种子与一张手写的词对表生成）
     PR2.toyLM.vocab / V / B         词表（字符数组）、词表大小、logit 的界
     PR2.toyLM.idx(ch)                字 → 下标
     PR2.toyLM.logits(prev)           prev 是上一个字的下标（-1 表示开头）→ logit 数组（副本）
     PR2.toyLM.probs(prev, o)         o = { T: 温度（默认 1；0 表示贪心）, topK: 0（不截断）, topP: 1 } → 概率数组；被截掉的恰为 0
     PR2.toyLM.sample(r, prev, o)     按 probs 抽一个下标（r 是 PR.rng）
     PR2.toyLM.generate(r, n, o, prev) 连续写 n 个字 → 下标数组
     PR2.toyLM.text(seq)              下标数组 → 字符串
     PR2.toyLM.eps(o)                 当前设置下所有上下文里的最小条件概率（截断时可能为 0）
     PR2.toyLM.bound(o)               理论下界 e^{-2B/T}/V（截断时不适用，返回 0）
     PR2.toyLM.condProb(target, o, prev) 已知上一个字 prev，接下来恰好写出 target（字符串）的概率
     PR2.toyLM.hits(seq, target)      target 在 seq 里出现的起始位置数组
     参考值（T=1，不截断）：P(三|开头)≈0.0066，P(体|三)≈0.0084；长时间写下去，"三体"约每百万字出现 102 次（按平稳分布精确算 101.8 次，约每 9819 字一次），
     种子 7 时第一次出现在第 2041 个字附近；最小条件概率 ≈0.0038，理论下界 e^{-4}/59≈3.1×10⁻⁴；top-5 时 P(体|三)=0。
   序列 ↔ 实数
     PR2.seqToReal(digits, base)      0.d1d2d3…（base 进制）
     PR2.realToSeq(x, base, n)        前 n 位
     PR2.interval(prefix, base)       "前几位是 prefix"的区间 [a, b]
     PR2.cylinder(p, prefix, base, o) 在 Plot 上画这个区间（o: { y, h, color, label }）
   随机游走
     PR2.walk(r, dim, n)              { path（dim≤2 时给出点列）, returns（回到原点的时刻数组） }
     PR2.returnProb(dim, n, trials, seed) n 步之内回到原点的频率（蒙特卡洛）；三维的理论值（n→∞）约 0.3405
   集合族（有限集 {0,…,n−1}，子集用位掩码）
     PR2.partitions(n)                全部划分（每个划分是若干块，每块是位掩码）；n=3 有 5 个，n=4 有 15 个
     PR2.generate(masks, n)           由这些子集生成的 σ-代数（位掩码数组，升序）
     PR2.atoms(sigma, n)              σ-代数的原子（对应的划分）
     PR2.maskStr(mask, labels)        位掩码 → '{a, c}'
   有理数与覆盖
     PR2.rationals(N)                 [0,1] 里按分母排列的前 N 个既约分数 [{p, q, x}]
     PR2.coverRationals(p, eps, N, o) 给第 k 个有理数盖一段长 eps/2^(k+1) 的区间；返回总长
   ========================================================= */
(function () {
  'use strict';
  const PR2 = window.PR2 = {};

  /* ---------- 玩具语言模型 ---------- */
  (function () {
    const vocab = '的一是不了人我在有他这中大来上个们到说时地也子就出要会可下过天年生能好都然没去还看文三体星光水火山风雨心书字写想月日小'.split('');
    const V = vocab.length, B = 2;
    const idx = ch => vocab.indexOf(ch);
    const r = PR.rng(1913);
    const L = [];
    for (let i = 0; i <= V; i++) { const row = []; for (let j = 0; j < V; j++) row.push(-2 + 1.6 * r()); L.push(row); }   // 第 V 行是"开头"
    ['中文', '大人', '天地', '三个', '三年', '文字', '写字', '看书', '星光', '山水', '风雨', '月光', '日月', '小人', '心想', '要去', '不会', '我们', '时光', '火星', '生日', '年月', '上下', '好看', '可能', '出来', '到了', '地上']
      .forEach(w => { const a = idx(w[0]), b = idx(w[1]); if (a >= 0 && b >= 0) L[a][b] = 2; });
    '的一是不了人我在有'.split('').forEach(c => { for (let i = 0; i <= V; i++) L[i][idx(c)] = Math.min(2, L[i][idx(c)] + 0.9); });
    L[idx('三')][idx('体')] = -1.2;                    // "三体"可能，但不在前 5 名
    const row = prev => L[prev == null || prev < 0 ? V : prev];
    function probs(prev, o = {}) {
      const T = o.T != null ? o.T : 1, k = o.topK || 0, tp = o.topP != null ? o.topP : 1;
      const z = row(prev);
      if (T <= 0) {                                    // 贪心：只取最大的那个
        let best = 0; z.forEach((v, j) => { if (v > z[best]) best = j; });
        return z.map((_, j) => (j === best ? 1 : 0));
      }
      const m = Math.max(...z);
      let e = z.map(v => Math.exp((v - m) / T));
      if (k > 0 && k < V) { const th = [...e].sort((a, b) => b - a)[k - 1]; e = e.map(v => (v >= th ? v : 0)); }
      let s = e.reduce((a, b) => a + b, 0);
      let p = e.map(v => v / s);
      if (tp < 1) {                                    // 核采样：从大到小累加到 topP 为止
        const order = p.map((v, j) => j).sort((a, b) => p[b] - p[a]);
        const keep = new Array(V).fill(false);
        let acc = 0;
        for (const j of order) { keep[j] = true; acc += p[j]; if (acc >= tp) break; }
        p = p.map((v, j) => (keep[j] ? v : 0));
        s = p.reduce((a, b) => a + b, 0);
        p = p.map(v => v / s);
      }
      return p;
    }
    // 抽样用的累积表按"上一个字 + 设置"缓存：大批量模拟时不必每个字都重算 softmax（结果与逐次计算一致）
    const cumCache = new Map();
    function cumOf(prev, o = {}) {
      const key = (prev == null || prev < 0 ? -1 : prev) + '|' + (o.T != null ? o.T : 1) + '|' + (o.topK || 0) + '|' + (o.topP != null ? o.topP : 1);
      let c = cumCache.get(key);
      if (!c) {
        const p = probs(prev, o);
        c = { p, cum: new Float64Array(V) };
        let acc = 0;
        for (let j = 0; j < V; j++) { acc += p[j]; c.cum[j] = acc; }
        if (cumCache.size > 4000) cumCache.clear();
        cumCache.set(key, c);
      }
      return c;
    }
    function sample(r, prev, o) {
      const { p, cum } = cumOf(prev, o);
      const u = r() * cum[V - 1];
      let lo = 0, hi = V - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] > u) hi = mid; else lo = mid + 1; }
      let j = lo;
      while (p[j] === 0 && j > 0) j--;                 // 浮点边界：不要落到概率为 0 的字上
      return j;
    }
    function generate(r, n, o, prev) {
      const out = [];
      let cur = prev != null ? prev : -1;
      for (let i = 0; i < n; i++) { cur = sample(r, cur, o); out.push(cur); }
      return out;
    }
    function eps(o) {
      let mn = 1;
      for (let i = -1; i < V; i++) { const p = probs(i, o); for (const v of p) if (v < mn) mn = v; }
      return mn;
    }
    function condProb(target, o, prev) {
      let q = 1, cur = prev != null ? prev : -1;
      for (const ch of target) { const j = idx(ch); if (j < 0) return 0; q *= probs(cur, o)[j]; cur = j; }
      return q;
    }
    function hits(seq, target) {
      const t = [...target].map(idx), out = [];
      for (let i = 0; i + t.length <= seq.length; i++) { let ok = true; for (let k = 0; k < t.length; k++) if (seq[i + k] !== t[k]) { ok = false; break; } if (ok) out.push(i); }
      return out;
    }
    PR2.toyLM = {
      vocab, V, B, idx, logits: prev => row(prev).slice(), probs, sample, generate, eps, condProb, hits,
      text: seq => seq.map(j => vocab[j]).join(''),
      bound: (o = {}) => ((o.topK > 0 && o.topK < V) || (o.topP != null && o.topP < 1) || o.T === 0 ? 0 : Math.exp(-2 * B / (o.T != null ? o.T : 1)) / V),
    };
  })();

  /* ---------- 序列 ↔ 实数 ---------- */
  PR2.seqToReal = (d, base = 2) => d.reduce((s, v, i) => s + v / Math.pow(base, i + 1), 0);
  PR2.realToSeq = (x, base = 2, n = 10) => { const out = []; let y = x; for (let i = 0; i < n; i++) { y *= base; const k = Math.min(base - 1, Math.floor(y)); out.push(k); y -= k; } return out; };
  PR2.interval = (prefix, base = 2) => { const a = PR2.seqToReal(prefix, base); return [a, a + Math.pow(base, -prefix.length)]; };
  /** 在 Plot 上画柱集对应的区间：o = { y（默认 0）, h（世界单位高度，默认 0.12）, color（默认绿）, label } */
  PR2.cylinder = function (p, prefix, base = 2, o = {}) {
    const [a, b] = PR2.interval(prefix, base), y = o.y || 0, h = o.h || 0.12, col = o.color || Theme.c.green;
    p.rect(a, y - h / 2, b - a, h, { fill: Theme.a(col, 0.35), color: col, width: 1.6, glow: false });
    if (o.label) p.label(o.label, (a + b) / 2, y + h / 2, { align: 'center', size: 12, color: col, dy: -10 });
    return [a, b];
  };

  /* ---------- 随机游走 ---------- */
  PR2.walk = function (r, dim, n) {
    const pos = new Array(dim).fill(0), returns = [], path = dim <= 2 ? [pos.slice()] : null;
    for (let t = 1; t <= n; t++) {
      const k = Math.floor(r() * dim);
      pos[k] += r() < 0.5 ? -1 : 1;
      if (path) path.push(pos.slice());
      if (pos.every(v => v === 0)) returns.push(t);
    }
    return { path, returns, end: pos };
  };
  PR2.returnProb = function (dim, n, trials = 2000, seed = 1921) {
    const r = PR.rng(seed);
    let hit = 0;
    for (let k = 0; k < trials; k++) {
      const pos = new Array(dim).fill(0);
      for (let t = 1; t <= n; t++) { const i = Math.floor(r() * dim); pos[i] += r() < 0.5 ? -1 : 1; if (pos.every(v => v === 0)) { hit++; break; } }
    }
    return hit / trials;
  };

  /* ---------- 有限集上的集合族 ---------- */
  PR2.partitions = function (n) {
    const out = [];
    (function rec(i, blocks) {
      if (i === n) { out.push(blocks.slice()); return; }
      for (let b = 0; b < blocks.length; b++) { blocks[b] |= 1 << i; rec(i + 1, blocks); blocks[b] &= ~(1 << i); }
      blocks.push(1 << i); rec(i + 1, blocks); blocks.pop();
    })(0, []);
    return out;
  };
  PR2.generate = function (masks, n) {
    const full = (1 << n) - 1;
    const S = new Set([0, full]);
    masks.forEach(m => S.add(m & full));
    let grew = true;
    while (grew) {
      grew = false;
      const cur = [...S];
      for (const a of cur) {
        const c = full & ~a; if (!S.has(c)) { S.add(c); grew = true; }
        for (const b of cur) { const u = a | b; if (!S.has(u)) { S.add(u); grew = true; } }
      }
    }
    return [...S].sort((a, b) => a - b);
  };
  PR2.atoms = function (sigma, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      let atom = (1 << n) - 1;
      sigma.forEach(m => { if (m & (1 << i)) atom &= m; else atom &= ~m; });
      if (!out.includes(atom)) out.push(atom);
    }
    return out;
  };
  PR2.maskStr = (m, labels) => '{' + labels.filter((_, i) => m & (1 << i)).join(', ') + '}';

  /* ---------- 有理数与覆盖 ---------- */
  PR2.rationals = function (N) {
    const out = [{ p: 0, q: 1, x: 0 }, { p: 1, q: 1, x: 1 }];
    for (let q = 2; out.length < N; q++) for (let p = 1; p < q && out.length < N; p++) if (PR.gcd(p, q) === 1) out.push({ p, q, x: p / q });
    return out.slice(0, N);
  };
  /** 给前 N 个有理数各盖一段：第 k 个长 eps/2^(k+1)；o = { y, h, color, alpha }；返回总长（< eps） */
  PR2.coverRationals = function (p, eps, N, o = {}) {
    const R = PR2.rationals(N), y = o.y || 0, h = o.h || 0.1, col = o.color || Theme.c.accent;
    let total = 0;
    R.forEach((q, k) => {
      const len = eps / Math.pow(2, k + 1);
      total += len;
      p.rect(q.x - len / 2, y - h / 2, len, h, { fill: Theme.a(col, o.alpha != null ? o.alpha : 0.45), stroke: false });
    });
    return total;
  };
})();
