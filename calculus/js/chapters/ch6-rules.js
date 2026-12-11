/* =========================================================
   第六章 · 求导法则 —— 加、乘、除、复合
   幕：
   1 上亿个零件（叙事）
   2 加法与数乘（讲解）              → 卡：和与数乘
   3 乘法法则：长方形（讲解）        → 卡：乘法法则
   4 价格与收入（应用 · 经济学）
   5 链式法则：齿轮（讲解）          → 卡：链式法则
   6 链式法则为什么是"相乘"（证明）
   7 反向传播：神经网络怎样学习（应用 · 人工智能）
   8 梯子与影子（趣题）
   9 除法法则（讲解）                → 卡：除法法则
  10 对偶数：让计算机"自动"求导（高观点）
  11 卡牌求导 · 教程（探索，关卡）
  12 综合试炼（试炼，3 星）
  13 里程碑：求导法则（收获）
   ＋ 长镜头「生长的长方形，伸缩的数轴」插在第 5 幕之后（js/films/f6-rules.js）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'r-sum', chapter: 'rules', name: '和与数乘', formula: "(f+g)'=f'+g',\\;\\; (cf)'=cf'", desc: '叠起来的坡，坡度相加；拉伸 $c$ 倍，坡度也是 $c$ 倍。' });
  Book.card({ id: 'r-product', chapter: 'rules', name: '乘法法则', formula: "(uv)'=u'v+uv'", desc: '长方形长大时多出两条边，角落那一小块可以忽略。' });
  Book.card({ id: 'r-chain', chapter: 'rules', name: '链式法则', formula: "\\dfrac{\\dd y}{\\dd x}=\\dfrac{\\dd y}{\\dd u}\\cdot\\dfrac{\\dd u}{\\dd x}", desc: '函数套函数：齿轮的倍率相乘。' });
  Book.card({ id: 'r-quotient', chapter: 'rules', name: '除法法则', formula: "\\left(\\dfrac uv\\right)'=\\dfrac{u'v-uv'}{v^2}", desc: '由乘法法则与链式法则推出。' });

  /* ---------- 本章样式 ---------- */
  function injectCSS() {
    if (document.getElementById('css-rules')) return;
    const css = `
.rg-board{background:var(--panel);border:1px solid var(--rule);border-radius:var(--r);box-shadow:var(--shadow-sm);overflow:hidden}
.rg-top{display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap;padding:12px 18px;border-bottom:1px solid var(--grid);font:500 13px/1.4 var(--sans);color:var(--muted);letter-spacing:.04em}
.rg-top b{color:var(--ink);font-weight:600}
.rg-pips{display:inline-flex;gap:7px;margin-left:12px;vertical-align:middle}
.rg-pip{width:9px;height:9px;transform:rotate(45deg);border:1.5px solid var(--axis);border-radius:1.5px;display:inline-block}
.rg-pip.done{background:var(--ink-2);border-color:var(--ink-2)}
.rg-pip.cur{background:var(--accent);border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}
.rg-stat{display:inline-flex;align-items:center;gap:14px}
.rg-tok{display:inline-flex;align-items:center;gap:4px;color:var(--gold);font-family:var(--mono)}
.rg-tok svg.ic{width:16px;height:16px}
.rg-goal{padding:16px 18px 0;text-align:center;font:400 13.5px/1.6 var(--sans);color:var(--muted);letter-spacing:.04em}
.rg-goal .katex{font-size:1.2em;color:var(--ink);letter-spacing:0}
.rg-expr{padding:14px 14px 18px;min-height:110px;display:flex;align-items:center;justify-content:center;overflow-x:auto;overflow-y:hidden;font-size:21px;color:var(--ink)}
.rg-expr .katex-display{margin:0}
.rg-expr .math-wrap{max-width:100%}
.rg-expr .rp{cursor:pointer;border-radius:5px;background:var(--accent-soft);outline:1.5px dashed var(--accent);outline-offset:1px;transition:background .15s,outline-color .15s,color .15s}
.rg-expr .rp:hover{outline-style:solid}
.rg-expr .rp.sel{background:var(--accent);color:var(--panel);outline-style:solid}
.rg-expr .rp.fresh{animation:rgfade .55s ease both}
.rg-expr.boom{animation:rgfade .5s ease both}
@keyframes rgfade{from{opacity:0}to{opacity:1}}
.rg-msg{margin:0 18px;min-height:48px;padding:11px 15px;border-radius:10px;font:400 14.5px/1.65 var(--sans);color:var(--ink-2);background:var(--panel-2);display:flex;gap:10px;align-items:flex-start}
.rg-msg svg.ic{width:17px;height:17px;margin-top:2px;flex:none}
.rg-msg.ok{background:var(--green-soft)} .rg-msg.ok svg.ic{color:var(--green)}
.rg-msg.no{background:var(--accent-soft)} .rg-msg.no svg.ic{color:var(--accent)}
.rg-msg.tip{background:var(--gold-soft)} .rg-msg.tip svg.ic{color:var(--gold)}
.rg-msg .katex{font-size:1.02em}
.rg-hand{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;padding:16px 18px 6px}
.rg-card{position:relative;display:flex;flex-direction:column;gap:3px;min-height:96px;padding:11px 10px 9px;text-align:left;background:var(--panel);border:1px solid var(--rule);border-radius:10px;cursor:pointer;color:var(--ink);font:inherit;box-shadow:var(--shadow-sm);transition:transform .15s ease,box-shadow .15s ease,border-color .15s ease}
.rg-card::before{content:"";position:absolute;inset:4px;border:1px solid var(--gold-line);border-radius:7px;pointer-events:none}
.rg-card:hover{transform:translateY(-3px);border-color:var(--gold);box-shadow:var(--shadow)}
.rg-card:active{transform:translateY(-1px)}
.rg-card .ty{font:500 10px/1.3 var(--sans);letter-spacing:.16em;color:var(--muted)}
.rg-card.law .ty{color:var(--accent)}
.rg-card .nm{font:700 15px/1.3 var(--serif);letter-spacing:.06em}
.rg-card .fx{flex:1;display:grid;place-items:center;font-size:11.5px;color:var(--ink-2);overflow:hidden;padding-top:2px}
.rg-card.hint{border-color:var(--gold);box-shadow:0 0 0 3px var(--gold-soft),var(--shadow);animation:rgglow 1.2s ease-in-out infinite}
@keyframes rgglow{50%{box-shadow:0 0 0 6px var(--gold-soft),var(--shadow)}}
.rg-card.bad{animation:shake .35s ease;border-color:var(--accent)}
.rg-card:disabled{opacity:.45;cursor:not-allowed;transform:none}
.rg-actions{display:flex;gap:10px;justify-content:space-between;align-items:center;padding:8px 18px 16px;flex-wrap:wrap}
.rg-panel{padding:22px 18px 22px;text-align:center;animation:rise .4s ease both}
.rg-panel h4{margin:0 0 4px;font:700 22px/1.4 var(--serif);letter-spacing:.08em}
.rg-panel .rg-k{font:600 12px/1.4 var(--sans);letter-spacing:.22em;color:var(--gold)}
.rg-panel .rg-final{font-size:19px;overflow-x:auto;overflow-y:hidden;padding:10px 0 6px}
.rg-panel p{color:var(--ink-2);margin:6px auto 14px;max-width:34em}
.rg-boons{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:560px;margin:16px auto 4px}
.rg-boon{position:relative;padding:18px 16px 16px;background:var(--panel);border:1px solid var(--rule);border-radius:12px;cursor:pointer;text-align:center;font:inherit;color:var(--ink);transition:transform .15s,border-color .15s,box-shadow .15s}
.rg-boon::before{content:"";position:absolute;inset:5px;border:1px solid var(--gold-line);border-radius:8px;pointer-events:none}
.rg-boon:hover{transform:translateY(-3px);border-color:var(--gold);box-shadow:var(--shadow)}
.rg-boon .bi{color:var(--accent);margin-bottom:6px}
.rg-boon .bi svg.ic{width:26px;height:26px}
.rg-boon .bn{font:700 17px/1.4 var(--serif);letter-spacing:.08em}
.rg-boon .bd{font:400 13px/1.6 var(--sans);color:var(--muted);margin-top:4px}
@media (max-width:640px){.rg-boons{grid-template-columns:1fr}.rg-expr{font-size:17px}}
.gear-legend{display:flex;gap:18px;flex-wrap:wrap;font:400 13px/1.5 var(--sans);color:var(--muted)}
`;
    document.head.appendChild(el('style', { id: 'css-rules', html: css }));
  }
  /* 拓展幕的少量样式 */
  function ensureX() {
    if (document.getElementById('css-rules-x')) return;
    const css = `
.bp-duo{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--grid)}
.bp-duo>div{min-width:0}
.bp-duo>div+div{border-left:1px solid var(--grid)}
@media (max-width:560px){.bp-duo{grid-template-columns:1fr}.bp-duo>div+div{border-left:0;border-top:1px solid var(--grid)}}
.dual-seg{border-radius:14px}
.dual-tbl td .katex{font-size:1.02em}
.dual-tbl td:last-child{font-family:var(--sans);font-size:12.5px;color:var(--muted)}
.dual-tbl td:last-child .katex{color:var(--ink-2)}
`;
    document.head.appendChild(el('style', { id: 'css-rules-x', html: css }));
  }

  /* ENGINE:BEGIN —— 表达式引擎（不依赖 DOM，可在 node 中单独测试） */
  const E = (function () {
    let NID = 1;
    const w = v => (typeof v === 'number' ? { t: 'num', v } : v);
    const N = v => ({ t: 'num', v });
    const X = () => ({ t: 'x' });
    const add = (...a) => ({ t: 'add', a: a.map(w) });
    const mul = (...a) => ({ t: 'mul', a: a.map(w) });
    const div = (a, b) => ({ t: 'div', a: w(a), b: w(b) });
    const pow = (b, n) => ({ t: 'pow', b: w(b), n });
    const fn = (name, a) => ({ t: 'fn', name, a: w(a) });
    const D = e => ({ t: 'D', e, id: NID++ });
    const Dout = (name, a, n) => ({ t: 'Dout', name, a, n, id: NID++ });

    const isPend = e => e.t === 'D' || e.t === 'Dout';
    const isX = e => e.t === 'x';
    function hasX(e) {
      switch (e.t) {
        case 'num': return false;
        case 'x': case 'D': case 'Dout': return true;
        case 'add': case 'mul': return e.a.some(hasX);
        case 'div': return hasX(e.a) || hasX(e.b);
        case 'pow': return hasX(e.b);
        case 'fn': return hasX(e.a);
      }
      return false;
    }
    /** 按从左到右的顺序列出待求导节点 */
    function pend(e, out = []) {
      switch (e.t) {
        case 'D': case 'Dout': out.push(e); break;
        case 'add': case 'mul': e.a.forEach(t => pend(t, out)); break;
        case 'div': pend(e.a, out); pend(e.b, out); break;
        case 'pow': pend(e.b, out); break;
        case 'fn': pend(e.a, out); break;
      }
      return out;
    }
    const find = (e, id) => pend(e).find(p => p.id === id) || null;
    function rep(e, id, nn) {
      switch (e.t) {
        case 'D': case 'Dout': return e.id === id ? nn : e;
        case 'add': return add(...e.a.map(t => rep(t, id, nn)));
        case 'mul': return mul(...e.a.map(t => rep(t, id, nn)));
        case 'div': return div(rep(e.a, id, nn), rep(e.b, id, nn));
        case 'pow': return pow(rep(e.b, id, nn), e.n);
        case 'fn': return fn(e.name, rep(e.a, id, nn));
      }
      return e;
    }

    /* ---------- 化简 ---------- */
    const clean = v => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v);
    function asMono(t) {
      if (t.t === 'num') return { c: t.v, k: 0 };
      if (t.t === 'x') return { c: 1, k: 1 };
      if (t.t === 'pow' && isX(t.b)) return { c: 1, k: t.n };
      if (t.t === 'mul' && t.a.length === 2 && t.a[0].t === 'num') {
        const r = t.a[1];
        if (isX(r)) return { c: t.a[0].v, k: 1 };
        if (r.t === 'pow' && isX(r.b)) return { c: t.a[0].v, k: r.n };
      }
      return null;
    }
    function mono(c, k) {
      c = clean(c);
      if (c === 0) return N(0);
      if (k === 0) return N(c);
      const base = k === 1 ? X() : pow(X(), k);
      return c === 1 ? base : mul(N(c), base);
    }
    /** fin=true 时额外把乘积里的分式合并（只在没有待求导块时使用） */
    function simp(e, fin) {
      switch (e.t) {
        case 'num': case 'x': case 'D': case 'Dout': return e;
        case 'fn': return fn(e.name, simp(e.a, fin));
        case 'pow': {
          const b = simp(e.b, fin), n = e.n;
          if (n === 0) return N(1);
          if (n === 1) return b;
          if (b.t === 'num') return N(clean(Math.pow(b.v, n)));
          if (b.t === 'pow') return simp(pow(b.b, b.n * n), fin);
          return pow(b, n);
        }
        case 'div': {
          const a = simp(e.a, fin), b = simp(e.b, fin);
          if (b.t === 'num' && b.v === 1) return a;
          if (a.t === 'num' && a.v === 0) return N(0);
          if (a.t === 'num' && b.t === 'num' && Number.isInteger(a.v / b.v)) return N(a.v / b.v);
          return div(a, b);
        }
        case 'mul': {
          const fs = [];
          for (const f of e.a) { const s = simp(f, fin); if (s.t === 'mul') fs.push(...s.a); else fs.push(s); }
          let c = 1, xp = 0;
          const rest = [];
          for (const f of fs) {
            if (f.t === 'num') c *= f.v;
            else if (isX(f)) xp += 1;
            else if (f.t === 'pow' && isX(f.b)) xp += f.n;
            else rest.push(f);
          }
          c = clean(c);
          if (c === 0) return N(0);
          const out = [];
          if (xp !== 0) out.push(xp === 1 ? X() : pow(X(), xp));
          out.push(...rest);
          if (fin) {
            const divs = out.filter(f => f.t === 'div');
            if (divs.length === 1 && out.length > 1) {
              const d = divs[0];
              const others = out.filter(f => f !== d);
              return simp(div(mul(N(c), ...others, d.a), d.b), fin);
            }
          }
          if (!out.length) return N(c);
          if (c !== 1) out.unshift(N(c));
          return out.length === 1 ? out[0] : mul(...out);
        }
        case 'add': {
          const ts = [];
          for (const t of e.a) { const s = simp(t, fin); if (s.t === 'add') ts.push(...s.a); else ts.push(s); }
          const slots = new Map();
          const out = [];
          for (const t of ts) {
            const m = asMono(t);
            if (m) {
              if (slots.has(m.k)) slots.get(m.k).c += m.c;
              else { const s = { mono: true, c: m.c, k: m.k }; slots.set(m.k, s); out.push(s); }
            } else out.push(t);
          }
          const res = out.map(t => (t.mono ? mono(t.c, t.k) : t)).filter(t => !(t.t === 'num' && t.v === 0));
          if (!res.length) return N(0);
          return res.length === 1 ? res[0] : add(...res);
        }
      }
      return e;
    }

    /* ---------- 排版 ---------- */
    const FN = { sin: '\\sin', cos: '\\cos', ln: '\\ln' };
    function num(v) {
      v = clean(v);
      if (Number.isInteger(v)) return String(v);
      return String(+v.toFixed(4));
    }
    const isNeg = t => (t.t === 'num' && t.v < 0) || (t.t === 'mul' && t.a[0].t === 'num' && t.a[0].v < 0);
    function negate(t) {
      if (t.t === 'num') return N(-t.v);
      const c = -t.a[0].v, rest = t.a.slice(1);
      if (c === 1) return rest.length === 1 ? rest[0] : mul(...rest);
      return mul(N(c), ...rest);
    }
    const isXPow = f => isX(f) || (f.t === 'pow' && isX(f.b));
    function atomTex(e) {
      if (isX(e) || (e.t === 'num' && e.v >= 0) || isPend(e)) return tex(e);
      return '\\left(' + tex(e) + '\\right)';
    }
    function argTex(a) {
      if (isX(a) || (a.t === 'num' && a.v >= 0)) return ' ' + tex(a);
      return '\\left(' + tex(a) + '\\right)';
    }
    function outerTex(name, n) {
      if (name === 'pow') return 'u^{' + num(n) + '}';
      if (name === 'exp') return '\\mathrm{e}^{u}';
      return FN[name] + ' u';
    }
    function tex(e) {
      switch (e.t) {
        case 'num': return num(e.v);
        case 'x': return 'x';
        case 'add': {
          let s = '';
          e.a.forEach((t, i) => {
            const neg = isNeg(t);
            const body = tex(neg ? negate(t) : t);
            s += i === 0 ? (neg ? '-' : '') + body : (neg ? ' - ' : ' + ') + body;
          });
          return s;
        }
        case 'mul': {
          let s = '', prev = null;
          e.a.forEach((f, i) => {
            if (i === 0 && f.t === 'num' && f.v === -1 && e.a.length > 1) { s += '-'; prev = 'minus'; return; }
            let ft;
            if (f.t === 'num') ft = f.v < 0 && i > 0 ? '\\left(' + num(f.v) + '\\right)' : num(f.v);
            else if (f.t === 'add') ft = '\\left(' + tex(f) + '\\right)';
            else ft = tex(f);
            if (prev && prev !== 'minus') {
              const glue = (prev === 'num' && f.t !== 'num') || (prev === 'xpow' && f.t !== 'num');
              s += glue ? '' : ' \\cdot ';
            }
            s += ft;
            prev = f.t === 'num' ? 'num' : isXPow(f) ? 'xpow' : 'other';
          });
          return s;
        }
        case 'div': return '\\frac{' + tex(e.a) + '}{' + tex(e.b) + '}';
        case 'pow': {
          const b = e.b;
          const bt = (isX(b) || (b.t === 'num' && b.v >= 0)) ? tex(b) : '\\left(' + tex(b) + '\\right)';
          return bt + '^{' + num(e.n) + '}';
        }
        case 'fn':
          if (e.name === 'exp') return '\\mathrm{e}^{' + tex(e.a) + '}';
          return FN[e.name] + argTex(e.a);
        case 'D':
          return '\\htmlId{rp-' + e.id + '}{\\left(' + tex(e.e) + '\\right)^{\\prime}}';
        case 'Dout':
          return '\\htmlId{rp-' + e.id + '}{\\left.\\left(' + outerTex(e.name, e.n) + '\\right)^{\\prime}\\,\\right|_{u=' + tex(e.a) + '}}';
      }
      return '?';
    }

    /* ---------- 数值 ---------- */
    function ev(e, x) {
      switch (e.t) {
        case 'num': return e.v;
        case 'x': return x;
        case 'add': return e.a.reduce((s, t) => s + ev(t, x), 0);
        case 'mul': return e.a.reduce((s, t) => s * ev(t, x), 1);
        case 'div': return ev(e.a, x) / ev(e.b, x);
        case 'pow': return Math.pow(ev(e.b, x), e.n);
        case 'fn': {
          const a = ev(e.a, x);
          return e.name === 'sin' ? Math.sin(a) : e.name === 'cos' ? Math.cos(a) : e.name === 'exp' ? Math.exp(a) : Math.log(a);
        }
      }
      return NaN;
    }

    /* ---------- 卡牌 ---------- */
    const CARDS = [
      { id: 'const', name: '常数', ty: '基本', f: "(c)'=0" },
      { id: 'power', name: '幂', ty: '基本', f: "(x^n)'=nx^{n-1}" },
      { id: 'sum', name: '加法', ty: '法则', f: "(u+v)'=u'+v'", law: true },
      { id: 'scale', name: '数乘', ty: '法则', f: "(cu)'=c\\,u'", law: true },
      { id: 'product', name: '乘法', ty: '法则', f: "(uv)'=u'v+uv'", law: true },
      { id: 'quotient', name: '除法', ty: '法则', f: "\\left(\\tfrac uv\\right)'=\\tfrac{u'v-uv'}{v^2}", law: true },
      { id: 'chain', name: '链式', ty: '法则', f: "[f(u)]'=f'(u)\\,u'", law: true },
      { id: 'sin', name: '正弦', ty: '基本', f: "(\\sin u)'=\\cos u" },
      { id: 'cos', name: '余弦', ty: '基本', f: "(\\cos u)'=-\\sin u" },
      { id: 'exp', name: '指数', ty: '基本', f: "(\\mathrm{e}^u)'=\\mathrm{e}^u" },
      { id: 'ln', name: '对数', ty: '基本', f: "(\\ln u)'=\\tfrac1u" },
    ];
    const NAME = { sin: '正弦 $\\sin$', cos: '余弦 $\\cos$', exp: '指数 $\\mathrm{e}^{u}$', ln: '对数 $\\ln$', pow: '幂 $u^n$' };
    const ELEM = ['sin', 'cos', 'exp', 'ln'];
    function outer(name, u) {
      if (name === 'sin') return fn('cos', u);
      if (name === 'cos') return mul(N(-1), fn('sin', u));
      if (name === 'exp') return fn('exp', u);
      return div(N(1), u);
    }
    const err = m => ({ err: m });
    /** 对待求导节点 p 打出卡牌 card：返回新子树，或 {err} */
    function applyCard(card, p) {
      if (p.t === 'Dout') {
        if (p.name === 'pow') {
          if (card === 'power') return mul(N(p.n), pow(p.a, p.n - 1));
          return err('外层是幂函数 $u^{' + num(p.n) + '}$——用「幂」卡：指数拿下来，次数减一。');
        }
        if (ELEM.includes(card)) {
          if (card === p.name) return outer(card, p.a);
          return err('外层是' + NAME[p.name] + '，不是' + NAME[card] + '。');
        }
        return err('这是"外层函数的导数"：要用与外层函数对应的那张基本卡（' + NAME[p.name] + '）。');
      }
      const e = p.e;
      switch (card) {
        case 'const':
          return !hasX(e) ? N(0) : err('这个方块里含有 $x$，它会随 $x$ 变化，不是常数。');
        case 'power':
          if (isX(e)) return N(1);
          if (e.t === 'pow' && isX(e.b)) return mul(N(e.n), pow(X(), e.n - 1));
          if (e.t === 'pow') return err('底数不是单独的 $x$，而是一整个式子——这是"函数套函数"，先用「链式」拆开。');
          return err('「幂」卡只能直接用在 $x^n$（或单独的 $x$）上。');
        case 'sum':
          return e.t === 'add' ? add(...e.a.map(D)) : err('最外层不是"几项相加"，用不了「加法」。');
        case 'scale': {
          if (e.t === 'div' && !hasX(e.b) && hasX(e.a)) return mul(div(N(1), e.b), D(e.a));
          if (e.t !== 'mul') return err('「数乘」用于"常数 × 式子"的形状，这个方块不是乘积。');
          const cs = e.a.filter(f => !hasX(f)), rest = e.a.filter(hasX);
          if (!rest.length) return err('整个方块都是常数，用「常数」卡就行。');
          if (!cs.length) return err('这里没有常数因子：两个都含 $x$ 的式子相乘，要用「乘法」。');
          return mul(...cs, D(rest.length === 1 ? rest[0] : mul(...rest)));
        }
        case 'product': {
          if (e.t !== 'mul' || e.a.length < 2) return err('最外层不是乘积，用不了「乘法」。');
          const u = e.a[0], v = e.a.length === 2 ? e.a[1] : mul(...e.a.slice(1));
          return add(mul(D(u), v), mul(u, D(v)));
        }
        case 'quotient':
          if (e.t !== 'div') return err('最外层不是分式，用不了「除法」。');
          return div(add(mul(D(e.a), e.b), mul(N(-1), e.a, D(e.b))), pow(e.b, 2));
        case 'chain':
          if (!hasX(e)) return err('整个方块都是常数，用「常数」卡就行。');
          if (e.t === 'fn') return mul(Dout(e.name, e.a), D(e.a));
          if (e.t === 'pow') return mul(Dout('pow', e.b, e.n), D(e.b));
          return err('「链式」用于"函数套函数"，比如 $\\sin(x^2)$、$(x^2+1)^5$。这个方块的最外层不是一个函数。');
        default:
          if (e.t === 'fn' && e.name === card) {
            if (isX(e.a)) return outer(card, X());
            return err('括号里不是单独的 $x$，而是 $' + tex(e.a) + '$——先用「链式」把内外两层拆开。');
          }
          if (e.t === 'fn') return err('这是' + NAME[e.name] + '，不是' + NAME[card] + '。');
          return err('这个方块的最外层不是' + NAME[card] + '。');
      }
    }
    const ORDER = ['const', 'power', 'sum', 'scale', 'quotient', 'product', 'sin', 'cos', 'exp', 'ln', 'chain'];
    /** 能用在节点 p 上的卡（按推荐顺序） */
    const fits = p => ORDER.filter(c => !applyCard(c, p).err);
    function describe(p) {
      if (p.t === 'Dout') return '**外层函数的导数**：外层是' + NAME[p.name] + '，里层 $u=' + tex(p.a) + '$ 原样代入';
      const e = p.e;
      if (!hasX(e)) return '一个**常数**';
      if (isX(e)) return '单独的 $x$';
      if (e.t === 'pow' && isX(e.b)) return '$x$ 的**幂**';
      if (e.t === 'pow') return '一个式子的幂——**函数套函数**：外层是 $u^{' + num(e.n) + '}$，里层是 $' + tex(e.b) + '$';
      if (e.t === 'add') return '几项之**和**';
      if (e.t === 'mul' && e.a.some(f => !hasX(f))) return '**常数**乘以一个式子';
      if (e.t === 'mul') return '两个式子的**乘积**';
      if (e.t === 'div') return '两个式子的**商**';
      if (e.t === 'fn' && isX(e.a)) return '基本函数 $' + tex(e) + '$';
      if (e.t === 'fn') return '**函数套函数**：外层是' + NAME[e.name] + '，里层是 $' + tex(e.a) + '$';
      return '一个式子';
    }
    const OK = {
      const: '常数不随 $x$ 变化，导数为 $0$。',
      power: '幂：指数拿下来，次数减一。',
      sum: '和的导数，等于导数的和——拆成了几块。',
      scale: '常数系数提到外面，只对剩下的部分求导。',
      product: '前导后不导，加上前不导后导。',
      quotient: '上导下不导，减去上不导下导，再除以下的平方。',
      chain: '拆成两层：**外层的导数**（里层原样代入）乘以**里层的导数**。',
      sin: '$\\sin$ 的导数是 $\\cos$。',
      cos: '$\\cos$ 的导数是 $-\\sin$。',
      exp: '$\\mathrm{e}^{u}$ 的导数还是它自己。',
      ln: '$\\ln u$ 的导数是 $\\frac1u$。',
    };
    return { N, X, add, mul, div, pow, fn, D, Dout, hasX, pend, find, rep, simp, tex, ev, applyCard, fits, describe, CARDS, OK };
  })();
  /* ENGINE:END */
  Book.rulesEngine = E;   // 供调试与测试

  /* ---------- 关卡 ---------- */
  const { X, add, mul, div, pow, fn } = E;
  const LV = {
    t1: { f: () => add(pow(X(), 3), mul(2, X())), name: '加法' },
    t2: { f: () => mul(X(), fn('sin', X())), name: '乘法' },
    t3: { f: () => fn('sin', pow(X(), 2)), name: '复合' },
    b1: { f: () => add(mul(3, pow(X(), 4)), mul(-1, X())), name: '多项式' },
    b2: { f: () => mul(pow(X(), 2), fn('exp', X())), name: '两个函数的积' },
    b3: { f: () => fn('cos', mul(3, X())), name: '里面套着 3x' },
    b4: { f: () => pow(add(pow(X(), 2), 1), 5), name: '五次方套多项式' },
    b5: { f: () => div(X(), add(1, pow(X(), 2))), name: '商' },
    b6: { f: () => mul(fn('exp', X()), fn('ln', X())), name: '指数与对数' },
    b7: { f: () => mul(fn('exp', fn('sin', X())), pow(X(), 2)), name: '最后一关' },
  };

  /**
   * 卡牌求导游戏
   * o: { levels:[key], mode:'tutorial'|'boss', onWin(hearts), guideLevel:i=>'explicit'|'shape' }
   */
  function cardGame(parent, ctx, o) {
    injectCSS();
    const boss = o.mode === 'boss';
    const G = {};
    const board = el('div', { class: 'rg-board' });
    const top = el('div', { class: 'rg-top' });
    const goal = el('div', { class: 'rg-goal' });
    const expr = el('div', { class: 'rg-expr' });
    const msg = el('div', { class: 'rg-msg' });
    const panel = el('div', { class: 'rg-panel' });
    const hand = el('div', { class: 'rg-hand' });
    const actions = el('div', { class: 'rg-actions' });
    board.append(top, goal, expr, msg, panel, hand, actions);
    board._game = G;   // 供调试与测试
    parent.appendChild(board);

    const cardEls = {};
    E.CARDS.forEach(c => {
      const b = el('button', { class: 'rg-card' + (c.law ? ' law' : ''), type: 'button', title: c.name },
        el('div', { class: 'ty', text: c.ty }), el('div', { class: 'nm', text: c.name }), el('div', { class: 'fx', html: U.tex(c.f) }));
      b.addEventListener('click', () => play(c.id, b));
      cardEls[c.id] = b;
      hand.appendChild(b);
    });
    const hintBtn = W.btn('提示', () => useHint(), { small: true, kind: 'quiet', icon: 'hint' });
    const restartBtn = W.btn('重新开始', () => start(), { small: true, kind: 'quiet', icon: 'refresh' });
    const tipEl = el('span', { class: 'small muted', style: { fontFamily: 'var(--sans)' }, html: '先点选一个<span class="hl-accent">虚线方块</span>，再打出一张卡。' });
    actions.append(tipEl, el('span', { class: 'btn-row', style: { marginLeft: 'auto' } }, hintBtn, restartBtn));

    function setMsg(html, kind) {
      const icon = kind === 'ok' ? 'check' : kind === 'no' ? 'x' : kind === 'tip' ? 'hint' : 'story';
      msg.className = 'rg-msg' + (kind ? ' ' + kind : '');
      msg.innerHTML = U.icon(icon) + '<div>' + U.md(html) + '</div>';
    }
    function renderTop() {
      top.innerHTML = '';
      const left = el('div', { html: (boss ? '试炼 ' : '教程 ') + '第 <b>' + (G.li + 1) + '</b> / ' + o.levels.length + ' 关　·　' + U.esc(LV[o.levels[G.li]].name) });
      const pips = el('span', { class: 'rg-pips' });
      o.levels.forEach((_, i) => pips.appendChild(el('span', { class: 'rg-pip' + (i < G.li || (i === G.li && G.phase === 'clear') ? ' done' : i === G.li ? ' cur' : '') })));
      left.appendChild(pips);
      const right = el('div', { class: 'rg-stat' });
      if (boss) {
        const h = W.hearts(G.max, G.hearts);
        right.append(h, el('span', { class: 'rg-tok', title: '提示次数', html: U.icon('hint') + '×' + G.hints }));
      } else right.append(el('span', { text: '不会扣生命，随便试' }));
      top.append(left, right);
      hintBtn.setLabel(boss ? '提示（剩 ' + G.hints + '）' : '提示', 'hint');
      hintBtn.disabled = G.phase !== 'play' || (boss && G.hints <= 0);
    }
    function renderExpr(fresh) {
      expr.innerHTML = U.tex("y' = " + E.tex(G.tree), true);
      expr.querySelectorAll('[id^="rp-"]').forEach(node => {
        const id = +node.id.slice(3);
        node.classList.add('rp');
        if (id === G.sel) node.classList.add('sel');
        if (fresh && fresh.has(id)) node.classList.add('fresh');
        node.addEventListener('click', e => {
          e.stopPropagation();
          if (G.phase !== 'play') return;
          G.sel = id; clearHint(); renderExpr(); guide();
        });
      });
    }
    function clearHint() { Object.values(cardEls).forEach(b => b.classList.remove('hint')); }
    function guide() {
      const p = G.sel != null ? E.find(G.tree, G.sel) : null;
      if (!p) return;
      if (boss) { setMsg('选中的方块是' + E.describe(p) + '。', null); return; }
      const best = E.fits(p)[0];
      const card = E.CARDS.find(c => c.id === best);
      const explicit = o.guide ? o.guide(G.li) === 'explicit' : G.li === 0;
      setMsg('选中的方块是' + E.describe(p) + '。' + (explicit && card ? '打出「**' + card.name + '**」卡。' : ''), 'tip');
    }
    function loadLevel(i) {
      G.li = i; G.phase = 'play';
      G.orig = LV[o.levels[i]].f();
      G.tree = E.D(G.orig);
      G.sel = G.tree.id;
      panel.innerHTML = ''; panel.style.display = 'none';
      hand.style.display = ''; msg.style.display = ''; expr.style.display = ''; goal.style.display = ''; tipEl.style.display = '';
      Object.values(cardEls).forEach(b => { b.disabled = false; });
      goal.innerHTML = '原函数　' + U.tex('y=' + E.tex(G.orig));
      renderTop();
      renderExpr(new Set([G.tree.id]));
      guide();
    }
    function play(card, btn) {
      if (G.phase !== 'play') return;
      const p = G.sel != null ? E.find(G.tree, G.sel) : null;
      if (!p) { setMsg('先点选一个带虚线框的方块。', 'no'); return; }
      const r = E.applyCard(card, p);
      clearHint();
      if (r.err) {
        btn.classList.remove('bad'); void btn.offsetWidth; btn.classList.add('bad');
        if (boss) {
          G.hearts--; G.mistakes++;
          renderTop();
          setMsg(r.err + '　<b class="hl-accent">−1 ♥</b>', 'no');
          if (G.hearts <= 0) return lose();
        } else setMsg(r.err, 'no');
        return;
      }
      const before = new Set(E.pend(G.tree).map(q => q.id));
      G.tree = E.simp(E.rep(G.tree, p.id, r));
      const ids = E.pend(G.tree).map(q => q.id);
      const fresh = new Set(ids.filter(id => !before.has(id)));
      G.sel = ids.find(id => fresh.has(id)) || ids[0] || null;
      renderExpr(fresh);
      const cd = E.CARDS.find(c => c.id === card);
      setMsg('「' + cd.name + '」：' + E.OK[card], 'ok');
      if (!ids.length) U.timeout(clear, 450);
      else if (!boss) U.timeout(() => { if (G.phase === 'play') guide(); }, 1400);
    }
    function useHint() {
      if (G.phase !== 'play') return;
      const p = G.sel != null ? E.find(G.tree, G.sel) : null;
      if (!p) { setMsg('先点选一个方块，再要提示。', 'no'); return; }
      if (boss) { if (G.hints <= 0) return; G.hints--; renderTop(); }
      const best = E.fits(p)[0];
      if (best) cardEls[best].classList.add('hint');
      setMsg('发光的那张卡适合这个方块。', 'tip');
    }
    function verify(final) {
      const f = x => E.ev(G.orig, x), g = x => E.ev(final, x);
      let ok = true, n = 0;
      for (const x of [0.37, 0.8, 1.3, 2.1]) {
        const a = g(x), b = U.deriv(f, x, 1e-5);
        if (!isFinite(a) || !isFinite(b)) continue;
        n++;
        if (Math.abs(a - b) > 1e-4 * (1 + Math.abs(b))) ok = false;
      }
      return ok && n > 0;
    }
    function clear() {
      G.phase = 'clear';
      const final = E.simp(G.tree, true);
      const ok = verify(final);
      renderTop();
      hand.style.display = 'none'; msg.style.display = 'none'; expr.style.display = 'none';
      panel.style.display = ''; panel.innerHTML = '';
      const last = G.li === o.levels.length - 1;
      panel.append(
        el('div', { class: 'rg-k', text: '击 破' }),
        el('h4', { text: LV[o.levels[G.li]].name + ' · 拆解完成' }),
        el('div', { class: 'rg-final', html: U.tex('\\left(' + E.tex(G.orig) + "\\right)' = " + E.tex(final), true) }),
        el('div', null, W.tag(ok ? '数值验证 ✓' : '数值验证未通过', ok ? 'green' : 'accent')));
      const row = el('div', { class: 'btn-row', style: { justifyContent: 'center', marginTop: '16px' } });
      if (last) row.appendChild(W.btn(boss ? '完成试炼' : '完成教程', () => win(), { kind: 'primary', icon: 'check' }));
      else if (boss && (G.li === 2 || G.li === 4)) row.appendChild(W.btn('中场休息', () => boon(), { kind: 'primary', icon: 'reward' }));
      else row.appendChild(W.btn('下一关', () => loadLevel(G.li + 1), { kind: 'primary', icon: 'right' }));
      panel.appendChild(row);
    }
    function boon() {
      panel.innerHTML = '';
      panel.append(el('div', { class: 'rg-k', text: '中 场 休 息' }), el('h4', { text: '选一份礼物带走' }));
      const grid = el('div', { class: 'rg-boons' });
      const full = G.hearts >= G.max;
      const mk = (icon, name, desc, fnc) => {
        const b = el('button', { class: 'rg-boon', type: 'button' }, el('div', { class: 'bi', html: U.icon(icon) }), el('div', { class: 'bn', text: name }), el('div', { class: 'bd', html: U.md(desc) }));
        b.addEventListener('click', () => { fnc(); loadLevel(G.li + 1); });
        return b;
      };
      grid.append(
        mk('heart', '回春', full ? '生命已满：生命上限 **+1**，并回满。' : '恢复 **1** 颗心。', () => { if (full) G.max++; G.hearts = Math.min(G.max, G.hearts + 1); }),
        mk('hint', '灵感', '获得 **1** 次提示：让合适的卡发光。', () => { G.hints++; }));
      panel.appendChild(grid);
    }
    function lose() {
      G.phase = 'lost';
      renderTop();
      Object.values(cardEls).forEach(b => { b.disabled = true; });
      U.timeout(() => {
        hand.style.display = 'none'; msg.style.display = 'none'; goal.style.display = 'none'; expr.style.display = 'none'; tipEl.style.display = 'none';
        panel.style.display = ''; panel.innerHTML = '';
        panel.append(el('div', { class: 'rg-k', text: '本 局 结 束' }), el('h4', { text: '这一局输了' }),
          el('p', { html: U.md('停在第 ' + (G.li + 1) + ' 关。别灰心：看清楚**最外层**是哪种运算，再选卡。每一局都会从头开始。') }),
          el('div', { class: 'btn-row', style: { justifyContent: 'center' } }, W.btn('再来一局', () => start(), { kind: 'primary', icon: 'refresh' })));
      }, 700);
    }
    function win() {
      G.phase = 'won';
      panel.innerHTML = '';
      goal.style.display = 'none'; tipEl.style.display = 'none';
      const stars = G.hearts >= 3 ? 3 : G.hearts === 2 ? 2 : 1;
      if (boss) {
        panel.append(el('div', { class: 'rg-k', text: '试 炼 完 成' }), el('h4', { text: '七道题，全部拆解' }),
          el('div', { style: { margin: '6px 0 10px' } }, W.starsRow(stars)),
          el('p', { html: U.md('剩余生命 **' + G.hearts + '**，失误 **' + G.mistakes + '** 次。' + (stars < 3 ? '想要三星？保住三颗心走完全程。' : '三颗心全在，漂亮。')) }),
          el('div', { class: 'btn-row', style: { justifyContent: 'center' } }, W.btn('再来一局', () => start(), { kind: 'quiet', icon: 'refresh' })));
      } else {
        panel.append(el('div', { class: 'rg-k', text: '教 程 完 成' }), el('h4', { text: '你已经会用这副牌了' }),
          el('p', { html: U.md('规则就这么多：**看清最外层，选对卡，一层层往里拆**。下一幕是真正的试炼——打错一张牌，要扣一颗心。') }),
          el('div', { class: 'btn-row', style: { justifyContent: 'center' } }, W.btn('再练一遍', () => start(), { kind: 'quiet', icon: 'refresh' })));
      }
      o.onWin && o.onWin(stars, G.hearts);
    }
    function start() {
      G.hearts = 3; G.max = 3; G.hints = boss ? 1 : 0; G.mistakes = 0;
      loadLevel(0);
    }
    start();
    return { E, G };
  }

  /* ---------- 齿轮 ---------- */
  function drawGear(p, cx, cy, r, n, th, col) {
    const h = 0.085;
    p.px(c => {
      const X0 = p.X(cx), Y0 = p.Y(cy), s = p.sx(1);
      const M = Math.max(160, n * 18);
      c.beginPath();
      for (let i = 0; i <= M; i++) {
        const ph = i / M * Math.PI * 2;
        const wv = Math.tanh(2.4 * Math.sin(n * (ph - th))) / Math.tanh(2.4);
        const rr = (r + h * wv) * s;
        const x = X0 + rr * Math.cos(ph), y = Y0 - rr * Math.sin(ph);
        if (i) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.closePath();
      c.fillStyle = Theme.a(col, .13); c.fill();
      c.strokeStyle = col; c.lineWidth = 1.5; c.stroke();
      if (r > .4) { c.beginPath(); c.arc(X0, Y0, (r - .22) * s, 0, Math.PI * 2); c.strokeStyle = Theme.a(col, .35); c.lineWidth = 1; c.stroke(); }
      c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X0 + (r - .1) * s * Math.cos(th), Y0 - (r - .1) * s * Math.sin(th));
      c.strokeStyle = Theme.c.accent; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke();
      c.beginPath(); c.arc(X0 + (r - .1) * s * Math.cos(th), Y0 - (r - .1) * s * Math.sin(th), 3.2, 0, Math.PI * 2); c.fillStyle = Theme.c.accent; c.fill();
      c.beginPath(); c.arc(X0, Y0, Math.max(3.5, .09 * s), 0, Math.PI * 2); c.fillStyle = Theme.c.panel; c.fill(); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke();
    });
  }

  Book.chapter({
    id: 'rules',
    title: '求导法则',
    subtitle: '加、乘、除与复合',
    question: '训练一个神经网络，要对一个由上亿个零件拼成的函数求导——**不可能每次都从定义出发取极限。有没有几条通用的法则？**',
    blurb: '复杂的函数都是用简单的函数拼出来的。学会四条法则，就能把它们一层层拆开求导。',
    outro: '加、乘、除、套——四条法则，再加上基本函数的导数：从今往后，任何初等函数你都能求导。链式法则还给出了 $(\\arctan x)\'=\\frac{1}{1+x^2}$——通往 $\\pi$ 的入口。',
    scenes: [
      /* ================= 1 叙事 ================= */
      {
        id: 'forge', kind: 'story', title: '上亿个零件',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '训练一个大型神经网络，本质上是在对一个由上亿个参数拼成的函数**求导**，再沿着导数的反方向，一点点调整参数。',
            '没有人会对这样的函数从定义出发取极限。它们都是用几种简单的"零件"拼起来的：**加、乘、除、套**——套，就是把一个函数的结果送进另一个函数。',
            '只要每一种拼法都有一条现成的**法则**，复杂的函数就能一层层拆开求导。今天各种 AI 框架里的"自动求导"，做的正是这件事。',
            '这些法则，大多出自莱布尼茨 17 世纪 70 年代的手稿。这一章把它们一条条"看"出来，最后用一副卡牌来练手。',
            '终极问题也要用到它们：第八章计算 $\\pi$ 时，需要 $\\arctan x$ 的导数——它只能靠链式法则求出来。',
          ]);
          const F = W.figure(fig, { title: '一个函数，拆成零件', legend: [['gold', '加 · 乘'], ['violet', '套（复合）'], ['blue', '基本函数']] });
          const N = {
            root: [0, 2.15, '+', 'gold'], mul: [-1.65, 1.05, '\\times', 'gold'], exp: [1.65, 1.05, '\\e^{\\,u}', 'violet'],
            x2a: [-2.45, -0.1, 'x^2', 'blue'], sin: [-0.85, -0.1, '\\sin x', 'blue'], x2b: [1.65, -0.1, 'x^2', 'blue'],
          };
          const E = [['root', 'mul'], ['root', 'exp'], ['mul', 'x2a'], ['mul', 'sin'], ['exp', 'x2b']];
          const RULE = { root: '加法法则', mul: '乘法法则', exp: '链式法则' };
          let t = 0;
          const p = new Plot(F.body, {
            xmin: -3.3, xmax: 3.3, ymin: -0.75, ymax: 2.95, equal: true, grid: false, axes: false, height: 290,
            draw(p) {
              const c = Theme.c;
              E.forEach(([a, b], i) => {
                const A = N[a], B = N[b];
                p.seg(A[0], A[1] - 0.22, B[0], B[1] + 0.24, { color: c.axis, width: 1.2, glow: false });
                const k = (t * 0.45 + i * 0.21) % 1;
                p.dot(U.lerp(B[0], A[0], k), U.lerp(B[1] + 0.24, A[1] - 0.22, k), { color: c.green, r: 2.6, ring: 0, alpha: 0.85 });
              });
              Object.keys(N).forEach(key => {
                const [x, y, tex, col] = N[key];
                p.circle(x, y, 0.3, { color: c[col], width: 1.6, fill: Theme.a(col, .14) });
                p.tex('n-' + key, tex, x, y, { size: key === 'root' || key === 'mul' ? 20 : 15, color: col });
                if (RULE[key]) p.label(RULE[key], x, y, { dx: key === 'mul' ? -26 : 26, dy: -2, align: key === 'mul' ? 'right' : 'left', size: 11.5, color: c.muted });
              });
              p.tex('f', 'f(x)=x^2\\sin x+\\e^{x^2}', 0, 2.75, { size: 17, color: 'ink' });
            },
          });
          p.animate(dt => { t += dt; });
          F.setCaption('绿色小点表示导数从底下的零件往上传：每经过一个节点，就用一条法则把它们组合起来。');
        },
      },

      /* ================= 2 加法与数乘 ================= */
      {
        id: 'sum', kind: 'lesson', title: '加法与数乘',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "多项式是芯片最拿手的函数，它由一项一项加起来。每一项的导数都会求了，整个多项式的导数怎么求？" });
          U.paras(text, [
            '把两个函数**叠起来**：$f+g$ 在每一点的高度，就是 $f$ 与 $g$ 的高度之和。',
            '那么坡度呢？让 $x$ 往前走一小步 $\\dd x$：$f$ 升高 $\\dd f$，$g$ 升高 $\\dd g$，叠起来的高度就升高 $\\dd f+\\dd g$。两边都除以 $\\dd x$：',
            '$$\\frac{\\dd(f+g)}{\\dd x}=\\frac{\\dd f}{\\dd x}+\\frac{\\dd g}{\\dd x}$$',
            '拖动图上的圆点，看看三条切线的斜率是不是总满足这个关系。',
            '再切换到"**数乘**"：把一个函数竖直拉伸 $c$ 倍，每一段的升高都变成 $c$ 倍，坡度当然也是 $c$ 倍。',
          ]);
          W.keybox(text, {
            title: '加法与数乘', tex: "(f+g)'=f'+g'\\qquad (cf)'=c\\,f'",
            note: '两条合起来，多项式就能逐项求导了：$(3x^2+5x-7)\'=6x+5$。',
          });

          let mode = 'sum', x = ctx.state.x != null ? ctx.state.x : 1.2, c = 1.8;
          const f = t => 0.3 * t * t, g = t => Math.sin(t);
          const s1 = t => Math.sin(t);
          const top = t => (mode === 'sum' ? f(t) + g(t) : c * s1(t));
          const F = W.figure(fig, { title: '叠起来的坡' });
          const p = new Plot(F.body, {
            xmin: -4, xmax: 4, ymin: -2.6, ymax: 5.4, height: 360,
            draw(p) {
              const k = C(), sp = .9;
              if (mode === 'sum') {
                p.fn(f, { color: k.blue, width: 2 });
                p.fn(g, { color: k.gold, width: 2 });
                p.fn(top, { color: k.accent, width: 2.8 });
                p.line(x, f(x), U.deriv(f, x), { span: sp, color: k.blue, width: 1.6, dash: [5, 4] });
                p.line(x, g(x), U.deriv(g, x), { span: sp, color: k.gold, width: 1.6, dash: [5, 4] });
                p.line(x, top(x), U.deriv(top, x), { span: sp, color: k.accent, width: 2 });
                p.vline(x, { color: k.axis });
                p.dot(x, f(x), { color: k.blue, r: 4 }); p.dot(x, g(x), { color: k.gold, r: 4 });
                p.labelPx('f(x) = 0.3x²', 12, 18, { color: k.blue, math: true, size: 14, bg: true });
                p.labelPx('g(x) = sin x', 12, 40, { color: k.gold, math: true, size: 14, bg: true });
                p.labelPx('f + g', 12, 62, { color: k.accent, math: true, size: 14, bg: true });
              } else {
                p.fn(s1, { color: k.blue, width: 2 });
                p.fn(top, { color: k.accent, width: 2.8 });
                p.line(x, s1(x), Math.cos(x), { span: sp, color: k.blue, width: 1.6, dash: [5, 4] });
                p.line(x, top(x), c * Math.cos(x), { span: sp, color: k.accent, width: 2 });
                p.vline(x, { color: k.axis });
                p.dot(x, s1(x), { color: k.blue, r: 4 });
                p.labelPx('f(x) = sin x', 12, 18, { color: k.blue, math: true, size: 14, bg: true });
                p.labelPx('c · f(x)', 12, 40, { color: k.accent, math: true, size: 14, bg: true });
              }
            },
          });
          p.handle({
            get: () => [x, top(x)],
            set: nx => { x = U.clamp(nx, -3.8, 3.8); ctx.state.x = x; update(); },
            onEnd: () => ctx.award('r-sum'),
          });
          const seg = W.seg([{ label: '加法', value: 'sum' }, { label: '数乘', value: 'scale' }], { value: mode, onChange: v => { mode = v; layout(); update(); } });
          const cs = W.slider({ label: '倍数 $c$', min: -2, max: 2.5, step: 0.1, value: c, onInput: v => { c = v; update(); } });
          F.controls.append(seg, cs);
          const ro = W.readouts(fig);
          const r1 = W.readout("$f'(x)$", { parent: ro, color: 'blue' });
          const r2 = W.readout("$g'(x)$", { parent: ro, color: 'gold' });
          const r3 = W.readout("$f'+g'$", { parent: ro });
          const r4 = W.readout("$(f+g)'$（实测）", { parent: ro, color: 'accent' });
          function layout() {
            cs.style.display = mode === 'scale' ? '' : 'none';
            r2.style.display = mode === 'sum' ? '' : 'none';
            r1.setLabel("$f'(x)$");
            r3.setLabel(mode === 'sum' ? "$f'+g'$" : "$c\\cdot f'$");
            r4.setLabel(mode === 'sum' ? "$(f+g)'$（实测）" : "$(cf)'$（实测）");
          }
          function update() {
            if (mode === 'sum') {
              const a = U.deriv(f, x), b = U.deriv(g, x);
              r1.set(U.fmt(a, 3)); r2.set(U.fmt(b, 3)); r3.set(U.fmt(a + b, 3)); r4.set(U.fmt(U.deriv(top, x), 3));
            } else {
              const a = Math.cos(x);
              r1.set(U.fmt(a, 3)); r3.set(U.fmt(c * a, 3)); r4.set(U.fmt(U.deriv(top, x), 3));
            }
            p.request();
          }
          layout(); update();
        },
      },

      /* ================= 3 乘法法则 ================= */
      {
        id: 'product', kind: 'lesson', title: '乘法法则：长方形',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "$x^2\\sin x$、价格 × 销量……乘积到处都是。可两个函数之积的导数，**并不是**导数之积——那它是什么？" });
          U.paras(text, [
            '乘法就没有那么"顺"了。设 $u=f(x)$、$v=g(x)$，把乘积 $uv$ 想成一个长方形的面积：宽 $u$，高 $v$。',
            '$x$ 变化一点点，宽增加 $\\Delta u$，高增加 $\\Delta v$。面积多出了**三块**：右边一条 $v\\,\\Delta u$，上面一条 $u\\,\\Delta v$，以及角落里一小块 $\\Delta u\\,\\Delta v$。',
            '$$\\Delta(uv)=v\\,\\Delta u+u\\,\\Delta v+\\Delta u\\,\\Delta v$$',
            '拖动"**一起缩小**"：两条长条和增量同步变小，角落那块却小得**快得多**——增量缩小 10 倍，它缩小 100 倍。',
            '两边同除以 $\\Delta x$，再让 $\\Delta x\\to0$。角落那一项 $\\frac{\\Delta u}{\\Delta x}\\cdot\\Delta v\\to u\'\\cdot0=0$，消失了。剩下的就是：',
          ]);
          W.keybox(text, { title: '乘法法则', tex: "(uv)'=u'v+uv'", note: '口诀：前导后不导，加上前不导后导。' });
          W.callout(text, {
            kind: 'think', title: '一个常见的错误',
            text: "以为 $(uv)'=u'v'$。试试 $u=v=x$：$(x\\cdot x)'=(x^2)'=2x$；而 $u'v'=1\\cdot1=1$，显然不对。用乘法法则：$1\\cdot x+x\\cdot1=2x$。",
          });

          let u = 2.0, v = 1.5, du0 = 0.7, dv0 = 0.5, s = 1;
          const F = W.figure(fig, { title: '长大的长方形' });
          const p = new Plot(F.body, {
            xmin: -0.35, xmax: 3.75, ymin: -0.35, ymax: 2.55, equal: true, grid: false, axes: false, height: 330,
            draw(p) {
              const k = C(), du = du0 * s, dv = dv0 * s;
              p.rect(0, 0, u, v, { fill: Theme.a('blue', .12), color: k.blue, width: 1.6 });
              p.rect(u, 0, du, v, { fill: Theme.a('gold', .28), color: k.gold, width: 1.2 });
              p.rect(0, v, u, dv, { fill: Theme.a('green', .22), color: k.green, width: 1.2 });
              p.rect(u, v, du, dv, { fill: Theme.a('accent', .45), color: k.accent, width: 1.2 });
              p.label('uv', u / 2, v / 2, { align: 'center', math: true, size: 18, color: k.blue });
              if (p.sx(du) > 34) p.label('vΔu', u + du / 2, v / 2, { align: 'center', math: true, size: 14, color: k.gold });
              if (p.sy(dv) > 18) p.label('uΔv', u / 2, v + dv / 2, { align: 'center', math: true, size: 14, color: k.green });
              if (p.sx(du) > 44 && p.sy(dv) > 18) p.label('ΔuΔv', u + du / 2, v + dv / 2, { align: 'center', math: true, size: 12, color: k.accent });
              p.measure(0, -0.15, u, -0.15, 'u', { color: k.ink2, side: 1 });
              p.measure(-0.15, 0, -0.15, v, 'v', { color: k.ink2, side: -1 });
              if (p.sx(du) > 26) p.measure(u, -0.15, u + du, -0.15, 'Δu', { color: k.gold, side: 1 });
              if (p.sy(dv) > 24) p.measure(-0.15, v, -0.15, v + dv, 'Δv', { color: k.green, side: -1 });
            },
          });
          const sl = [
            W.slider({ label: '宽 $u$', min: 0.6, max: 2.6, step: 0.05, value: u, onInput: x => { u = x; update(); } }),
            W.slider({ label: '高 $v$', min: 0.5, max: 1.9, step: 0.05, value: v, onInput: x => { v = x; update(); } }),
            W.slider({ label: '一起缩小', min: 0.01, max: 1, log: true, value: 1, fmt: x => '×' + U.sig(x, 2), color: 'accent', onInput: x => { s = x; update(); if (s < 0.12) ctx.award('r-product'); } }),
          ];
          F.controls.append(...sl);
          const ro = W.readouts(fig);
          const rA = W.readout('$v\\,\\Delta u$', { parent: ro, color: 'gold' });
          const rB = W.readout('$u\\,\\Delta v$', { parent: ro, color: 'green' });
          const rC = W.readout('$\\Delta u\\,\\Delta v$', { parent: ro, color: 'accent' });
          const rP = W.readout('角落占增量的比例', { parent: ro, big: true });
          function update() {
            const du = du0 * s, dv = dv0 * s;
            const a = v * du, b = u * dv, c = du * dv;
            rA.set(U.sig(a, 3)); rB.set(U.sig(b, 3)); rC.set(U.sig(c, 3));
            rP.set(U.fmt(100 * c / (a + b + c), 2) + '%');
            p.request();
          }
          update();
        },
      },

      /* ================= 应用：价格与收入 ================= */
      {
        id: 'revenue', kind: 'world', tag: '经济学', title: '价格与收入',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '乘法法则天天在商店里上演。一家奶茶店发现：一杯定价 $p$ 元时，每天能卖出 $q=100-2p$ 杯——每涨价 $1$ 元，就少卖 $2$ 杯。',
            '每天的收入是 $R=p\\cdot q$。在右图里，它恰好是需求线下面那个<span class="hl-blue">**长方形的面积**</span>：宽是销量 $q$，高是价格 $p$。',
            '老板想涨价 $\\Delta p$。好处：还在买的每一杯都多赚 $\\Delta p$，收入多出上面一条<span class="hl-gold">金色长条</span> $q\\,\\Delta p$。坏处：少卖了 $|\\Delta q|$ 杯，失去右边一条<span class="hl-accent">朱色长条</span> $p\\,|\\Delta q|$。',
            '这正是上一幕长方形的两条边！角落那一小块 $\\Delta p\\,\\Delta q$ 在 $\\Delta p$ 很小时可以忽略。把 $u=p$、$v=q$ 代进乘法法则 $(uv)\'=u\'v+uv\'$：',
            '$$\\frac{\\dd R}{\\dd p}=1\\cdot q+p\\cdot\\frac{\\dd q}{\\dd p}=q-2p$$',
            '拖动需求线上的圆点改变价格：金色条比朱色条宽，说明还该涨价；朱色条更宽，就该降价。两条一样宽时，收入最高——此时 $q=2p$，也就是 $p=25$ 元，每天卖 $50$ 杯，收入 $1250$ 元。',
          ]);
          W.callout(text, {
            kind: 'world', title: '经济学家的说法',
            text: '"价格涨 1%，销量跌百分之几"，叫作**需求弹性**，等于 $\\left|\\frac{\\dd q}{\\dd p}\\cdot\\frac{p}{q}\\right|$。弹性大于 $1$ 时，涨价会让收入减少；小于 $1$ 时，涨价让收入增加。收入最高的那一点，弹性恰好等于 $1$：在 $p=25$ 处，$2\\times\\frac{25}{50}=1$。',
          });

          const Q = x => 100 - 2 * x, R = x => x * Q(x);
          let pr = ctx.state.p != null ? ctx.state.p : 15, dp = 4;
          const F = W.figure(fig, { title: '收入 = 长方形的面积' });
          const p = new Plot(F.body, {
            xmin: -7, xmax: 110, ymin: -7, ymax: 57, height: 300, xlabel: 'q', ylabel: 'p', xstep: 20, ystep: 10,
            draw(p) {
              const c = C(), q = Q(pr), p2 = Math.min(50, pr + dp), q2 = Q(p2);
              p.rect(0, 0, q, pr, { fill: Theme.a('blue', .12), color: c.blue, width: 1.3 });
              p.rect(0, pr, q2, p2 - pr, { fill: Theme.a('gold', .34), color: c.gold, width: 1.1 });
              p.rect(q2, pr, q - q2, p2 - pr, { fill: Theme.a('violet', .3), color: c.violet, width: 1 });
              p.rect(q2, 0, q - q2, pr, { fill: Theme.a('accent', .26), color: c.accent, width: 1.1 });
              p.seg(0, 50, 100, 0, { color: c.ink2, width: 2.2 });
              p.label('需求线 q = 100 − 2p', 78, 11, { dx: 6, dy: -6, size: 12, color: c.ink2, bg: true });
              p.label('R = pq = ' + U.fmt(R(pr), 1), q / 2, pr / 2, { align: 'center', size: 13, color: c.blue, bg: true });
              if (p.sy(p2 - pr) > 13) p.label('+ qΔp', q2 / 2, (pr + p2) / 2, { align: 'center', size: 12, color: c.gold, math: true });
              if (p.sx(q - q2) > 18) p.label('− p|Δq|', (q + q2) / 2, pr / 2, { align: 'center', size: 12, color: c.accent, math: true, bg: true });
              p.seg(q, 0, q, -2.2, { color: c.ink2, width: 1 });
              p.label('q = ' + U.fmt(q, 1), q, -2.2, { dy: 2, align: 'center', base: 'top', size: 11.5, color: c.ink2 });
            },
          });
          const projP = (x, y) => {
            const A = [p.X(100), p.Y(0)], B = [p.X(0) - A[0], p.Y(50) - A[1]], P = [p.X(x) - A[0], p.Y(y) - A[1]];
            return 50 * (P[0] * B[0] + P[1] * B[1]) / (B[0] * B[0] + B[1] * B[1]);
          };
          p.handle({
            get: () => [Q(pr), pr],
            set: (x, y) => { let v = U.clamp(projP(x, y), 1, 48); if (Math.abs(v - 25) < 0.4) v = 25; setP(Math.round(v * 10) / 10); },
            color: 'blue',
          });
          const g = new Plot(F.body, {
            xmin: -3, xmax: 52, ymin: -130, ymax: 1480, height: 170, xstep: 10, ystep: 500, xlabel: 'p', ylabel: '',
            draw(g) {
              const c = C();
              g.fn(R, { from: 0, to: 50, color: c.blue, width: 2.4 });
              g.seg(25, 0, 25, 1250, { color: Theme.a('green', .55), dash: [3, 4], width: 1.1 });
              g.line(pr, R(pr), Q(pr) - 2 * pr, { color: c.accent, width: 2, px: 70 });
              g.dot(pr, R(pr), { color: c.blue, r: 5 });
              g.labelPx('收入 R(p)　切线斜率 dR/dp = q − 2p = ' + U.fmt(Q(pr) - 2 * pr, 1), g.X(0) + 8, 13, { size: 12, color: c.accent, bg: true });
            },
          });
          g.handle({ get: () => [pr, R(pr)], set: x => { let v = U.clamp(x, 1, 48); if (Math.abs(v - 25) < 0.4) v = 25; setP(Math.round(v * 10) / 10); }, color: 'blue' });
          const sd = W.slider({ label: '涨价 $\\Delta p$', min: 0.5, max: 6, step: 0.1, value: dp, color: 'gold', fmt: v => U.fmt(v, 1) + ' 元', onInput: v => { dp = v; upd(); } });
          F.controls.append(sd);
          F.setCaption('涨价后的收入 = 蓝 + 金，原来的收入 = 蓝 + 朱。金色加上<span class="hl-violet">紫色角落</span>就是 $q\\,\\Delta p$；那个角落，正是乘法法则里可以忽略的 $\\Delta p\\,\\Delta q$。');
          const st = el('div', { class: 'score-line' });
          F.controls.appendChild(st);
          const ro = W.readouts(fig);
          const rp = W.readout('价格 $p$', { parent: ro });
          const rq = W.readout('销量 $q$', { parent: ro });
          const rR = W.readout('收入 $R$', { parent: ro, color: 'blue' });
          const rg = W.readout('多赚 $q\\,\\Delta p$', { parent: ro, color: 'gold' });
          const rl = W.readout('少卖 $p\\,|\\Delta q|$', { parent: ro, color: 'accent' });
          const rc = W.readout('角落 $\\Delta p\\,|\\Delta q|$', { parent: ro, color: 'violet' });
          const rd = W.readout('收入实际变化', { parent: ro });
          const re = W.readout('需求弹性', { parent: ro });
          function setP(v) { pr = v; ctx.state.p = pr; ctx.save(); upd(); }
          function upd() {
            const q = Q(pr), p2 = Math.min(50, pr + dp), d = p2 - pr, lost = q - Q(p2);
            rp.set(U.fmt(pr, 1) + ' 元'); rq.set(U.fmt(q, 1) + ' 杯'); rR.set(U.fmt(R(pr), 1) + ' 元');
            rg.set('+' + U.fmt(q * d, 1)); rl.set('−' + U.fmt(pr * lost, 1)); rc.set('−' + U.fmt(d * lost, 1));
            const dR = R(p2) - R(pr);
            rd.set((dR > 0 ? '+' : '') + U.fmt(dR, 1) + ' 元');
            re.set(U.fmt(2 * pr / q, 2));
            const m = q - 2 * pr;
            st.innerHTML = Math.abs(m) < 0.5 ? '<span class="hl-green">两条一样宽：收入达到最高！</span>'
              : m > 0 ? '<span class="hl-gold">金色条</span>更宽（$q>2p$）：涨价划算。'.replace('$q>2p$', U.tex('q>2p'))
                : '<span class="hl-accent">朱色条</span>更宽（$q<2p$）：该降价了。'.replace('$q<2p$', U.tex('q<2p'));
            p.request(); g.request();
          }
          upd();
        },
      },

      /* ================= 4 链式法则 ================= */
      {
        id: 'chain', kind: 'lesson', title: '链式法则：齿轮',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "$\\sin(x^2)$、$\\e^{-x^2}$……函数套函数，是最常见的拼法，也是神经网络一层层叠起来的方式。套起来的函数，导数怎么求？" });
          U.paras(text, [
            '第四种手法是**套**：先把 $x$ 送进一台机器得到 $u$，再把 $u$ 送进另一台机器得到 $y$。比如 $y=\\sin(x^2)$：先平方，再取正弦。',
            '这种"函数套函数"怎么求导？想象三个咬合的齿轮。',
            '$x$ 齿轮转一圈，$u$ 齿轮转 $\\frac{\\dd u}{\\dd x}$ 圈；而 $u$ 每转一圈，$y$ 又转 $\\frac{\\dd y}{\\dd u}$ 圈。那么 $x$ 转一圈，$y$ 转几圈？',
            '$$\\frac{\\dd y}{\\dd x}=\\frac{\\dd y}{\\dd u}\\cdot\\frac{\\dd u}{\\dd x}$$',
            '倍率是**相乘**的。改变两组齿轮的大小比，验证一下。（相邻齿轮转向相反，这里只看快慢。）',
          ]);
          W.callout(text, {
            kind: 'note', title: '真实的函数',
            text: '齿轮的倍率是固定的；函数的"倍率"——也就是导数——会随 $x$ 改变。所以链式法则说的是**此刻**的倍率相乘：在每一点，外层的瞬时倍率乘以里层的瞬时倍率。',
          });
          const t2 = el('div');
          text.appendChild(t2);
          L.h(t2, '检验：$y=\\sin(x^2)$');
          U.paras(t2, [
            '令 $u=x^2$。里层倍率 $\\frac{\\dd u}{\\dd x}=2x$，外层倍率 $\\frac{\\dd y}{\\dd u}=\\cos u$。链式法则给出：',
            '$$\\big(\\sin(x^2)\\big)\'=\\cos(x^2)\\cdot 2x$$',
            '在下面第二张图里拖动圆点，比较公式和曲线真实的斜率。',
          ]);
          W.keybox(t2, { title: '链式法则', tex: "\\big[f(g(x))\\big]'=f'\\big(g(x)\\big)\\cdot g'(x)", note: '口诀：外层求导、里层原样代入，再乘上里层的导数。' });

          // 齿轮
          let a = 2, b = 2, th = 0, playing = true;
          const NU = 12;
          const geo = () => {
            const nX = NU * a, nY = NU / b;
            const rX = nX / NU, rU = 1, rY = nY / NU;
            const cX = 0, cU = rX + rU, cY = cU + rU + rY;
            return { nX, nY, rX, rU, rY, cX, cU, cY };
          };
          const F = W.figure(fig, { title: '三个齿轮' });
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 9.4, ymin: -3.3, ymax: 3.3, equal: true, grid: false, axes: false, height: 250,
            draw(p) {
              const k = C(), g = geo();
              const tX = th, tU = Math.PI - (g.nX / NU) * tX, tY = Math.PI - (NU / g.nY) * tU;
              drawGear(p, g.cX, 0, g.rX, g.nX, tX, k.blue);
              drawGear(p, g.cU, 0, g.rU, NU, tU, k.gold);
              drawGear(p, g.cY, 0, g.rY, g.nY, tY, k.green);
              const yl = -Math.max(g.rX, g.rU, g.rY) - 0.45;
              p.label('x', g.cX, yl, { align: 'center', math: true, size: 17, color: k.blue });
              p.label('u', g.cU, yl, { align: 'center', math: true, size: 17, color: k.gold });
              p.label('y', g.cY, yl, { align: 'center', math: true, size: 17, color: k.green });
              const turns = th / (2 * Math.PI);
              p.labelPx('x 转了 ' + turns.toFixed(2) + ' 圈', 12, 16, { size: 12.5, color: k.blue });
              p.labelPx('u 转了 ' + (turns * a).toFixed(2) + ' 圈', 12, 36, { size: 12.5, color: k.gold });
              p.labelPx('y 转了 ' + (turns * a * b).toFixed(2) + ' 圈', 12, 56, { size: 12.5, color: k.green });
            },
          });
          function fitView() {
            const g = geo(), R = Math.max(g.rX, g.rU, g.rY);
            p.setView(-g.rX - 0.5, g.cY + g.rY + 0.5, -R - 0.9, R + 0.5);
          }
          const ratios = [{ label: '$\\tfrac12$', value: 0.5 }, { label: '$1$', value: 1 }, { label: '$2$', value: 2 }, { label: '$3$', value: 3 }];
          const sa = W.seg(ratios, { value: a, onChange: v => { a = v; th = 0; fitView(); update(); } });
          const sb = W.seg(ratios, { value: b, onChange: v => { b = v; th = 0; fitView(); update(); } });
          const pb = W.playBtn(on => { playing = on; }, { small: true, playing: true });
          F.controls.append(
            el('span', { class: 'gear-legend' }, el('span', { html: U.md('$\\frac{\\dd u}{\\dd x}$') }), sa),
            el('span', { class: 'gear-legend' }, el('span', { html: U.md('$\\frac{\\dd y}{\\dd u}$') }), sb),
            pb);
          const ro = W.readouts(fig);
          const ra = W.readout('$\\dfrac{\\dd u}{\\dd x}$', { parent: ro, color: 'gold' });
          const rb = W.readout('$\\dfrac{\\dd y}{\\dd u}$', { parent: ro, color: 'green' });
          const rc = W.readout('$\\dfrac{\\dd y}{\\dd x}$（x 转一圈，y 转几圈）', { parent: ro, big: true });
          function update() {
            ra.set(U.fmt(a)); rb.set(U.fmt(b)); rc.set(U.fmt(a * b));
            p.request();
          }
          p.animate(dt => {
            if (!playing) return;
            th += dt * 0.55 / Math.max(1, a * b / 2);
          });
          fitView(); update();

          // sin(x^2)
          let x = ctx.state.x != null ? ctx.state.x : 1.1;
          const f = t => Math.sin(t * t);
          const F2 = W.figure(fig, { title: '$y=\\sin(x^2)$' });
          const q = new Plot(F2.body, {
            xmin: -3.2, xmax: 3.2, ymin: -1.5, ymax: 1.5, height: 220,
            draw(q) {
              const k = C();
              q.fn(f, { color: k.blue, res: 1 });
              q.line(x, f(x), Math.cos(x * x) * 2 * x, { span: 0.55, color: k.accent, width: 2.2 });
            },
          });
          q.handle({ get: () => [x, f(x)], set: nx => { x = U.clamp(nx, -3.1, 3.1); ctx.state.x = x; upd2(); }, onEnd: () => ctx.award('r-chain') });
          const ro2 = W.readouts(fig);
          const q1 = W.readout('$u=x^2$', { parent: ro2 });
          const q2 = W.readout('里层 $2x$', { parent: ro2, color: 'gold' });
          const q3 = W.readout('外层 $\\cos u$', { parent: ro2, color: 'green' });
          const q4 = W.readout('相乘', { parent: ro2, color: 'accent' });
          const q5 = W.readout('真实斜率', { parent: ro2 });
          function upd2() {
            const uu = x * x;
            q1.set(U.fmt(uu, 3)); q2.set(U.fmt(2 * x, 3)); q3.set(U.fmt(Math.cos(uu), 3));
            q4.set(U.fmt(Math.cos(uu) * 2 * x, 4)); q5.set(U.fmt(U.deriv(f, x), 4));
            q.request();
          }
          upd2();
        },
      },

      /* ================= 证明：链式法则为什么是相乘 ================= */
      {
        id: 'chainproof', kind: 'proof', title: '链式法则为什么是"相乘"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '齿轮的比喻很直观，可函数不是齿轮：它的"倍率"处处在变。这一幕，我们把链式法则真正证明出来。需要的只有第四章的一个想法——**放大**。',
            '在任何一点附近放大，光滑的函数都像一条直线：$x$ 附近的一小段，被内层函数 $u=g(x)$ 送到 $u$ 附近，长度大约**乘以 $g\'(x)$**；再被外层函数 $y=f(u)$ 送到 $y$ 附近，长度又大约**乘以 $f\'(u)$**。',
            '右图的三条数轴就是 $x$、$u$、$y$。一小段从上往下依次被拉伸（倍率是负数时，还会**掉个头**）。两次伸缩接连发生，总的倍率当然是两个倍率**相乘**。',
            '把这个想法写成严格的推理：',
          ]);
          W.steps(text, [
            '$x$ 变化 $\\Delta x$，于是 $u$ 变化 $\\Delta u=g(x+\\Delta x)-g(x)$，$y$ 变化 $\\Delta y=f(u+\\Delta u)-f(u)$。',
            '只要 $\\Delta u\\neq0$，就可以把比值拆成两段：$$\\frac{\\Delta y}{\\Delta x}=\\frac{\\Delta y}{\\Delta u}\\cdot\\frac{\\Delta u}{\\Delta x}$$ 这是恒等式（分子分母同乘了 $\\Delta u$），不是近似。',
            '让 $\\Delta x\\to0$：第二个因子 $\\frac{\\Delta u}{\\Delta x}\\to g\'(x)$。同时 $\\Delta u$ 也跟着趋于 $0$，所以第一个因子 $\\frac{\\Delta y}{\\Delta u}\\to f\'(u)$。',
            '两个极限相乘：$$\\frac{\\dd y}{\\dd x}=f\'(u)\\cdot g\'(x)=f\'\\big(g(x)\\big)\\cdot g\'(x)$$',
          ]);
          U.paras(text, ['在右图把 $\\Delta x$ 一点点缩小：三个比值都会稳定下来，而且第三个永远是前两个的乘积。虚线小刻度是"按导数预测"的位置，$\\Delta x$ 越小，箭头尖端和它贴得越紧。']);
          W.callout(text, {
            kind: 'note', title: '一个小漏洞',
            text: '如果在 $x$ 附近 $\\Delta u$ 恰好等于 $0$（比如内层函数有一段是平的），第二步就不能除以 $\\Delta u$。严格的证明会换个写法：$\\Delta y=\\big(f\'(u)+\\varepsilon\\big)\\Delta u$，其中 $\\varepsilon$ 随 $\\Delta u\\to0$ 而趋于 $0$（$\\Delta u=0$ 时规定 $\\varepsilon=0$）。两边除以 $\\Delta x$ 再取极限，结论不变——用的仍是"放大后，外层近似于乘以 $f\'(u)$"这个想法。',
          });
          W.qed(text);

          const FNS = {
            a: { g: t => t * t, gp: t => 2 * t, f: Math.sin, fp: Math.cos, gT: 'u = x²', fT: 'y = sin u', r: [0.2, 2.4], x0: 1.6, gp0: '2x', fp0: '\\cos u' },
            b: { g: Math.sin, gp: Math.cos, f: Math.exp, fp: Math.exp, gT: 'u = sin x', fT: 'y = exp(u)', r: [-2.5, 2.5], x0: 2.2, gp0: '\\cos x', fp0: '\\e^{u}' },
          };
          let key = 'a', x0 = FNS.a.x0, dx = 0.4;
          const FN = () => FNS[key];
          const LV3 = [2.12, 1.08, 0.04];
          const vals = () => {
            const o = FN(), u0 = o.g(x0), u1 = o.g(x0 + dx), y0 = o.f(u0), y1 = o.f(u1);
            return { u0, y0, du: u1 - u0, dy: y1 - y0, gp: o.gp(x0), fp: o.fp(u0) };
          };
          const F = W.figure(fig, { title: '三条数轴：一小段被拉伸两次' });
          const p = new Plot(F.body, {
            xmin: -1.1, xmax: 1.1, ymin: -0.5, ymax: 2.62, grid: false, axes: false, height: 320,
            draw(p) {
              const c = C(), v = vals(), o = FN();
              const S = Math.max(Math.abs(dx), Math.abs(v.du), Math.abs(v.dy), 1e-12) / 0.86;
              const ex = dx / S, eu = v.du / S, ey = v.dy / S;
              p.poly([[0, LV3[0]], [ex, LV3[0]], [eu, LV3[1]], [0, LV3[1]]], { fill: Theme.a('gold', .14) });
              p.poly([[0, LV3[1]], [eu, LV3[1]], [ey, LV3[2]], [0, LV3[2]]], { fill: Theme.a('green', .14) });
              const tickStep = U.niceStep(S * 0.5);
              [[LV3[0], x0, ex, c.blue, 'Δx', dx], [LV3[1], v.u0, eu, c.gold, 'Δu', v.du], [LV3[2], v.y0, ey, c.green, 'Δy', v.dy]].forEach(([yy, ctr, e, col, nm, d]) => {
                p.seg(-1.06, yy, 1.06, yy, { color: c.axis, width: 1.2 });
                for (let k = Math.ceil((ctr - 1.06 * S) / tickStep); k * tickStep <= ctr + 1.06 * S; k++) {
                  const X = (k * tickStep - ctr) / S;
                  p.seg(X, yy - 0.035, X, yy + 0.035, { color: c.axis, width: 1 });
                }
                if (Math.abs(p.sx(e)) > 6) p.arrow(0, yy, e, yy, { color: col, width: 4, head: 10, cap: 'butt' });
                p.dot(0, yy, { color: c.ink2, r: 3.6, ring: 1.5 });
                p.label(nm + ' = ' + U.sig(d, 3), e / 2, yy, { dy: -15, align: 'center', size: 12, color: col, bg: true });
                p.label(U.sig(ctr, 4), 0, yy, { dy: 15, align: 'center', size: 11, color: c.muted, num: true });
              });
              const pu = v.gp * dx / S, py = v.fp * v.du / S;
              p.seg(pu, LV3[1] - 0.11, pu, LV3[1] + 0.11, { color: c.ink2, width: 1.3, dash: [2, 2] });
              p.seg(py, LV3[2] - 0.11, py, LV3[2] + 0.11, { color: c.ink2, width: 1.3, dash: [2, 2] });
              p.labelPx('x', 10, p.Y(LV3[0]) - 14, { size: 14, color: c.blue, math: true });
              p.labelPx(o.gT, 10, p.Y(LV3[1]) - 14, { size: 13.5, color: c.gold, math: true });
              p.labelPx(o.fT, 10, p.Y(LV3[2]) - 14, { size: 13.5, color: c.green, math: true });
              p.labelPx('每条数轴的视野宽度 ≈ ' + U.sig(2.2 * S, 2), p.W - 10, 14, { align: 'right', size: 12, color: c.muted });
            },
          });
          const sf = W.seg([{ label: '$\\sin(x^2)$', value: 'a' }, { label: '$\\e^{\\sin x}$', value: 'b' }], {
            value: key, onChange: v => { key = v; x0 = FN().x0; mkX(); upd(); },
          });
          let sx = null;
          function mkX() {
            const o = FN();
            const ns = W.slider({ label: '位置 $x$', min: o.r[0], max: o.r[1], step: 0.01, value: x0, color: 'blue', onInput: v => { x0 = v; upd(); } });
            if (sx) sx.replaceWith(ns); else F.controls.appendChild(ns);
            sx = ns;
          }
          const sd = W.slider({ label: '$\\Delta x$', min: 0.001, max: 1, log: true, value: dx, fmt: v => U.sig(v, 2), onInput: v => { dx = v; upd(); } });
          let tw = null;
          const shrink = W.btn('让 $\\Delta x\\to0$', () => {
            if (tw) tw.stop();
            const from = dx, to = dx > 0.0015 ? 0.001 : 0.4;
            tw = U.tween(2200, e => { dx = from * Math.pow(to / from, e); sd.value = dx; upd(); }, null, t => t);
          }, { small: true, icon: 'right' });
          F.controls.append(sf, shrink, sd);
          mkX();
          F.setCaption('从上往下：$x$ 轴上的一小段 $\\Delta x$，被送到 $u$ 轴、再送到 $y$ 轴。三条数轴用**同一个比例尺**，所以箭头的长短可以直接比较；虚线刻度是按导数预测的落点。');
          const tbl = W.table(fig, ['', '现在的比值', '$\\Delta x\\to0$ 的极限']);
          const prodR = W.readout('前两行相乘', { parent: W.readouts(fig), color: 'accent' });
          function upd() {
            const v = vals(), o = FN();
            const ok = Math.abs(v.du) > 1e-14;
            const r1 = v.du / dx, r2 = ok ? v.dy / v.du : NaN, r3 = v.dy / dx;
            tbl.rows([
              ['内层 ' + U.tex('\\Delta u/\\Delta x'), U.fmt(r1, 5), U.tex("g'(x)=" + o.gp0) + '　' + U.fmt(v.gp, 5)],
              ['外层 ' + U.tex('\\Delta y/\\Delta u'), ok ? U.fmt(r2, 5) : '—', U.tex("f'(u)=" + o.fp0) + '　' + U.fmt(v.fp, 5)],
              ['复合 ' + U.tex('\\Delta y/\\Delta x'), U.fmt(r3, 5), U.tex("f'(u)\\,g'(x)") + '　' + U.fmt(v.fp * v.gp, 5)],
            ], 2);
            prodR.set(ok ? U.fmt(r1 * r2, 5) + '　=　第三行' : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 应用：反向传播 ================= */
      {
        id: 'backprop', kind: 'world', tag: '人工智能', title: '反向传播：神经网络怎样学习',
        render(body, ctx) {
          ensureX();
          const { text, fig } = L.split(body);
          U.paras(text, [
            '今天的人工智能，核心是一种叫**神经网络**的函数。它有许多可以调节的参数——如今的大模型有上千亿个。"学习"，就是一点点调这些参数，让网络的输出越来越接近正确答案。',
            '每个参数该往哪边拧、拧多少？要看误差对这个参数的**导数**。算这些导数的方法叫**反向传播**——它其实就是链式法则。',
            '来看一个最小的"网络"，只有一个神经元：',
            '$$x\\to z=wx+b\\to a=\\sigma(z)\\to L=(a-y)^2$$',
            '$x$ 是输入，$w$、$b$ 是要学习的参数。$\\sigma(z)=\\dfrac{1}{1+\\e^{-z}}$ 把任何数压进 $0$ 到 $1$ 之间，叫 **S 型函数**。$y$ 是正确答案，$L$ 是误差（也叫**损失**），越小越好。',
            '先点"**前向传播**"：数值从左往右一路算过去，最后得到损失 $L$。',
            '再点"**反向传播**"：从 $L$ 出发往回走，每条边上标出它的**局部导数**（"乘以几"）。链式法则说：沿路相乘，就得到 $L$ 对参数的导数：',
            '$$\\frac{\\partial L}{\\partial w}=\\underbrace{2(a-y)}_{\\partial L/\\partial a}\\cdot\\underbrace{\\sigma\'(z)}_{\\partial a/\\partial z}\\cdot\\underbrace{x}_{\\partial z/\\partial w}$$',
            '（$L$ 同时依赖 $w$ 和 $b$，所以写作 $\\frac{\\partial L}{\\partial w}$，读作"$L$ 对 $w$ 的偏导数"：只让 $w$ 变、$b$ 不动时 $L$ 的导数。）',
            '中间那条边 $z\\to a$ 上的 $\\sigma\'(z)$ 怎么算？用本章的法则：',
          ]);
          W.steps(text, [
            '$\\sigma(z)=(1+\\e^{-z})^{-1}$。链式法则：外层 $u^{-1}$ 的导数是 $-u^{-2}$；里层 $1+\\e^{-z}$ 的导数是 $-\\e^{-z}$（又是一次链式法则）。所以 $$\\sigma\'(z)=\\frac{\\e^{-z}}{(1+\\e^{-z})^2}$$',
            '拆成两个分数相乘：$$\\sigma\'(z)=\\frac{1}{1+\\e^{-z}}\\cdot\\frac{\\e^{-z}}{1+\\e^{-z}}$$',
            '第一个分数就是 $\\sigma(z)$；第二个等于 $1-\\frac{1}{1+\\e^{-z}}=1-\\sigma(z)$。于是 $$\\sigma\'(z)=\\sigma(z)\\big(1-\\sigma(z)\\big)=a(1-a)$$ 前向传播时已经算出了 $a$，反向传播直接拿来用，一点也不浪费。',
          ]);
          U.paras(text, [
            '最后点"**训练一步**"：把每个参数往导数的**反方向**挪一点（导数是负的，就把参数调大）：',
            '$$w\\leftarrow w-\\eta\\,\\frac{\\partial L}{\\partial w},\\qquad b\\leftarrow b-\\eta\\,\\frac{\\partial L}{\\partial b}$$',
            '$\\eta$ 叫**学习率**。多训练几步，看右图下方的训练记录：损失一路下降。这就是**梯度下降**，第七章还会再见到它。',
            '右图左下的小图里，朱色切线的斜率就是 $\\frac{\\partial L}{\\partial w}$：它告诉我们往哪边走是下坡。读数里还用差商 $\\frac{L(w+h)-L(w-h)}{2h}$ 独立估算了导数。它和反向传播的结果一致，说明链式法则没有算错。',
          ]);
          W.callout(text, {
            kind: 'world', title: '真实的网络',
            text: '真实的神经网络把成千上万个这样的神经元连成很多层，计算图大得惊人。可无论多大，反向传播做的事都一样：**从输出往回走，把每条路上的局部导数相乘，再把各条路的结果加起来**。1986 年，鲁梅尔哈特、辛顿和威廉斯的一篇论文让这个方法广为人知；如今训练每一个大模型，每一步都在执行它。',
          });

          const XIN = 1.5, W0 = -0.6, B0 = 0.4;
          let w = W0, b = B0, Y = 0.8, eta = 1, fwd = 0, bwd = 0, pulse = null, busy = false, auto = false;
          const sig = z => 1 / (1 + Math.exp(-z));
          const lossAt = (w1, b1) => { const a = sig(w1 * XIN + b1); return (a - Y) * (a - Y); };
          const G = () => {
            const z = w * XIN + b, a = sig(z), L = (a - Y) * (a - Y);
            const dLda = 2 * (a - Y), dadz = a * (1 - a), dLdz = dLda * dadz;
            return { z, a, L, dLda, dadz, dLdz, dLdw: dLdz * XIN, dLdb: dLdz };
          };
          let hist = [lossAt(w, b)];
          const NODES = { x: [0.85, 4.75], w: [0.85, 3.0], b: [0.85, 1.25], z: [3.75, 3.0], a: [6.2, 3.0], y: [6.2, 0.9], L: [8.95, 3.0] };
          const EDGES = [['x', 'z'], ['w', 'z'], ['b', 'z'], ['z', 'a'], ['a', 'L'], ['y', 'L']];
          const FSTAGE = [[['x', 'z'], ['w', 'z'], ['b', 'z']], [['z', 'a']], [['a', 'L'], ['y', 'L']]];
          const BSTAGE = [[['a', 'L']], [['z', 'a']], [['w', 'z'], ['b', 'z']]];
          const mulTxt = v => '×' + (v < 0 ? '(' + U.sig(v, 3) + ')' : U.sig(v, 3));

          const F = W.figure(fig, { title: '计算图' });
          const gp = new Plot(F.body, {
            xmin: -0.3, xmax: 10.1, ymin: 0, ymax: 5.75, grid: false, axes: false, height: 250,
            draw(p) { drawGraph(p); },
          });
          function drawGraph(p) {
            const c = C(), g = G(), bw = U.clamp(p.W * 0.13, 58, 92), bh = 44;
            const P = k => [p.X(NODES[k][0]), p.Y(NODES[k][1])];
            const ends = (s, d) => { const A = P(s), B = P(d); return [[A[0] + bw / 2, A[1]], [B[0] - bw / 2, B[1]]]; };
            const back = s => (s === 'a' && bwd >= 1) || (s === 'z' && bwd >= 2) || ((s === 'w' || s === 'b') && bwd >= 3);
            EDGES.forEach(([s, d]) => {
              const [A, B] = ends(s, d), on = back(s);
              const col = on ? c.accent : Theme.a('ink2', s === 'x' || s === 'y' ? .35 : .6);
              p.px(cx => {
                cx.beginPath(); cx.moveTo(A[0], A[1]); cx.lineTo(B[0], B[1]);
                cx.strokeStyle = col; cx.lineWidth = on ? 2 : 1.4; cx.stroke();
              });
              p._head(B[0], B[1], Math.atan2(B[1] - A[1], B[0] - A[0]), col, 8);
            });
            if (pulse) {
              (pulse.dir === 'f' ? FSTAGE : BSTAGE)[pulse.stage].forEach(([s, d]) => {
                const [A, B] = ends(s, d), t = pulse.dir === 'f' ? pulse.t : 1 - pulse.t;
                p.px(cx => { cx.beginPath(); cx.arc(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 5, 0, Math.PI * 2); cx.fillStyle = pulse.dir === 'f' ? c.blue : c.accent; cx.fill(); });
              });
            }
            const elab = (s, d, txt) => {
              const [A, B] = ends(s, d);
              p.labelPx(txt, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 13, { align: 'center', size: 11.5, color: c.accent, bg: true });
            };
            if (bwd >= 1) elab('a', 'L', mulTxt(g.dLda));
            if (bwd >= 2) elab('z', 'a', mulTxt(g.dadz));
            if (bwd >= 3) { elab('w', 'z', mulTxt(XIN)); elab('b', 'z', '×1'); }
            const node = (k, title, val, shown, col, grad) => {
              const [x, y] = P(k);
              p.px(cx => {
                p._rr(x - bw / 2, y - bh / 2, bw, bh, 9);
                cx.fillStyle = c.panel; cx.fill();
                cx.fillStyle = Theme.a(col, .09); cx.fill();
                cx.strokeStyle = Theme.a(col, .85); cx.lineWidth = 1.4; cx.stroke();
              });
              p.labelPx(title, x, y - 10, { align: 'center', size: bw < 72 ? 10.5 : 11.5, color: c.muted });
              p.labelPx(shown ? U.sig(val, 3) : '?', x, y + 9, { align: 'center', size: 14.5, color: shown ? (Theme.c[col] || c.ink) : c.muted, num: true, weight: '600' });
              if (grad != null) {
                const left = x - bw / 2 < 70;
                p.labelPx('∂L/∂' + k + ' = ' + U.sig(grad, 3), left ? x - bw / 2 + 2 : x, y + bh / 2 + 12, { align: left ? 'left' : 'center', size: 11.5, color: c.accent, bg: true });
              }
            };
            node('x', 'x 输入', XIN, true, 'ink2');
            node('w', 'w 参数', w, true, 'blue', bwd >= 3 ? g.dLdw : null);
            node('b', 'b 参数', b, true, 'blue', bwd >= 3 ? g.dLdb : null);
            node('z', 'z = wx+b', g.z, fwd >= 1, 'ink2', bwd >= 2 ? g.dLdz : null);
            node('a', 'a = σ(z)', g.a, fwd >= 2, 'ink2', bwd >= 1 ? g.dLda : null);
            node('y', 'y 答案', Y, true, 'gold');
            node('L', 'L = (a−y)²', g.L, fwd >= 3, 'accent', (bwd >= 1 || (pulse && pulse.dir === 'b')) ? 1 : null);
          }
          let anim = null;
          function runStages(dir, done, fast) {
            if (anim) anim.stop();
            const dur = fast ? 0.2 : 0.62;
            if (dir === 'f') { fwd = 0; bwd = 0; } else bwd = 0;
            pulse = { dir, stage: 0, t: 0 };
            upd();
            anim = U.loop(dt => {
              pulse.t += dt / dur;
              if (pulse.t >= 1) {
                if (dir === 'f') fwd = pulse.stage + 1; else bwd = pulse.stage + 1;
                pulse.stage++; pulse.t = 0;
                if (pulse.stage >= 3) { pulse = null; anim = null; upd(); if (done) done(); return false; }
                upd();
              }
              gp.request();
            });
          }
          function applyStep() {
            const g = G();
            w = U.clamp(w - eta * g.dLdw, -8, 8); b = U.clamp(b - eta * g.dLdb, -8, 8);
            if (hist.length < 400) hist.push(lossAt(w, b));
            upd();
          }
          function train() {
            if (busy || pulse) return;
            if (fwd < 3) { busy = true; runStages('f', () => runStages('b', () => { busy = false; applyStep(); }, true), true); }
            else if (bwd < 3) { busy = true; runStages('b', () => { busy = false; applyStep(); }, true); }
            else applyStep();
          }
          function reset() {
            if (anim) anim.stop();
            anim = null; pulse = null; busy = false;
            w = W0; b = B0; fwd = 0; bwd = 0; hist = [lossAt(w, b)];
            if (auto) { auto = false; pbA.playing = false; }
            upd();
          }
          const bF = W.btn('前向传播', () => { if (!busy && !pulse) runStages('f'); }, { small: true, icon: 'right' });
          const bB = W.btn('反向传播', () => {
            if (busy || pulse) return;
            if (fwd < 3) { busy = true; runStages('f', () => { busy = false; runStages('b'); }); } else runStages('b');
          }, { small: true, icon: 'left' });
          const bT = W.btn('训练一步', () => train(), { small: true, kind: 'primary', icon: 'step' });
          const pbA = W.playBtn(on => { auto = on; }, { small: true, label: '连续训练' });
          const bR = W.btn('重来', () => reset(), { small: true, kind: 'quiet', icon: 'refresh' });
          F.extra.appendChild(bR);
          F.controls.append(el('div', { class: 'btn-row' }, bF, bB, bT, pbA));
          const sEta = W.slider({ label: '学习率 $\\eta$', min: 0.1, max: 4, step: 0.1, value: eta, onInput: v => { eta = v; } });
          const sY = W.slider({ label: '答案 $y$', min: 0.05, max: 0.95, step: 0.05, value: Y, color: 'gold', onInput: v => { Y = v; hist = [lossAt(w, b)]; upd(); } });
          sEta.style.flexBasis = sY.style.flexBasis = '170px';
          F.controls.append(sEta, sY);
          let acc = 0;
          U.loop(dt => {
            if (!auto) return;
            acc += dt;
            if (acc < 0.12 || busy || pulse) return;
            acc = 0;
            fwd = 3; bwd = 3;
            applyStep();
            if (hist.length >= 400 || G().L < 1e-8) { auto = false; pbA.playing = false; }
          });

          const duo = el('div', { class: 'bp-duo' });
          const c1 = el('div'), c2 = el('div');
          duo.append(c1, c2);
          F.body.appendChild(duo);
          const lp = new Plot(c1, {
            xmin: -3, xmax: 3, ymin: -0.06, ymax: 0.7, height: 150, xlabel: 'w', ylabel: '', xstep: 1,
            draw(q) {
              const c = C(), g = G();
              q.fn(t => lossAt(t, b), { color: c.blue, width: 2.2 });
              q.line(w, g.L, g.dLdw, { color: c.accent, width: 1.8, px: 55 });
              q.dot(w, g.L, { color: c.blue, r: 4.5 });
              q.labelPx('L 随 w 变（b 不动）', 8, 12, { size: 11.5, color: c.muted, bg: true });
              q.labelPx('切线斜率 = ∂L/∂w', 8, 30, { size: 11.5, color: c.accent, bg: true });
            },
          });
          lp.handle({ get: () => [w, lossAt(w, b)], set: x => { w = U.clamp(x, -2.9, 2.9); hist = [lossAt(w, b)]; upd(); }, color: 'blue' });
          const hp = new Plot(c2, {
            xmin: -0.5, xmax: 10, ymin: -0.02, ymax: 0.25, height: 150, xlabel: '', ylabel: '',
            draw(q) {
              const c = C();
              q.path(hist.map((v, i) => [i, v]), { color: c.accent, width: 2 });
              if (hist.length < 60) hist.forEach((v, i) => q.dot(i, v, { color: c.accent, r: 2.6, ring: 1 }));
              q.labelPx('训练记录：第 ' + (hist.length - 1) + ' 步，L = ' + U.sig(hist[hist.length - 1], 3), q.W - 8, 12, { align: 'right', size: 11.5, color: c.accent, bg: true });
            },
          });
          const ro = W.readouts(fig);
          const rL = W.readout('损失 $L$', { parent: ro, color: 'accent' });
          const rw1 = W.readout('$\\partial L/\\partial w$ 反向传播', { parent: ro, color: 'accent' });
          const rw2 = W.readout('差商检验', { parent: ro });
          const rb1 = W.readout('$\\partial L/\\partial b$ 反向传播', { parent: ro, color: 'accent' });
          const rb2 = W.readout('差商检验', { parent: ro });
          function upd() {
            const g = G(), h = 1e-5;
            rL.set(fwd >= 3 ? U.sig(g.L, 5) : '?');
            rw1.set(bwd >= 3 ? U.sig(g.dLdw, 6) : '—');
            rb1.set(bwd >= 3 ? U.sig(g.dLdb, 6) : '—');
            rw2.set(U.sig((lossAt(w + h, b) - lossAt(w - h, b)) / (2 * h), 6));
            rb2.set(U.sig((lossAt(w, b + h) - lossAt(w, b - h)) / (2 * h), 6));
            const lt = Math.max(lossAt(-3, b), lossAt(3, b), g.L, 0.02) * 1.15;
            lp.setView(-3, 3, -lt * 0.08, lt);
            const ht = Math.max(...hist, 0.01) * 1.18;
            hp.setView(-0.5, Math.max(10, hist.length + 1), -ht * 0.08, ht);
            gp.request(); lp.request(); hp.request();
          }
          upd();
        },
      },

      /* ================= 趣题：梯子与影子 ================= */
      {
        id: 'ladder', kind: 'puzzle', title: '梯子与影子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const LEN = 5, VB = 0.5, CL = 3e8, X0 = 1.4, XMAX = Math.sqrt(LEN * LEN - 0.15 * 0.15);
          const HP = 1.7, VP = 1.2;
          let yc = 0;
          for (let i = 0; i < 4; i++) yc = VB * Math.sqrt(LEN * LEN - yc * yc) / CL;   // 顶端速度达到光速时的高度

          L.h(text, '一、滑落的梯子');
          U.paras(text, ['一架 $5$ 米长的梯子斜靠在墙上。有人拉着梯子的底端，以 $0.5$ 米/秒的速度**匀速**向外走，梯子顶端贴着墙往下滑。']);
          W.quiz(text, {
            q: '梯子顶端往下滑的速度会怎样？',
            options: ['和底端一样，匀速 $0.5$ 米/秒', '越来越快', '越来越慢'], answer: 1,
            explain: '没错。按右图的播放键，盯住顶端的速度读数。',
            wrongExplain: '其实是越来越快。按右图的播放键，盯住顶端的速度读数。',
            onResult: () => { show('ladder'); setLadderPlay(true); },
          });
          U.paras(text, [
            '设底端离墙 $x$、顶端离地 $y$。梯子长度不变：$x^2+y^2=25$。$x$、$y$ 都随时间 $t$ 变化，两边对 $t$ 求导（链式法则：$\\frac{\\dd}{\\dd t}x^2=2x\\cdot\\frac{\\dd x}{\\dd t}$）：',
            '$$2x\\,\\frac{\\dd x}{\\dd t}+2y\\,\\frac{\\dd y}{\\dd t}=0\\quad\\Longrightarrow\\quad \\frac{\\dd y}{\\dd t}=-\\frac{x}{y}\\cdot\\frac{\\dd x}{\\dd t}$$',
            '底端越接近 $5$ 米，$y$ 就越接近 $0$，$\\frac{x}{y}$ 越来越大：顶端越滑越快，而且没有上限。',
          ]);
          W.reveal(text, {
            label: '那么，它会快过光速吗？',
            build(bx) {
              U.paras(bx, [
                '按公式，当顶端离地只剩约 $' + U.sig(yc * 1e9, 2) + '$ 纳米——几十个原子那么高——时，下滑速度就超过了光速 $3\\times10^8$ 米/秒。',
                '当然不会真的发生。越到最后，顶端越要**加速**往下冲，而能把它往下拉的只有重力；早在那之前，梯子顶端就会离开墙面，整架梯子倒下去。"顶端始终贴着墙"的假设失效了，公式也就跟着失效。',
                '这是一个重要的教训：**数学模型有它的适用范围**。公式算出"无穷大"，往往是在提醒你：模型在这里坏掉了。',
              ]);
            },
          });
          L.h(text, '二、路灯下的影子');
          U.paras(text, ['一盏 $6$ 米高的路灯下，一个身高 $1.7$ 米的人以 $1.2$ 米/秒的速度走开。他的**影子尖端**移动得有多快？']);
          W.quiz(text, {
            q: '影子尖端的速度会怎样？', options: ['越走越快', '始终不变', '越走越慢'], answer: 1,
            explain: '对，始终不变——而且比人走得还快。右图换成了路灯，看读数。',
            wrongExplain: '其实始终不变——而且比人走得还快。右图换成了路灯，看读数。',
            onResult: () => { show('lamp'); setLampPlay(true); },
          });
          W.reveal(text, {
            label: '为什么是恒定的？',
            build(bx) {
              U.paras(bx, [
                '设人离灯柱 $p$，影子尖端离灯柱 $s$，灯高 $H$，人高 $h$。灯、人的头顶、影子尖端在一条直线上，两个直角三角形相似：',
                '$$\\frac{s}{H}=\\frac{s-p}{h}\\quad\\Longrightarrow\\quad s=\\frac{H}{H-h}\\,p$$',
                '$s$ 只是 $p$ 的**常数倍**！两边对时间求导：',
                '$$\\frac{\\dd s}{\\dd t}=\\frac{H}{H-h}\\cdot\\frac{\\dd p}{\\dd t}=\\frac{6}{6-1.7}\\times1.2\\approx' + U.fmt(6 / (6 - HP) * VP, 2) + '\\ \\text{米/秒}$$',
                '不管人走到哪里，影子尖端都以同样的速度前进；影子本身则以 $\\frac{h}{H-h}\\cdot\\frac{\\dd p}{\\dd t}$ 的速度不断变长。在右图改一改路灯的高度：灯越矮，影子跑得越快。',
              ]);
            },
          });

          const sw = W.seg([{ label: '滑落的梯子', value: 'ladder' }, { label: '路灯下的影子', value: 'lamp' }], { value: 'ladder', onChange: v => show(v) });
          sw.style.alignSelf = 'flex-start';
          fig.appendChild(sw);

          /* ---- 梯子 ---- */
          let lx = X0, lPlay = false;
          const ly = x => Math.sqrt(Math.max(0, LEN * LEN - x * x));
          const topV = x => VB * x / ly(x);
          const FA = W.figure(fig, { title: '5 米长的梯子，底端匀速外滑' });
          const pa = new Plot(FA.body, {
            xmin: -1.0, xmax: 6.4, ymin: -1.15, ymax: 5.45, equal: true, grid: false, axes: false, height: 260,
            draw(p) {
              const c = C(), y = ly(lx), v = topV(lx);
              p.rect(-0.26, -0.2, 0.26, 5.5, { fill: Theme.a('ink2', .08) });
              p.rect(-0.26, -0.2, 6.6, 0.2, { fill: Theme.a('ink2', .08) });
              p.seg(0, 0, 0, 5.4, { color: c.ink2, width: 1.8 });
              p.seg(0, 0, 6.3, 0, { color: c.ink2, width: 1.8 });
              const nx = y / LEN * 0.1, ny = lx / LEN * 0.1;
              p.seg(lx + nx, ny, nx, y + ny, { color: c.gold, width: 3 });
              p.seg(lx - nx, -ny, -nx, y - ny, { color: c.gold, width: 3 });
              for (let k = 1; k < 10; k++) { const t = k / 10, X = lx * (1 - t), Yk = y * t; p.seg(X + nx, Yk + ny, X - nx, Yk - ny, { color: c.gold, width: 2 }); }
              p.measure(0, -0.5, lx, -0.5, 'x = ' + U.fmt(lx, 2), { color: c.ink2, label: { math: false, size: 12 } });
              if (y > 0.5) p.measure(-0.55, 0, -0.55, y, 'y', { color: c.ink2, side: -1 });
              p.arrow(lx + 0.15, 0.32, lx + 0.15 + 1.6 * VB, 0.32, { color: c.blue, width: 2.4, head: 8 });
              p.label('0.5 m/s', lx + 0.15 + 1.6 * VB, 0.32, { dx: 6, size: 12, color: c.blue });
              const len = Math.min(2.6, 1.6 * v);
              p.arrow(0.24, y, 0.24, y - len, { color: c.accent, width: 2.6, head: 9 });
              if (1.6 * v > 2.6) p.seg(0.24, y - len - 0.08, 0.24, y - len - 0.5, { color: c.accent, width: 2, dash: [3, 4] });
              p.label(U.fmt(v, v < 10 ? 3 : 1) + ' m/s', 0.24, y - len / 2, { dx: 10, size: 12.5, color: c.accent, bg: true });
            },
          });
          pa.handle({ get: () => [lx, 0], set: x => { lx = U.clamp(x, 0.3, XMAX); setLadderPlay(false); updA(); }, color: 'gold' });
          const pv = new Plot(FA.body, {
            xmin: -0.25, xmax: 5.3, ymin: -0.7, ymax: 6.6, height: 120, xstep: 1, ystep: 2, xlabel: 'x', ylabel: '',
            draw(q) {
              const c = C(), v = topV(lx);
              q.fn(topV, { from: 0, to: 4.9995, color: c.accent, width: 2.2 });
              q.vline(5, { color: c.axis });
              if (v < 6.5) q.dot(lx, v, { color: c.accent, r: 4.5 });
              q.labelPx('顶端速度（m/s）随 x 的变化', q.X(0) + 8, 12, { size: 11.5, color: c.muted, bg: true });
            },
          });
          const pbA = W.playBtn(on => setLadderPlay(on), { small: true, label: '开始拉' });
          FA.controls.append(pbA, W.btn('重来', () => { lx = X0; setLadderPlay(false); updA(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          FA.setCaption('也可以直接拖动梯子底端的金色圆点。');
          const roA = W.readouts(fig);
          const ra1 = W.readout('底端离墙 $x$', { parent: roA });
          const ra2 = W.readout('顶端离地 $y$', { parent: roA });
          const ra3 = W.readout('顶端速度 $(x/y)\\times0.5$', { parent: roA, color: 'accent' });
          const ra4 = W.readout('数值核对（差商）', { parent: roA });
          function setLadderPlay(on) {
            if (on && lx >= XMAX - 1e-9) lx = X0;
            lPlay = on; pbA.playing = on;
          }
          function updA() {
            ra1.set(U.fmt(lx, 3) + ' m'); ra2.set(U.fmt(ly(lx), 3) + ' m');
            ra3.set(U.fmt(topV(lx), 4) + ' m/s');
            ra4.set(U.fmt(Math.abs(U.deriv(ly, lx, 1e-6)) * VB, 4) + ' m/s');
            pa.request(); pv.request();
          }

          /* ---- 路灯 ---- */
          let H = 6, pp = 2.5, bPlay = false;
          const tipS = () => H * pp / (H - HP);
          const FB = W.figure(fig, { title: '路灯下走开的人' });
          const pl = new Plot(FB.body, {
            xmin: -1.2, xmax: 16, ymin: -1.2, ymax: 9.6, equal: true, grid: false, axes: false, height: 260,
            draw(p) {
              const c = C(), s = tipS(), v = H / (H - HP) * VP;
              p.poly([[pp, HP], [pp, 0], [s, 0]], { fill: Theme.a('ink', .1) });
              p.seg(-1.1, 0, 15.9, 0, { color: c.ink2, width: 1.8 });
              p.seg(0, 0, 0, H, { color: c.ink2, width: 3 });
              p.circle(0, H, 0.6, { fill: Theme.a('gold', .16) });
              p.circle(0, H, 0.24, { fill: c.gold });
              p.seg(0, H, s, 0, { color: Theme.a('gold', .9), width: 1.3, dash: [6, 4] });
              p.seg(pp, 0, s, 0, { color: Theme.a('ink', .6), width: 7, cap: 'butt' });
              const hr = 0.2;
              p.circle(pp, HP - hr, hr, { color: c.ink, width: 2 });
              p.seg(pp, HP - 2 * hr, pp, 0.8, { color: c.ink, width: 2.2 });
              p.seg(pp, 0.8, pp - 0.22, 0, { color: c.ink, width: 2.2 });
              p.seg(pp, 0.8, pp + 0.22, 0, { color: c.ink, width: 2.2 });
              p.seg(pp - 0.26, 0.95, pp, 1.2, { color: c.ink, width: 2 });
              p.seg(pp, 1.2, pp + 0.26, 0.95, { color: c.ink, width: 2 });
              p.measure(-0.6, 0, -0.6, H, 'H = ' + U.fmt(H, 1), { color: c.ink2, side: -1, label: { math: false, size: 12 } });
              p.arrow(pp, HP + 0.5, pp + VP, HP + 0.5, { color: c.blue, width: 2.4, head: 8 });
              p.label('1.2 m/s', pp + VP, HP + 0.5, { dx: 6, size: 12, color: c.blue });
              p.arrow(s, -0.6, s + v, -0.6, { color: c.accent, width: 2.6, head: 9 });
              p.label(U.fmt(v, 3) + ' m/s', s + v, -0.6, { dx: 6, size: 12.5, color: c.accent, bg: true });
              p.label('影子', (pp + s) / 2, 0, { dy: 16, align: 'center', size: 12, color: c.muted });
            },
          });
          pl.handle({ get: () => [pp, 0], set: x => { pp = U.clamp(x, 0.4, 9); setLampPlay(false); updB(); }, color: 'blue' });
          const pbB = W.playBtn(on => setLampPlay(on), { small: true, label: '走起来' });
          const sH = W.slider({ label: '灯高 $H$', min: 2.5, max: 9, step: 0.1, value: H, color: 'gold', fmt: v => U.fmt(v, 1) + ' m', onInput: v => { H = v; updB(); } });
          FB.controls.append(pbB, sH);
          FB.setCaption('人身高 $1.7$ 米，以 $1.2$ 米/秒匀速走开；也可以拖动脚下的蓝色圆点。');
          const roB = W.readouts(fig);
          const rb1 = W.readout('人离灯柱 $p$', { parent: roB, color: 'blue' });
          const rb2 = W.readout('影子尖端 $s$', { parent: roB });
          const rb3 = W.readout('尖端速度（实测）', { parent: roB, color: 'accent' });
          const rb4 = W.readout('公式 $H/(H-h)\\times1.2$', { parent: roB, color: 'accent' });
          const rb5 = W.readout('影子变长的速度', { parent: roB });
          function setLampPlay(on) { bPlay = on; pbB.playing = on; }
          function updB() {
            const sAt = q => H * q / (H - HP);
            rb1.set(U.fmt(pp, 2) + ' m'); rb2.set(U.fmt(tipS(), 2) + ' m');
            rb3.set(U.fmt(U.deriv(sAt, pp) * VP, 4) + ' m/s');
            rb4.set(U.fmt(H / (H - HP) * VP, 4) + ' m/s');
            rb5.set(U.fmt(HP / (H - HP) * VP, 4) + ' m/s');
            pl.request();
          }
          U.loop(dt => {
            if (lPlay) { lx = Math.min(XMAX, lx + VB * dt); if (lx >= XMAX) setLadderPlay(false); updA(); }
            if (bPlay) { pp += VP * dt; if (tipS() + H / (H - HP) * VP > 15.6) pp = 1; updB(); }
          });
          function show(v) {
            sw.value = v;
            FA.el.style.display = roA.style.display = v === 'ladder' ? '' : 'none';
            FB.el.style.display = roB.style.display = v === 'lamp' ? '' : 'none';
          }
          show('ladder'); updA(); updB();
        },
      },

      /* ================= 5 除法法则 ================= */
      {
        id: 'quotient', kind: 'lesson', title: '除法法则',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: "$\\tan x=\\dfrac{\\sin x}{\\cos x}$。终极问题要用的 $\\arctan$，绕不开 $\\tan$ 的导数。两个函数相除，导数怎么求？" });
          U.paras(text, [
            '最后一种手法是**除**。好消息是：它不需要新的想法——乘法法则加上链式法则就够了。一步一步来：',
          ]);
          const tail = el('div');
          const done = () => {
            ctx.award('r-quotient');
            if (tail.childNodes.length) return;
            W.keybox(tail, { title: '除法法则', tex: "\\left(\\frac{u}{v}\\right)'=\\frac{u'v-uv'}{v^2}", note: '口诀：上导下不导，减去上不导下导，再除以下的平方。注意减号的顺序！' });
            U.paras(tail, ['例如右图的函数：', "$$\\left(\\frac{x}{1+x^2}\\right)'=\\frac{1\\cdot(1+x^2)-x\\cdot 2x}{(1+x^2)^2}=\\frac{1-x^2}{(1+x^2)^2}$$"]);
            W.quiz(tail, {
              q: "用除法法则算一算：$\\left(\\dfrac1x\\right)'=$ ？",
              options: ['$\\dfrac{1}{x^2}$', '$-\\dfrac{1}{x^2}$', '$-\\dfrac1x$', '$0$'],
              answer: 1,
              explain: "$u=1,\\ v=x$：$\\frac{0\\cdot x-1\\cdot 1}{x^2}=-\\frac1{x^2}$。这和幂法则 $(x^{-1})'=-x^{-2}$ 完全一致。",
            });
          };
          const steps = W.steps(null, [
            '把除法看成乘法：$\\dfrac{u}{v}=u\\cdot\\dfrac1v$。',
            "先求 $\\dfrac1v$ 的导数。它是“套”：外层是 $\\dfrac1w=w^{-1}$，里层是 $w=v$。用链式法则：$$\\left(\\frac1v\\right)'=-\\frac{1}{v^2}\\cdot v'=-\\frac{v'}{v^2}$$",
            "再用乘法法则：$$\\left(u\\cdot\\frac1v\\right)'=u'\\cdot\\frac1v+u\\cdot\\left(-\\frac{v'}{v^2}\\right)$$",
            "通分，合成一个分数：$$=\\frac{u'v}{v^2}-\\frac{uv'}{v^2}=\\frac{u'v-uv'}{v^2}$$",
          ], { onDone: done });
          text.append(steps, tail);
          if (ctx.has('r-quotient')) steps.showAll();

          // 检验
          const f = t => t / (1 + t * t);
          const fp = t => (1 - t * t) / Math.pow(1 + t * t, 2);
          let x = 0.6;
          const F = W.figure(fig, { title: '$y=\\dfrac{x}{1+x^2}$', caption: '绿色虚线是用除法法则算出的导函数 $\\frac{1-x^2}{(1+x^2)^2}$。拖动圆点比较。' });
          const p = new Plot(F.body, {
            xmin: -4.2, xmax: 4.2, ymin: -1.2, ymax: 1.3, height: 300,
            draw(p) {
              const k = C();
              p.fn(fp, { color: k.green, width: 1.6, dash: [6, 4] });
              p.fn(f, { color: k.blue });
              p.line(x, f(x), fp(x), { span: 1.1, color: k.accent, width: 2.2 });
              p.seg(x, 0, x, fp(x), { color: Theme.a('green', .5), width: 1.2, dash: [3, 3] });
              p.dot(x, fp(x), { color: k.green, r: 4 });
            },
          });
          p.handle({ get: () => [x, f(x)], set: nx => { x = U.clamp(nx, -4, 4); upd(); } });
          const ro = W.readouts(fig);
          const r1 = W.readout('除法法则算出', { parent: ro, color: 'green' });
          const r2 = W.readout('真实斜率', { parent: ro, color: 'accent' });
          function upd() { r1.set(U.fmt(fp(x), 4)); r2.set(U.fmt(U.deriv(f, x), 4)); p.request(); }
          upd();
        },
      },

      /* ================= 高观点：对偶数 ================= */
      {
        id: 'dual', kind: 'deep', title: '对偶数：让计算机"自动"求导',
        render(body, ctx) {
          ensureX();
          const { text, fig } = L.split(body);
          U.paras(text, [
            '计算机怎样求导？最笨的办法是算差商 $\\frac{f(x+h)-f(x)}{h}$：可 $h$ 取大了不准，取小了又会被舍入误差坑（第四章见过）。真正的 AI 框架用的是**自动微分**。它的一种做法，要借助一种奇怪的数——**对偶数**。',
            '对偶数长这样：$a+b\\varepsilon$。这里的 $\\varepsilon$ 像一个"无穷小的影子"，规定：',
            '$$\\varepsilon\\neq0,\\qquad \\varepsilon^2=0$$',
            '就像复数用 $i^2=-1$ 来定义，对偶数用 $\\varepsilon^2=0$ 来定义。加法、乘法都照常展开：',
            '$$(a+b\\varepsilon)+(c+d\\varepsilon)=(a+c)+(b+d)\\varepsilon$$',
            '$$\\begin{aligned}(a+b\\varepsilon)(c+d\\varepsilon)&=ac+(ad+bc)\\varepsilon+bd\\,\\varepsilon^2\\\\&=ac+(ad+bc)\\varepsilon\\end{aligned}$$',
            '看 $\\varepsilon$ 前面的系数：$ad+bc$——这不就是乘法法则 $u\'v+uv\'$ 吗？那个被扔掉的 $bd\\,\\varepsilon^2$，正是长方形角落里那一小块 $\\Delta u\\,\\Delta v$。',
            '函数也一样：$\\sin(a+b\\varepsilon)=\\sin a+b\\cos a\\cdot\\varepsilon$，$\\e^{a+b\\varepsilon}=\\e^a+b\\,\\e^a\\cdot\\varepsilon$……这就是第四章的线性近似，只不过 $\\varepsilon^2=0$ 让"约等于"变成了"等于"。一般地：',
          ]);
          W.keybox(text, {
            title: '对偶数的魔法', tex: "f(x+\\varepsilon)=f(x)+f'(x)\\,\\varepsilon",
            note: '把 $x+\\varepsilon$（即 $x+1\\cdot\\varepsilon$）代进式子，按规则一步步算，$\\varepsilon$ 的系数**自动**就是导数。不用取极限，也不用操心 $h$ 取多大。',
          });
          U.paras(text, [
            '右边是一台对偶数计算器。选一个式子，调节 $x$，点"**下一步**"看它一行一行地算：每一行都是一个对偶数，前一部分是函数值，<span class="hl-accent">$\\varepsilon$ 的系数</span>是导数。',
            '算到最后一行，把 $\\varepsilon$ 的系数和差商估出的数值导数对照一下：几乎分毫不差，剩下的那点差别来自差商自己的误差。',
          ]);
          W.callout(text, {
            kind: 'deep', title: '自动微分',
            text: '这正是 PyTorch、JAX 等深度学习框架里**自动微分**的思想之一，叫"**前向模式**"。前面的反向传播是它的兄弟，叫"**反向模式**"：前向模式跑一遍，得到对**一个**输入的导数；反向模式跑一遍，得到对**所有**参数的导数。神经网络动辄上亿个参数，所以训练时多用反向模式。',
          });

          const EX = [
            { k: 't2', r: [0.1, 3], x: 1.2 }, { k: 't3', r: [0.1, 2.4], x: 1.1 }, { k: 'b2', r: [0.1, 2], x: 0.8 },
            { k: 'b4', r: [0.1, 1.2], x: 0.6 }, { k: 'b5', r: [0.1, 3], x: 0.7 }, { k: 'b7', r: [0.1, 2.5], x: 1.0 },
          ];
          let ei = U.clamp(ctx.state.ei || 0, 0, EX.length - 1), xv = EX[ei].x, shown = 1, T = LV[EX[ei].k].f();
          const fx = t => E.ev(T, t);
          const nf = v => U.fmt(v, 4);
          const pw = n => 'a^{' + n + '}+' + n + (n - 1 === 1 ? 'a' : 'a^{' + (n - 1) + '}') + 'b\\,\\varepsilon';
          /** 用对偶数从里到外算一遍：每个新的子式记一行 */
          function trace(e, x) {
            const rows = [], seen = new Set();
            function rec(n) {
              let r, rule;
              switch (n.t) {
                case 'num': return [n.v, 0];
                case 'x': r = [x, 1]; rule = '自变量：$x+1\\cdot\\varepsilon$'; break;
                case 'add': r = [0, 0]; n.a.forEach(t => { const q = rec(t); r = [r[0] + q[0], r[1] + q[1]]; }); rule = '加法：两部分分别相加'; break;
                case 'mul':
                  r = [1, 0];
                  n.a.forEach(t => { const q = rec(t); r = [r[0] * q[0], r[0] * q[1] + r[1] * q[0]]; });
                  rule = n.a.length === 2 && n.a[0].t === 'num' ? '数乘：两部分都乘以 $' + n.a[0].v + '$' : '乘法：$ac+(ad+bc)\\varepsilon$';
                  break;
                case 'div': {
                  const A = rec(n.a), B = rec(n.b);
                  r = [A[0] / B[0], (A[1] * B[0] - A[0] * B[1]) / (B[0] * B[0])];
                  rule = '除法：$\\frac ac+\\frac{bc-ad}{c^2}\\varepsilon$';
                  break;
                }
                case 'pow': { const A = rec(n.b); r = [Math.pow(A[0], n.n), n.n * Math.pow(A[0], n.n - 1) * A[1]]; rule = '幂：$' + pw(n.n) + '$'; break; }
                case 'fn': {
                  const [a, b] = rec(n.a);
                  if (n.name === 'sin') { r = [Math.sin(a), b * Math.cos(a)]; rule = '$\\sin a+b\\cos a\\cdot\\varepsilon$'; }
                  else if (n.name === 'cos') { r = [Math.cos(a), -b * Math.sin(a)]; rule = '$\\cos a-b\\sin a\\cdot\\varepsilon$'; }
                  else if (n.name === 'exp') { r = [Math.exp(a), b * Math.exp(a)]; rule = '$\\e^{a}+b\\,\\e^{a}\\varepsilon$'; }
                  else { r = [Math.log(a), b / a]; rule = '$\\ln a+\\frac{b}{a}\\varepsilon$'; }
                  break;
                }
                default: return [NaN, NaN];
              }
              const key = E.tex(n);
              if (!seen.has(key)) { seen.add(key); rows.push({ tex: key, a: r[0], b: r[1], rule }); }
              return r;
            }
            const res = rec(e);
            return { rows, res };
          }
          let cur = trace(T, xv);

          const F = W.figure(fig, { title: '对偶数计算器' });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 3, ymin: -1, ymax: 3, height: 200, xlabel: 'x', ylabel: '',
            draw(p) {
              const c = C();
              p.fn(fx, { color: c.blue, width: 2.4 });
              p.line(xv, cur.res[0], cur.res[1], { color: c.accent, width: 2, px: 85 });
              p.dot(xv, cur.res[0], { color: c.blue, r: 4.5 });
              p.labelPx('切线斜率取 ε 的系数', p.W - 10, 14, { align: 'right', size: 12, color: c.accent, bg: true });
            },
          });
          p.handle({ get: () => [xv, fx(xv)], set: x => { const r = EX[ei].r; xv = U.clamp(Math.round(x * 100) / 100, r[0], r[1]); sx.value = xv; recalc(); }, color: 'blue' });
          const sel = W.seg(EX.map((e, i) => ({ label: '$' + E.tex(LV[e.k].f()) + '$', value: i })), { value: ei, onChange: v => setEx(v) });
          sel.classList.add('dual-seg');
          let sx = null;
          function mkX() {
            const r = EX[ei].r;
            const ns = W.slider({ label: '$x$', min: r[0], max: r[1], step: 0.01, value: xv, color: 'blue', onInput: v => { xv = v; recalc(); } });
            if (sx) sx.replaceWith(ns); else F.controls.appendChild(ns);
            sx = ns;
          }
          F.controls.append(sel);
          mkX();
          const F2 = W.figure(fig, { title: '一行一行地算' });
          const tbl = W.table(F2.body, ['子式', '对偶数', '用到的规则']);
          tbl.el.classList.add('dual-tbl');
          const bN = W.btn('下一步', () => { shown++; paint(); }, { small: true, kind: 'primary', icon: 'step' });
          const bA = W.btn('全部', () => { shown = cur.rows.length; paint(); }, { small: true, kind: 'quiet' });
          const b0 = W.btn('从头', () => { shown = 1; paint(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F2.controls.append(bN, bA, b0);
          const ro = W.readouts(fig);
          const rf = W.readout('函数值 $f(x)$', { parent: ro, color: 'blue' });
          const re = W.readout('$\\varepsilon$ 的系数', { parent: ro, color: 'accent' });
          const rn = W.readout('数值导数（差商）', { parent: ro, color: 'green' });
          const rd = W.readout('两者之差', { parent: ro });
          function fit() {
            const r = EX[ei].r;
            let lo = Infinity, hi = -Infinity;
            for (let i = 0; i <= 120; i++) { const y = fx(r[0] + (r[1] - r[0]) * i / 120); if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } }
            lo = Math.min(lo, 0); const pad = (hi - lo) * 0.14 || 1;
            const wx = (r[1] - r[0]) * 0.06;
            p.setView(r[0] - wx, r[1] + wx, lo - pad, hi + pad);
          }
          function setEx(i) {
            ei = i; ctx.state.ei = i; ctx.save();
            T = LV[EX[i].k].f(); xv = EX[i].x; shown = 1;
            mkX(); fit(); recalc();
          }
          function recalc() { cur = trace(T, xv); paint(); }
          const dualHtml = (a, b) => '<span>' + nf(a) + '</span> ' + (b < 0 ? '−' : '+') + ' <span class="hl-accent">' + nf(Math.abs(b)) + '</span>ε';
          function paint() {
            const rows = cur.rows;
            shown = U.clamp(shown, 1, rows.length);
            const full = shown >= rows.length;
            tbl.rows(rows.slice(0, shown).map(r => [U.tex(r.tex), dualHtml(r.a, r.b), U.md(r.rule)]), full ? rows.length - 1 : -1);
            bN.disabled = full; bA.disabled = full;
            const num = U.deriv(fx, xv, 1e-5);
            rf.set(nf(cur.res[0]));
            re.set(full ? U.fmt(cur.res[1], 8) : '（还没算完）');
            rn.set(U.fmt(num, 8));
            const df = Math.abs(cur.res[1] - num), ex = df ? Math.floor(Math.log10(df)) : 0;
            rd.set(!full ? '—' : df === 0 ? '0' : df >= 1e-3 ? U.sig(df, 2) : U.tex(U.fmt(df / Math.pow(10, ex), 1) + '\\times10^{' + ex + '}'));
            F2.setCaption(full ? '最后一行就是整个式子：它的 $\\varepsilon$ 系数，正是导数。' : '第 ' + shown + ' / ' + rows.length + ' 行。数字常数 $c$ 就是 $c+0\\varepsilon$，表里省略了。');
            p.request();
          }
          fit(); paint();
        },
      },

      /* ================= 6 卡牌教程 ================= */
      {
        id: 'tutorial', kind: 'play', title: '卡牌求导 · 教程', gate: true,
        render(body, ctx) {
          const st = L.stack(body);
          U.paras(st.text, [
            '这是一副牌：上面是**四条法则**，还有**基本函数**的导数。',
            '玩法：式子里带虚线框的方块，是"**还没求导**"的部分。先**点选**一个方块，再从手牌里**打出**合适的卡，它就会被拆开或算出来。所有方块都消失时，导数就求完了。',
            '诀窍只有一条：**看清方块最外层是哪种运算**——是和？是积？还是函数套函数？',
          ]);
          W.callout(st.text, {
            kind: 'note', title: '关于链式卡',
            text: "对 $\\sin(x^2)$ 打出「链式」，它会变成 $\\left.(\\sin u)'\\right|_{u=x^2}\\cdot (x^2)'$：前一块是**外层的导数**（求完后把 $u=x^2$ 代回去），后一块是**里层的导数**。两块分别再用卡解决。",
          });
          cardGame(st.fig, ctx, {
            mode: 'tutorial', levels: ['t1', 't2', 't3'],
            guide: i => (i === 0 ? 'explicit' : 'shape'),
            onWin: () => ctx.complete(),
          });
        },
      },

      /* ================= 7 综合试炼 ================= */
      {
        id: 'trial', kind: 'boss', title: '综合试炼', gate: true, stars: 3,
        render(body, ctx) {
          const st = L.stack(body);
          U.paras(st.text, [
            '七道求导题依次出场。你有 **3 颗心**和 **1 次提示**；打错一张牌，扣一颗心。第 3 关和第 5 关之后，有一次**中场休息**，可以选一份奖励。',
            '心全部失去，这一局就结束了——但你随时可以重来。走完全程时剩下几颗心，就得几颗星。',
          ]);
          cardGame(st.fig, ctx, {
            mode: 'boss', levels: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'],
            onWin: stars => { ctx.stars(stars); ctx.complete(); },
          });
        },
      },

      /* ================= 8 收获 ================= */
      {
        id: 'out', kind: 'reward', title: '里程碑：求导法则',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '加、乘、除、套——四条法则，加上上一章的导数表：从此，你见到的初等函数，导数都算得出来，而且不必再取一次极限。',
              '这些法则还送了终极问题一份礼物：用链式法则可以求出 $\\arctan x$ 的导数。第八章会用它把 $\\pi$ 算到很多位——而把 $37^\\circ$ 换成弧度，正需要 $\\pi$。',
            ],
            extra(text) {
              W.steps(text, [
                '从 $\\tan(\\arctan x)=x$ 出发：先套 $\\arctan$，再套 $\\tan$，结果原封不动。设 $u=\\arctan x$。',
                '两边对 $x$ 求导。左边用链式法则；而 $\\tan u=\\frac{\\sin u}{\\cos u}$，由除法法则得 $\\tan\'u=\\frac{1}{\\cos^2u}$。于是 $\\dfrac{1}{\\cos^2u}\\cdot u\'=1$。',
                '所以 $u\'=\\cos^2u=\\dfrac{1}{1+\\tan^2u}=\\dfrac{1}{1+x^2}$：$$(\\arctan x)\'=\\frac{1}{1+x^2}$$',
              ], { label: '下一步', initial: 1 });
            },
            notes: [
                "加法与数乘：$(f+g)'=f'+g'$，$(cf)'=cf'$——多项式可以逐项求导。",
                "乘法法则：$(uv)'=u'v+uv'$——长方形长大时多出两条边，角落那一小块可以忽略。",
                "链式法则：$\\dfrac{\\dd y}{\\dd x}=\\dfrac{\\dd y}{\\dd u}\\cdot\\dfrac{\\dd u}{\\dd x}$——函数套函数，倍率相乘。",
                "除法法则：$\\left(\\dfrac uv\\right)'=\\dfrac{u'v-uv'}{v^2}$，可以由乘法法则和链式法则推出来。",
                '求导的手艺：先看**最外层**是哪种运算，再一层层往里拆。',
            ],
            next: '会求导了，导数能**用来做什么**？下一章：最高与最低——它还会告诉我们，近似的误差最坏能有多大。',
          });
        },
      },
    ],
  });
})();
