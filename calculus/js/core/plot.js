/* =========================================================
   Plot —— Canvas 坐标系
   用法：
     const p = new Plot(parent, { xmin, xmax, ymin, ymax, height, draw(p){...} });
     p.fn(x => x*x, { color: Theme.c.blue });
     p.handle({ get: () => [x, y], set: (x, y) => {...} });

   画板：Plot 位于 .fig / .stage 之内时，自动以深色舞台调色板绘制
   （绘制期间 Theme.c 指向 Theme.stage），语义色线条带一层柔和的光晕。

   长动画常用：
     p.camera(xmin, xmax, ymin, ymax)   直接设定视窗（不触发重绘）
     p.group(alpha, () => {...})        整组淡入淡出
     p.tex(key, '\\frac{a}{b}', x, y, { color: 'blue', size: 18 })
                                        KaTeX 排版的标签（DOM 叠层，按帧自动回收）
   ========================================================= */
(function () {
  'use strict';
  const SANS = '"Noto Sans SC", "PingFang SC", system-ui, sans-serif';
  const MATH = 'KaTeX_Math, "Times New Roman", serif';
  const NUM = 'KaTeX_Main, "Times New Roman", serif';
  const SERIF = '"Noto Serif SC", "Songti SC", serif';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const VARMAP = {
    paper: '--paper', panel: '--panel', panel2: '--panel-2', ink: '--ink', ink2: '--ink-2', muted: '--muted',
    rule: '--rule', axis: '--axis', accent: '--accent', blue: '--blue', green: '--green', gold: '--gold', violet: '--violet',
  };
  const TAU = Math.PI * 2;

  class Plot {
    constructor(parent, opts = {}) {
      this.o = Object.assign({
        height: 360, aspect: null, minHeight: 220, maxHeight: 620,
        xmin: -5, xmax: 5, ymin: -3, ymax: 3,
        grid: true, axes: true, ticks: true, equal: false,
        xlabel: 'x', ylabel: 'y', bg: true,
        xstep: null, ystep: null, xfmt: null, yfmt: null,
        padX: 0, padY: 0,
        xaxis: true, yaxis: true, minor: true,
        axesAlpha: 1, gridAlpha: 1,
        stage: null,          // null：自动判断（在 .fig / .stage 内即为画板）
      }, opts);
      this.base = { xmin: this.o.xmin, xmax: this.o.xmax, ymin: this.o.ymin, ymax: this.o.ymax };
      this.v = Object.assign({}, this.base);
      this.handles = [];
      this.draw = this.o.draw || null;
      this.hover = null;
      this.drag = null;
      this.W = 0; this.H = 0;
      this.dpr = 1;
      this.ga = 1;            // 组透明度（group）
      this.stage = false;
      this._frame = 0;

      this.wrap = U.el('div', { class: 'plot' + (this.o.class ? ' ' + this.o.class : '') });
      this.canvas = U.el('canvas');
      this.wrap.appendChild(this.canvas);
      this.canvas._plot = this;
      if (parent) parent.appendChild(this.wrap);
      this.ctx = this.canvas.getContext('2d');

      this._bind();
      // 推迟到下一帧再量：避免"改高度 → 又触发观察"的同帧循环
      this._ro = new ResizeObserver(() => { if (this._roPending) return; this._roPending = true; requestAnimationFrame(() => { this._roPending = false; this.resize(); }); });
      this._ro.observe(this.wrap);
      this._unTheme = Theme.onChange(() => { this._bgKey = null; this.request(); });
      U.onDispose(() => this.destroy());
      Plot.live.add(this);
      this.resize();
    }

    /* ---------- 尺寸与视窗 ---------- */
    /**
     * 幻灯片里，画布不能把一屏撑破：图栏（.col-fig）放不下时，
     * 栏里所有画布按各自的自然高度等比压缩，其余内容（标题栏、控件、读数）照常排。
     * 返回这张画布最多能有多高；不在幻灯片的图栏里时返回 null。
     */
    _cap(natural) {
      const col = this.wrap.closest('.slides .col-fig');
      if (!col || this.canvas.offsetParent === null) return null;
      const cs = getComputedStyle(col);
      let box = col.clientHeight;
      // 窄屏上下排时，图栏高度跟着内容走、只有封顶：按封顶高度算，否则画布只会越量越小
      const share = parseFloat(cs.getPropertyValue('--fig-share'));
      if (share > 0 && col.parentElement) {
        const ps = getComputedStyle(col.parentElement);
        box = (col.parentElement.clientHeight - (parseFloat(ps.paddingTop) || 0) - (parseFloat(ps.paddingBottom) || 0)) * share;
      }
      const inner = box - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
      if (inner <= 0) return null;
      const plots = [];
      col.querySelectorAll('canvas').forEach(c => { if (c._plot && c.offsetParent !== null) plots.push(c._plot); });
      if (!plots.includes(this)) return null;
      this._capN = plots.length;
      const gap = parseFloat(cs.rowGap) || 0;
      let content = 0, kids = 0;
      for (const c of col.children) { if (getComputedStyle(c).display === 'none') continue; content += c.offsetHeight; kids++; }
      content += gap * Math.max(0, kids - 1);
      let cur = 0, nat = 0;
      plots.forEach(p => { cur += p.canvas.offsetHeight || 0; nat += p === this ? natural : (p._natural || p.canvas.offsetHeight || 0); });
      if (nat <= 0) return null;
      const room = inner - (content - cur) - 4;
      return Math.max(0, room * natural / nat);
    }
    resize(force) {
      const w = Math.max(10, this.wrap.clientWidth || (this.wrap.parentNode && this.wrap.parentNode.clientWidth) || 600);
      let h = this.o.aspect ? U.clamp(w * this.o.aspect, this.o.minHeight, this.o.maxHeight)
        : (typeof this.o.height === 'function' ? this.o.height(w) : this.o.height);
      this._natural = h;
      const cap = this._cap(h);
      if (cap != null) { const tight = window.innerWidth < 700 || window.innerHeight < 760 || this._capN > 1;   // 窄屏、矮屏、一栏几张画布：画布可以更矮
        const floor = Math.min(h, tight ? 150 : Math.min(this.o.minHeight || 200, 200)); h = Math.max(floor, Math.min(h, cap)); }
      h = Math.round(h);
      if (force && h === this.H && w === this.W) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      if (w === this.W && h === this.H && dpr === this.dpr) return;
      this.W = w; this.H = h; this.dpr = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.canvas.style.height = h + 'px';
      this._bgKey = null;
      this._fit();
      this.render();
    }
    setView(xmin, xmax, ymin, ymax) {
      this.base = { xmin, xmax, ymin, ymax };
      this._fit();
      this.request();
      return this;
    }
    /** 直接设定视窗，不请求重绘（长动画每帧调用） */
    camera(xmin, xmax, ymin, ymax) {
      this.base = { xmin, xmax, ymin, ymax };
      this._fit();
      return this;
    }
    _fit() {
      const b = this.base;
      this.v = Object.assign({}, b);
      if (this.o.equal && this.W && this.H) {
        const xr = b.xmax - b.xmin, yr = b.ymax - b.ymin;
        const want = xr * this.H / this.W;
        if (want >= yr) {
          const cy = (b.ymin + b.ymax) / 2;
          this.v.ymin = cy - want / 2; this.v.ymax = cy + want / 2;
        } else {
          const wantX = yr * this.W / this.H, cx = (b.xmin + b.xmax) / 2;
          this.v.xmin = cx - wantX / 2; this.v.xmax = cx + wantX / 2;
        }
      }
    }
    X(x) { return (x - this.v.xmin) / (this.v.xmax - this.v.xmin) * this.W; }
    Y(y) { return this.H - (y - this.v.ymin) / (this.v.ymax - this.v.ymin) * this.H; }
    ix(px) { return this.v.xmin + px / this.W * (this.v.xmax - this.v.xmin); }
    iy(py) { return this.v.ymin + (this.H - py) / this.H * (this.v.ymax - this.v.ymin); }
    /** 世界单位 → 像素长度 */
    sx(d) { return d / (this.v.xmax - this.v.xmin) * this.W; }
    sy(d) { return d / (this.v.ymax - this.v.ymin) * this.H; }

    /* ---------- 渲染循环 ---------- */
    request() {
      if (this._raf || this._dead) return;
      this._raf = requestAnimationFrame(() => { this._raf = 0; this.render(); });
    }
    render() {
      if (this._dead || !this.W) return;
      this._frame++;
      const stage = this.o.stage != null ? !!this.o.stage : !!this.wrap.closest('.fig, .stage');
      if (stage !== this.stage) { this.stage = stage; this._bgKey = null; }
      const prev = Theme.use(stage ? 'stage' : 'page');
      const c = this.ctx;
      try {
        this.ga = 1;
        c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        c.globalAlpha = 1;
        c.clearRect(0, 0, this.W, this.H);
        if (this.o.bg) this.drawBg();
        if (this.o.grid && this.o.gridAlpha > 0) { c.save(); this.drawGrid(); c.restore(); }
        if (this.o.axes && this.o.axesAlpha > 0) { c.save(); this.drawAxes(); c.restore(); }
        if (this.draw) {
          c.save();
          try { this.draw(this, c); } catch (e) { console.error(e); }
          c.restore();
          this.ga = 1;
        }
        this._drawHandles();
        if (this.after) this.after(this, c);
      } finally {
        Theme.restore(prev);
      }
      this._sweepTex();
    }
    /** 连续动画：cb(dt, t) 每帧调用后重绘；返回 false 停止 */
    animate(cb) {
      return U.loop((dt, t) => { const r = cb(dt, t); this.render(); return r; });
    }
    destroy() {
      this._dead = true;
      Plot.live.delete(this);
      if (this._raf) cancelAnimationFrame(this._raf);
      this._ro && this._ro.disconnect();
      this._unTheme && this._unTheme();
    }

    /* ---------- 背景、网格与坐标轴 ---------- */
    drawBg() {
      const c = this.ctx;
      c.fillStyle = Theme.c.panel;
      c.fillRect(0, 0, this.W, this.H);
      if (!this.stage) return;
      // 舞台光：中心微亮、四角沉下去
      if (this._bgKey !== this.W + 'x' + this.H) {
        const g = c.createRadialGradient(this.W * .5, this.H * .36, 0, this.W * .5, this.H * .5, Math.hypot(this.W, this.H) * .64);
        g.addColorStop(0, 'rgba(126,160,230,0.06)');
        g.addColorStop(.5, 'rgba(126,160,230,0.015)');
        g.addColorStop(1, 'rgba(0,0,0,0.26)');
        this._bg = g; this._bgKey = this.W + 'x' + this.H;
      }
      c.fillStyle = this._bg;
      c.fillRect(0, 0, this.W, this.H);
    }
    _steps() {
      const v = this.v;
      const sx = this.o.xstep || U.niceStep((v.xmax - v.xmin) / Math.max(3, this.W / 86));
      const sy = this.o.ystep || U.niceStep((v.ymax - v.ymin) / Math.max(3, this.H / 64));
      return [sx, sy];
    }
    drawGrid() {
      const c = this.ctx, v = this.v;
      const [sx, sy] = this._steps();
      const ga = this.o.gridAlpha;
      c.lineWidth = 1;
      if (this.o.minor) {
        const sub = px => (px >= 160 ? 5 : px >= 84 ? 2 : 1);
        const nx = sub(this.sx(sx)), ny = sub(this.sy(sy));
        if (nx > 1 || ny > 1) {
          c.globalAlpha = ga * (this.stage ? .55 : .6);
          c.strokeStyle = Theme.c.grid;
          c.beginPath();
          if (nx > 1) {
            const d = sx / nx;
            for (let k = Math.ceil(v.xmin / d); k * d <= v.xmax; k++) {
              if (k % nx === 0) continue;
              const px = Math.round(this.X(k * d)) + .5; c.moveTo(px, 0); c.lineTo(px, this.H);
            }
          }
          if (ny > 1) {
            const d = sy / ny;
            for (let k = Math.ceil(v.ymin / d); k * d <= v.ymax; k++) {
              if (k % ny === 0) continue;
              const py = Math.round(this.Y(k * d)) + .5; c.moveTo(0, py); c.lineTo(this.W, py);
            }
          }
          c.stroke();
        }
      }
      c.globalAlpha = ga;
      c.strokeStyle = Theme.c.grid;
      c.beginPath();
      for (let k = Math.ceil(v.xmin / sx); k * sx <= v.xmax; k++) {
        const px = Math.round(this.X(k * sx)) + .5; c.moveTo(px, 0); c.lineTo(px, this.H);
      }
      for (let k = Math.ceil(v.ymin / sy); k * sy <= v.ymax; k++) {
        const py = Math.round(this.Y(k * sy)) + .5; c.moveTo(0, py); c.lineTo(this.W, py);
      }
      c.stroke();
      c.globalAlpha = 1;
    }
    drawAxes() {
      const c = this.ctx, v = this.v, o = this.o;
      const [sx, sy] = this._steps();
      const ax = Theme.c.axis;
      const x0 = this.X(0), y0 = this.Y(0);
      const showX = o.xaxis && v.ymin <= 0 && v.ymax >= 0, showY = o.yaxis && v.xmin <= 0 && v.xmax >= 0;
      c.globalAlpha = o.axesAlpha;
      c.strokeStyle = ax; c.fillStyle = ax; c.lineWidth = 1;
      c.beginPath();
      if (showX) { c.moveTo(0, Math.round(y0) + .5); c.lineTo(this.W - 3, Math.round(y0) + .5); }
      if (showY) { c.moveTo(Math.round(x0) + .5, this.H); c.lineTo(Math.round(x0) + .5, 3); }
      c.stroke();
      if (showX) this._head(this.W - 1, Math.round(y0) + .5, 0, ax, 7);
      if (showY) this._head(Math.round(x0) + .5, 1, -Math.PI / 2, ax, 7);
      if (!o.ticks) { c.globalAlpha = 1; return; }
      c.font = '11.5px ' + NUM;
      c.fillStyle = Theme.c.muted;
      const ty = showX ? U.clamp(y0 + 7, 4, this.H - 18) : this.H - 18;
      c.textAlign = 'center'; c.textBaseline = 'top';
      for (let k = Math.ceil(v.xmin / sx); k * sx <= v.xmax; k++) {
        if (k === 0) continue;
        const x = k * sx, px = this.X(x);
        if (px < 12 || px > this.W - 16) continue;
        const s = o.xfmt ? o.xfmt(x, this) : U.fmt(x, 4);
        c.fillText(s, px, ty);
        if (showX) { c.strokeStyle = ax; c.beginPath(); c.moveTo(Math.round(px) + .5, y0 - 3); c.lineTo(Math.round(px) + .5, y0 + 3); c.stroke(); }
      }
      const tx = showY ? U.clamp(x0 - 8, 26, this.W - 4) : 30;
      c.textAlign = 'right'; c.textBaseline = 'middle';
      for (let k = Math.ceil(v.ymin / sy); k * sy <= v.ymax; k++) {
        if (k === 0) continue;
        const y = k * sy, py = this.Y(y);
        if (py < 12 || py > this.H - 12) continue;
        const s = o.yfmt ? o.yfmt(y, this) : U.fmt(y, 4);
        c.fillText(s, tx, py);
        if (showY) { c.strokeStyle = ax; c.beginPath(); c.moveTo(x0 - 3, Math.round(py) + .5); c.lineTo(x0 + 3, Math.round(py) + .5); c.stroke(); }
      }
      if (showX && showY) { c.textAlign = 'right'; c.textBaseline = 'top'; c.fillText('O', x0 - 6, y0 + 6); }
      c.font = 'italic 15px ' + MATH;
      c.fillStyle = Theme.c.ink2;
      if (showX && o.xlabel) { c.textAlign = 'right'; c.textBaseline = 'bottom'; c.fillText(o.xlabel, this.W - 9, y0 - 7); }
      if (showY && o.ylabel) { c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(o.ylabel, x0 + 9, 6); }
      c.globalAlpha = 1;
    }
    /** 箭头：略收腰的尖头 */
    _head(px, py, ang, color, size = 8) {
      const c = this.ctx;
      c.save();
      c.translate(px, py); c.rotate(ang);
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-size, -size * .42);
      c.quadraticCurveTo(-size * .7, 0, -size, size * .42);
      c.closePath(); c.fill();
      c.restore();
    }

    /* ---------- 基本图元（世界坐标） ---------- */
    /** 整组淡入淡出：p.group(0.4, () => { ... }) */
    group(alpha, fn) {
      if (!(alpha > 0.002)) return this;
      const prev = this.ga;
      this.ga = prev * Math.min(1, alpha);
      try { fn(); } finally { this.ga = prev; }
      return this;
    }
    _isSemantic(col) {
      const t = Theme.c;
      return col === t.accent || col === t.blue || col === t.green || col === t.gold || col === t.violet;
    }
    _stroke(o, color, width) {
      const c = this.ctx;
      const col = o.color || color || Theme.c.blue;
      const w = o.width != null ? o.width : (width || 2.4);
      const a = (o.alpha != null ? o.alpha : 1) * this.ga;
      if (a <= 0) return;
      c.lineJoin = 'round'; c.lineCap = o.cap || 'round';
      const dashed = o.dash && o.dash.length;
      // 画板上的语义色线条：两层柔光（不用 shadowBlur，便宜得多）
      if (this.stage && o.glow !== false && w >= 1.8 && a > .45 && !dashed && (o.glow === true || this._isSemantic(col))) {
        c.setLineDash([]);
        c.strokeStyle = col;
        c.globalAlpha = a * .06; c.lineWidth = w + 11; c.stroke();
        c.globalAlpha = a * .13; c.lineWidth = w + 4.5; c.stroke();
      }
      c.strokeStyle = col;
      c.lineWidth = w;
      c.setLineDash(o.dash || []);
      c.globalAlpha = a;
      c.stroke();
      c.setLineDash([]); c.globalAlpha = 1;
    }
    /** 函数曲线 y=f(x)，自动断开间断点 */
    fn(f, o = {}) {
      const c = this.ctx, v = this.v;
      const a = Math.max(o.from != null ? o.from : v.xmin, v.xmin);
      const b = Math.min(o.to != null ? o.to : v.xmax, v.xmax);
      if (!(b > a)) return this;
      const n = Math.max(2, Math.ceil((this.X(b) - this.X(a)) / (o.res || 1.5)));
      const lim = this.H * 4;
      c.beginPath();
      let pen = false, lastPy = 0;
      for (let i = 0; i <= n; i++) {
        const x = a + (b - a) * i / n;
        const y = f(x);
        if (y == null || !isFinite(y)) { pen = false; continue; }
        const px = this.X(x), py = this.Y(y);
        if (pen && Math.abs(py - lastPy) > this.H * 1.5 && (py < -this.H * .2 || py > this.H * 1.2 || lastPy < -this.H * .2 || lastPy > this.H * 1.2)) pen = false;
        const cy = U.clamp(py, -lim, lim + this.H);
        if (!pen) { c.moveTo(px, cy); pen = true; } else c.lineTo(px, cy);
        lastPy = py;
      }
      this._stroke(o, Theme.c.blue);
      return this;
    }
    /** 参数曲线 */
    param(fx, fy, t0, t1, o = {}) {
      const c = this.ctx, n = o.n || 400;
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const t = t0 + (t1 - t0) * i / n;
        const px = this.X(fx(t)), py = this.Y(fy(t));
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      this._stroke(o, Theme.c.blue);
      return this;
    }
    /** 折线（点列） */
    path(pts, o = {}) {
      if (!pts.length) return this;
      const c = this.ctx;
      c.beginPath();
      pts.forEach((p, i) => { const px = this.X(p[0]), py = this.Y(p[1]); if (i) c.lineTo(px, py); else c.moveTo(px, py); });
      if (o.close) c.closePath();
      if (o.fill) {
        c.fillStyle = o.fill;
        c.globalAlpha = (o.fillAlpha != null ? o.fillAlpha : 1) * this.ga;
        c.fill(); c.globalAlpha = 1;
      }
      if (o.stroke !== false && (o.color || !o.fill)) this._stroke(o, Theme.c.ink2, 1.6);
      return this;
    }
    poly(pts, o = {}) { return this.path(pts, Object.assign({ close: true }, o)); }
    rect(x, y, w, h, o = {}) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o); }
    seg(x1, y1, x2, y2, o = {}) {
      const c = this.ctx;
      const p1 = [this.X(x1), this.Y(y1)], p2 = [this.X(x2), this.Y(y2)];
      c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]);
      this._stroke(o, Theme.c.ink2, 1.6);
      if (o.arrow || o.arrow2) {
        c.globalAlpha = (o.alpha != null ? o.alpha : 1) * this.ga;
        const hs = o.head || 9;
        if (o.arrow) this._head(p2[0], p2[1], Math.atan2(p2[1] - p1[1], p2[0] - p1[0]), o.color || Theme.c.ink2, hs);
        if (o.arrow2) this._head(p1[0], p1[1], Math.atan2(p1[1] - p2[1], p1[0] - p2[0]), o.color || Theme.c.ink2, hs);
        c.globalAlpha = 1;
      }
      return this;
    }
    arrow(x1, y1, x2, y2, o = {}) { return this.seg(x1, y1, x2, y2, Object.assign({ arrow: true }, o)); }
    /** 从 (x,y) 出发的向量 (dx,dy)；长度为 0 时不画 */
    vec(x, y, dx, dy, o = {}) {
      const L = Math.hypot(this.sx(dx), this.sy(dy));
      if (L < 0.5) return this;
      return this.arrow(x, y, x + dx, y + dy, Object.assign({ head: Math.min(o.head || 10, L * .7) }, o));
    }
    /** 过 (x0,y0) 斜率 m 的直线，贯穿视窗；o.span 限制半长（世界 x 单位） */
    line(x0, y0, m, o = {}) {
      const v = this.v;
      let a = v.xmin, b = v.xmax;
      if (o.span != null) { a = x0 - o.span; b = x0 + o.span; }
      if (o.px != null && isFinite(m)) {
        // 以像素半长度绘制：无论多陡，线段在屏幕上一样长
        const dx = this.sx(1), dy = this.sy(m), n = Math.hypot(dx, dy) || 1;
        const half = o.px / n;
        a = x0 - half; b = x0 + half;
      }
      if (!isFinite(m)) return this.vline(x0, o);
      if (Math.abs(m) > 1e4) return this.vline(x0, o);
      return this.seg(a, y0 + m * (a - x0), b, y0 + m * (b - x0), Object.assign({ color: Theme.c.accent, width: 2 }, o));
    }
    vline(x, o = {}) { return this.seg(x, this.v.ymin - 1e3, x, this.v.ymax + 1e3, Object.assign({ width: 1, dash: [4, 4], color: Theme.c.axis }, o)); }
    hline(y, o = {}) { return this.seg(this.v.xmin - 1e3, y, this.v.xmax + 1e3, y, Object.assign({ width: 1, dash: [4, 4], color: Theme.c.axis }, o)); }
    /** 实心点（画板上带一圈柔光） */
    dot(x, y, o = {}) {
      const c = this.ctx, r = o.r || 5;
      const px = this.X(x), py = this.Y(y);
      const col = o.color || Theme.c.accent;
      const a = (o.alpha != null ? o.alpha : 1) * this.ga;
      if (a <= 0) return this;
      if (o.halo || (this.stage && o.glow !== false)) {
        const R = r + (o.halo ? 10 : 7);
        const inner = Theme.a(col, o.halo ? .32 : .24), outer = Theme.a(col, 0);
        if (inner !== col) {
          const g = c.createRadialGradient(px, py, r * .5, px, py, R);
          g.addColorStop(0, inner); g.addColorStop(1, outer);
          c.globalAlpha = a; c.fillStyle = g;
          c.beginPath(); c.arc(px, py, R, 0, TAU); c.fill();
        }
      }
      c.globalAlpha = a;
      c.beginPath(); c.arc(px, py, r, 0, TAU);
      c.fillStyle = col; c.fill();
      if (o.ring !== 0) { c.lineWidth = o.ring != null ? o.ring : 2; c.strokeStyle = Theme.c.panel; c.stroke(); }
      c.globalAlpha = 1;
      return this;
    }
    /** 空心点（函数在此无定义） */
    hole(x, y, o = {}) {
      const c = this.ctx, r = o.r || 5;
      c.globalAlpha = (o.alpha != null ? o.alpha : 1) * this.ga;
      c.beginPath(); c.arc(this.X(x), this.Y(y), r, 0, TAU);
      c.fillStyle = Theme.c.panel; c.fill();
      c.lineWidth = 2; c.strokeStyle = o.color || Theme.c.blue; c.stroke();
      c.globalAlpha = 1;
      return this;
    }
    /** 世界坐标圆（equal 视窗下为正圆） */
    circle(cx, cy, r, o = {}) {
      const c = this.ctx;
      c.beginPath(); c.ellipse(this.X(cx), this.Y(cy), Math.abs(this.sx(r)), Math.abs(this.sy(r)), 0, 0, TAU);
      if (o.fill) { c.fillStyle = o.fill; c.globalAlpha = (o.fillAlpha != null ? o.fillAlpha : 1) * this.ga; c.fill(); c.globalAlpha = 1; }
      if (o.color || !o.fill) this._stroke(o, Theme.c.ink2, 1.6);
      return this;
    }
    /** 圆弧，角度为数学方向（逆时针为正） */
    arc(cx, cy, r, a0, a1, o = {}) {
      const c = this.ctx;
      c.beginPath();
      c.ellipse(this.X(cx), this.Y(cy), Math.abs(this.sx(r)), Math.abs(this.sy(r)), 0, -a0, -a1, a1 > a0);
      this._stroke(o, Theme.c.ink2, 1.6);
      return this;
    }
    /** 函数与 x 轴（或 g）之间的面积 */
    shade(f, a, b, o = {}) {
      const c = this.ctx, g = o.g || (() => 0);
      const n = Math.max(2, Math.ceil(Math.abs(this.X(b) - this.X(a)) / 2));
      c.beginPath();
      for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; const px = this.X(x), py = this.Y(f(x)); if (i) c.lineTo(px, py); else c.moveTo(px, py); }
      for (let i = n; i >= 0; i--) { const x = a + (b - a) * i / n; c.lineTo(this.X(x), this.Y(g(x))); }
      c.closePath();
      c.globalAlpha = this.ga;
      c.fillStyle = o.fill || Theme.a('blue', .12); c.fill();
      c.globalAlpha = 1;
      return this;
    }
    /**
     * 黎曼和的矩形（积分卷常用），返回这些矩形的带符号面积之和。
     * o.mode：'left' | 'right' | 'mid' | 'trap'（梯形）| 'lower' | 'upper'（每段的最小 / 最大值）| 函数 (x0, x1) => 取样点
     * o.fill（默认蓝）、o.negFill（负的部分，默认朱）、o.fillAlpha、o.color（边线，默认同填充）、o.stroke: false 不描边、
     * o.width、o.alpha、o.highlight（第几条矩形高亮，用朱色）。
     */
    riemann(f, a, b, n, o = {}) {
      n = Math.max(1, Math.round(n));
      const mode = o.mode || 'left', dx = (b - a) / n;
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const x0 = a + i * dx, x1 = x0 + dx;
        let h0, h1;
        if (mode === 'trap') { h0 = f(x0); h1 = f(x1); }
        else {
          let h;
          if (typeof mode === 'function') h = f(mode(x0, x1));
          else if (mode === 'right') h = f(x1);
          else if (mode === 'mid') h = f((x0 + x1) / 2);
          else if (mode === 'lower' || mode === 'upper') {
            let lo = Infinity, hi = -Infinity;
            for (let k = 0; k <= 12; k++) { const y = f(x0 + dx * k / 12); if (y < lo) lo = y; if (y > hi) hi = y; }
            h = mode === 'lower' ? lo : hi;
          } else h = f(x0);
          h0 = h1 = h;
        }
        if (!isFinite(h0) || !isFinite(h1)) continue;
        sum += (h0 + h1) / 2 * dx;
        const hl = o.highlight === i;
        const fill = hl ? Theme.c.accent : (h0 + h1 >= 0 ? (o.fill || Theme.c.blue) : (o.negFill || Theme.c.accent));
        this.poly([[x0, 0], [x0, h0], [x1, h1], [x1, 0]], {
          fill, fillAlpha: (o.fillAlpha != null ? o.fillAlpha : 0.2) * (hl ? 1.8 : 1),
          color: o.stroke === false ? null : (o.color || fill), stroke: o.stroke,
          width: o.width || (n > 60 ? 0.8 : 1.2), alpha: o.alpha != null ? o.alpha : 0.85, glow: false,
        });
      }
      return sum;
    }
    /** 文字标签：o.dx/dy 像素偏移，o.math 斜体数学字体，o.bg 底色 */
    label(text, x, y, o = {}) { return this.labelPx(text, this.X(x) + (o.dx || 0), this.Y(y) + (o.dy || 0), o); }
    labelPx(text, px, py, o = {}) {
      const c = this.ctx;
      const a = (o.alpha != null ? o.alpha : 1) * this.ga;
      if (a <= 0) return this;
      const size = o.size || 13;
      const fam = o.math ? MATH : o.num ? NUM : o.mono ? MONO : o.serif ? SERIF : SANS;
      c.font = (o.italic || o.math ? 'italic ' : '') + (o.weight || (o.math ? '' : '500')) + ' ' + size + 'px ' + fam;
      c.textAlign = o.align || 'left';
      c.textBaseline = o.base || 'middle';
      c.globalAlpha = a;
      if (o.bg) {
        const w = c.measureText(text).width, padX = 5, h = size + 6;
        const bx = px - (c.textAlign === 'center' ? w / 2 : c.textAlign === 'right' ? w : 0) - padX;
        const by = py - (c.textBaseline === 'middle' ? h / 2 : c.textBaseline === 'bottom' ? h : 0);
        c.fillStyle = o.bg === true ? Theme.a(Theme.c.panel, .86) : o.bg;
        this._rr(bx, by, w + padX * 2, h, 4); c.fill();
      }
      c.fillStyle = o.color || Theme.c.ink2;
      c.fillText(text, px, py);
      c.globalAlpha = 1;
      return this;
    }
    _rr(x, y, w, h, r) {
      const c = this.ctx;
      c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    }
    /** 尺寸标注：从 (x1,y1) 到 (x2,y2) 的带端点短线，并在中点放标签 */
    measure(x1, y1, x2, y2, text, o = {}) {
      const color = o.color || Theme.c.ink2;
      this.seg(x1, y1, x2, y2, { color, width: o.width || 1.4, dash: o.dash, alpha: o.alpha, glow: false });
      const p1 = [this.X(x1), this.Y(y1)], p2 = [this.X(x2), this.Y(y2)];
      const ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) + Math.PI / 2;
      const c = this.ctx, t = 4;
      c.beginPath();
      for (const p of [p1, p2]) { c.moveTo(p[0] - Math.cos(ang) * t, p[1] - Math.sin(ang) * t); c.lineTo(p[0] + Math.cos(ang) * t, p[1] + Math.sin(ang) * t); }
      c.globalAlpha = (o.alpha != null ? o.alpha : 1) * this.ga;
      c.strokeStyle = color; c.lineWidth = 1.4; c.stroke();
      c.globalAlpha = 1;
      if (text) {
        const side = o.side || 1;
        const mx = (p1[0] + p2[0]) / 2 + Math.cos(ang) * 14 * side, my = (p1[1] + p2[1]) / 2 + Math.sin(ang) * 14 * side;
        this.labelPx(text, mx, my, Object.assign({ align: 'center', color, math: true, size: 14, bg: true, alpha: o.alpha }, o.label));
      }
      return this;
    }
    /** 在屏幕像素坐标中自由绘制：p.px(c => {...}) */
    px(fn) { const c = this.ctx; c.save(); c.globalAlpha = this.ga; fn(c); c.restore(); return this; }

    /* ---------- KaTeX 标签（DOM 叠层） ---------- */
    _ov() {
      if (!this.ov) {
        this.ov = U.el('div', { class: 'plot-tex', 'aria-hidden': 'true' });
        this.wrap.appendChild(this.ov);
        this.texMap = new Map();
      }
      return this.ov;
    }
    /**
     * 在世界坐标 (x,y) 放一个 KaTeX 标签。每帧调用才会显示，没调用的自动隐藏。
     * o: { color('blue' 等语义名或 CSS 色), size, ax/ay(锚点 0..1), align, alpha, scale, dx, dy, bg, display, html }
     */
    tex(key, src, x, y, o = {}) { return this.texPx(key, src, this.X(x) + (o.dx || 0), this.Y(y) + (o.dy || 0), o); }
    texPx(key, src, px, py, o = {}) {
      this._ov();
      let e = this.texMap.get(key);
      if (!e) {
        e = { n: U.el('div', { class: 'pt' }), src: null, st: {}, hidden: false };
        this.ov.appendChild(e.n);
        this.texMap.set(key, e);
      }
      if (e.src !== src) { e.n.innerHTML = o.html ? src : U.tex(src, !!o.display); e.src = src; }
      e.f = this._frame;
      const a = (o.alpha != null ? o.alpha : 1) * this.ga;
      const ax = o.ax != null ? o.ax : (o.align === 'left' ? 0 : o.align === 'right' ? 1 : .5);
      const ay = o.ay != null ? o.ay : .5;
      const tr = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px) translate(' + (-ax * 100) + '%,' + (-ay * 100) + '%)'
        + (o.scale && o.scale !== 1 ? ' scale(' + o.scale.toFixed(3) + ')' : '');
      const col = o.color ? (VARMAP[o.color] ? 'var(' + VARMAP[o.color] + ')' : o.color) : '';
      const set = (k, v) => { if (e.st[k] !== v) { e.st[k] = v; e.n.style[k] = v; } };
      set('transform', tr);
      set('opacity', a < .999 ? Math.max(0, a).toFixed(3) : '');
      set('color', col);
      set('fontSize', o.size ? o.size + 'px' : '');
      set('visibility', a <= 0.001 ? 'hidden' : '');
      if (!!o.bg !== !!e.bg) { e.bg = !!o.bg; e.n.classList.toggle('bg', e.bg); }
      if (e.hidden) { e.n.style.display = ''; e.hidden = false; }
      return e.n;
    }
    _sweepTex() {
      if (!this.texMap) return;
      for (const e of this.texMap.values()) {
        if (e.f !== this._frame && !e.hidden) { e.n.style.display = 'none'; e.hidden = true; }
      }
    }

    /* ---------- 交互 ---------- */
    /** 可拖拽手柄：{ get:()=>[x,y], set:(x,y)=>{}, color, r, hidden:()=>bool, onEnd } */
    handle(h) {
      h = Object.assign({ r: 7.5 }, h);
      this.handles.push(h);
      this.wrap.classList.add('interactive');
      this.request();
      return h;
    }
    removeHandles() { this.handles = []; this.request(); }
    /** 自由指针事件：{ down(x,y), move(x,y,isDown), up(x,y) } */
    pointer(cbs) {
      this.cbs = cbs;
      if (cbs.down || cbs.drag) this.wrap.classList.add('interactive');
      return this;
    }
    _pos(e) {
      const r = this.canvas.getBoundingClientRect();
      return [(e.clientX - r.left) * this.W / r.width, (e.clientY - r.top) * this.H / r.height];
    }
    _hit(px, py, touch) {
      let best = null, bd = Infinity;
      for (const h of this.handles) {
        if (h.hidden && h.hidden()) continue;
        const [x, y] = h.get();
        const d = Math.hypot(this.X(x) - px, this.Y(y) - py);
        const lim = h.r + (touch ? 18 : 10);
        if (d < lim && d < bd) { bd = d; best = h; }
      }
      return best;
    }
    _bind() {
      const cv = this.canvas;
      cv.addEventListener('pointerdown', e => {
        const [px, py] = this._pos(e);
        const h = this._hit(px, py, e.pointerType !== 'mouse');
        if (h) {
          this.drag = h;
          try { cv.setPointerCapture(e.pointerId); } catch (_) { /* */ }
          e.preventDefault();
          cv.style.cursor = 'grabbing';
          h.onStart && h.onStart();
          this.request();
        } else if (this.cbs && this.cbs.down) {
          this._down = true;
          try { cv.setPointerCapture(e.pointerId); } catch (_) { /* */ }
          this.cbs.down(this.ix(px), this.iy(py), e);
          this.request();
        }
      });
      cv.addEventListener('pointermove', e => {
        const [px, py] = this._pos(e);
        const x = this.ix(px), y = this.iy(py);
        if (this.drag) {
          this.drag.set(x, y, e);
          this.request();
          this.onChange && this.onChange();
        } else if (this._down && this.cbs && this.cbs.move) {
          this.cbs.move(x, y, true, e); this.request();
        } else {
          const h = this._hit(px, py, false);
          if (h !== this.hover) { this.hover = h; this.request(); }
          cv.style.cursor = h ? 'grab' : (this.o.cursor || 'default');
          if (this.cbs && this.cbs.move) { this.cbs.move(x, y, false, e); }
        }
      });
      const up = e => {
        const [px, py] = this._pos(e);
        if (this.drag) {
          const h = this.drag; this.drag = null;
          cv.style.cursor = 'grab';
          h.onEnd && h.onEnd();
          this.request();
        } else if (this._down) {
          this._down = false;
          this.cbs && this.cbs.up && this.cbs.up(this.ix(px), this.iy(py), e);
          this.request();
        }
      };
      cv.addEventListener('pointerup', up);
      cv.addEventListener('pointercancel', up);
      cv.addEventListener('pointerleave', () => { if (!this.drag && this.hover) { this.hover = null; this.request(); } if (this.cbs && this.cbs.leave) this.cbs.leave(); });
    }
    /** 手柄：实心核 + 细环 + 柔光；悬停 / 拖动时平滑放大 */
    _drawHandles() {
      const c = this.ctx;
      let moving = false;
      for (const h of this.handles) {
        if (h.hidden && h.hidden()) continue;
        const [x, y] = h.get();
        const px = this.X(x), py = this.Y(y);
        const col = (typeof h.color === 'function' ? h.color() : (Theme.c[h.color] || h.color)) || Theme.c.accent;
        const target = this.drag === h ? 1 : this.hover === h ? .65 : 0;
        h._k = h._k == null ? target : h._k + (target - h._k) * .28;
        if (Math.abs(h._k - target) > .01) moving = true; else h._k = target;
        const k = h._k;
        c.globalAlpha = 1;
        c.beginPath(); c.arc(px, py, h.r + 7 + 6 * k, 0, TAU);
        c.fillStyle = Theme.a(col, .1 + .14 * k); c.fill();
        c.beginPath(); c.arc(px, py, h.r + 3.5 + 2.5 * k, 0, TAU);
        c.lineWidth = 1; c.strokeStyle = Theme.a(col, .42 + .4 * k); c.stroke();
        c.beginPath(); c.arc(px, py, h.r - .5 + 1.2 * k, 0, TAU);
        c.fillStyle = col; c.fill();
        c.lineWidth = 2.2; c.strokeStyle = Theme.c.panel; c.stroke();
        if (h.label) this.labelPx(h.label, px + (h.ldx != null ? h.ldx : 12), py + (h.ldy != null ? h.ldy : -14), { math: true, size: 15, color: col, bg: true });
      }
      if (moving) this.request();
    }
  }

  Plot.FONTS = { SANS, MATH, NUM, SERIF, MONO };
  /** 活着的画布；窗口大小或版面变化后统一重新量一次 */
  Plot.live = new Set();
  Plot.refitAll = () => { Plot.live.forEach(p => { try { p.resize(true); } catch (e) { console.error(e); } }); };
  window.addEventListener('resize', (() => { let t = 0; return () => { clearTimeout(t); t = setTimeout(Plot.refitAll, 120); }; })());
  window.Plot = Plot;
})();
