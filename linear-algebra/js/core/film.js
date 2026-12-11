/* =========================================================
   Film —— 长镜头：贯穿一段推导的长时间数学动画
   ---------------------------------------------------------
   一段长镜头 = 若干"步"（step）首尾相接的时间轴。
   画面是时间的纯函数：draw(p, A) 只根据当前时刻 A.T 画出这一帧，
   所以可以随意拖动时间轴、跳到某一步、变速、倒回去重看。

     new Film(parent, {
       title: '割线如何变成切线',
       aspect: 0.62,                         // 画布高宽比
       plot: { xmin, xmax, ymin, ymax, equal, grid, axes, ... },
       legend: [['blue', '$f$'], ['accent', '切线']],
       steps: [
         { id: 'curve', dur: 5, title: '一条曲线', say: '字幕……', tex: 'f(x)=…' },
         { id: 'zoom',  dur: 12, title: '放大', say: ['第一句……', '第二句……'] },
       ],
       camera(p, A) { p.camera(...) },       // 可选：每帧先设定视窗
       draw(p, A) { ... },                   // 画一帧
       handles: [{ param: 'x0', get(A) {…}, set(x, y, A) {…}, color: 'gold' }],
     });

   A（时间助手）：
     A.T 当前秒数   A.total 总长   A.i 当前步序号
     A.p(id, a, b)  第 id 步内子区间 [a,b] 的线性进度 0..1
     A.e(id, a, b, ease) 缓动后的进度
     A.vis(from, to, fin, fout) 从 from 步开始淡入、到 to 步结束淡出的透明度
     A.on(id) / A.reached(id) / A.past(id) / A.sec(id)
     A.param(name, v)  暂停探索时，用户拖出来的值优先

   交互：点击画面 = 播放 / 暂停；拖动时间轴 = 定位；
   暂停后拖动带光晕的点 = 自己探索，再按播放回到时间轴。
   聚焦在长镜头上时：空格 播放/暂停，← → 上一步 / 下一步。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const SPEEDS = [1, 1.5, 2, 0.5, 0.75];
  const fmtT = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const plain = s => (Book.plain ? Book.plain(s || '') : String(s || ''));

  class Film {
    constructor(parent, def) {
      this.def = def;
      let t = 0;
      this.steps = def.steps.map((s, i) => {
        const st = Object.assign({}, s, { i, t0: t, t1: t + s.dur });
        t += s.dur;
        return st;
      });
      this.byId = {};
      this.steps.forEach(s => { if (s.id) this.byId[s.id] = s; });
      this.T = t;
      this.time = 0;
      this.playing = false; this.ended = false; this.started = false;
      this.userPaused = false; this.autoPaused = false; this.exploring = false;
      this.speed = 1;
      this.over = {};
      this.inView = false;
      this.ui = {};
      this._ev = {};

      this.A = this.api(0);

      /* ---- DOM ---- */
      const F = this.F = W.figure(parent, { title: def.title || '长镜头', class: 'film' + (def.class ? ' ' + def.class : ''), legend: def.legend });
      F.el.tabIndex = -1;
      this.chip = el('span', { class: 'film-chip' });
      F.extra.prepend(this.chip);

      const stage = this.stageEl = el('div', { class: 'film-stage' });
      F.body.appendChild(stage);
      // 画布高度：按宽高比，但不超过视口（让整块画板停靠在顶栏下时能完整看到）
      const aspect = def.aspect || 0.6;
      const plotOpts = Object.assign({ grid: false, axes: false }, def.plot || {}, {
        aspect: null,
        height: w => U.clamp(w * aspect, 240, Math.max(240, Math.min(600, window.innerHeight - 350))),
        draw: p => this.def.draw(p, this.A),
      });
      this.p = new Plot(stage, plotOpts);

      this.flashEl = el('div', { class: 'film-flash' });
      this.poster = el('button', { class: 'film-poster', type: 'button', 'aria-label': '播放长镜头' },
        el('span', { class: 'fp-ring', html: U.icon('playbtn') }),
        el('span', { class: 'fp-text', html: '<b>长镜头</b>' + fmtT(this.T) }));
      this.poster.addEventListener('click', e => { e.stopPropagation(); this.play(); });
      this.hint = el('div', { class: 'film-hint', html: '探索中：随意拖动带光晕的点 · 按 ' + U.icon('playbtn') + ' 回到时间轴' });
      stage.append(this.flashEl, this.poster, this.hint);

      this.sub = el('div', { class: 'film-sub', 'aria-live': 'polite' }, el('div', { class: 'fsb-in' }));
      F.body.appendChild(this.sub);

      this.buildBar(F.controls);
      if (def.caption) F.setCaption(def.caption);

      (def.handles || []).forEach(h => {
        this.p.handle({
          color: h.color || 'accent', r: h.r || 7.5,
          get: () => h.get(this.A),
          set: (x, y) => { this.explore(); this.over[h.param] = h.set(x, y, this.A); this.dirty = true; },
          hidden: () => (h.hidden ? h.hidden(this.A) : false),
        });
      });
      // 点击画面：播放 / 暂停（像视频一样）
      this.p.pointer({ down: () => { F.el.focus({ preventScroll: true }); this.toggle(true); this.flash(); } });

      this.io = new IntersectionObserver(es => es.forEach(e => { this.inView = e.isIntersecting && e.intersectionRatio >= 0.3; }), { threshold: [0, .3, .6] });
      this.io.observe(F.el);
      U.onDispose(() => this.io.disconnect());
      F.el.addEventListener('keydown', e => this.onKey(e));

      this.dirty = true;
      U.loop(dt => this.tick(dt));
      Film.live.add(this);
      U.onDispose(() => Film.live.delete(this));
      this.frame();
    }

    /* ---------- 时间助手 ---------- */
    api(T) {
      const self = this, steps = this.steps, total = this.T;
      let i = 0;
      while (i < steps.length - 1 && T >= steps[i].t1) i++;
      const S = id => {
        const s = self.byId[id];
        if (!s) throw new Error('Film: 没有名为 "' + id + '" 的步');
        return s;
      };
      const A = {
        T, total, i, step: steps[i], over: this.over,
        p(id, a = 0, b = 1) { const s = S(id); return U.clamp(((T - s.t0) / s.dur - a) / (b - a), 0, 1); },
        e(id, a = 0, b = 1, ease) { return (ease || U.ease)(A.p(id, a, b)); },
        sec(id) { return T - S(id).t0; },
        on(id) { const s = S(id); return T >= s.t0 && T < s.t1; },
        reached(id) { return T >= S(id).t0; },
        past(id) { return T >= S(id).t1; },
        vis(fromId, toId, fin = .6, fout = .6) {
          const a = S(fromId).t0, b = S(toId || fromId).t1;
          const toEnd = b >= total - 1e-6;
          if (T < a || (!toEnd && T > b)) return 0;
          const k1 = fin > 0 ? U.smooth((T - a) / fin) : 1;
          const k2 = toEnd || fout <= 0 ? 1 : U.smooth((b - T) / fout);
          return Math.min(k1, k2);
        },
        param(name, v) { return Object.prototype.hasOwnProperty.call(self.over, name) ? self.over[name] : v; },
        lerp: U.lerp, ease: U.ease, smooth: U.smooth, clamp: U.clamp, loglerp: U.loglerp,
      };
      return A;
    }

    /* ---------- 播放控制 ---------- */
    on(ev, fn) { (this._ev[ev] = this._ev[ev] || []).push(fn); return this; }
    emit(ev) { (this._ev[ev] || []).forEach(f => { try { f(this); } catch (e) { console.error(e); } }); }
    autoOK() {
      const S = Book.data && Book.data();
      return !(S && S.video && S.video.auto === false) && !reduced() && !this.userPaused;
    }
    play() {
      if (this.ended || this.time >= this.T - 1e-6) { this.time = 0; this.ended = false; }
      this.over = {};
      this.exploring = false;
      this.playing = true; this.started = true;
      this.userPaused = false; this.autoPaused = false;
      this.dirty = true;
      if (!this._fitted) { this._fitted = true; this.fit(); }
    }
    /** 第一次播放时，让整块画板完整进入视野（避开顶栏与底部播放坞） */
    fit() {
      if (document.body.classList.contains('is-slides')) return;   // 幻灯片里画板本来就在一屏之内
      const r = this.F.el.getBoundingClientRect();
      const pager = document.querySelector('.pager');
      const bottom = (pager && !pager.hidden ? pager.getBoundingClientRect().top : window.innerHeight) - 14;
      const top = 56 + 18;
      if (r.bottom > bottom && r.top > top) {
        window.scrollBy({ top: Math.min(r.bottom - bottom, r.top - top), behavior: 'smooth' });
      }
    }
    pause(byUser) {
      this.playing = false;
      if (byUser) this.userPaused = true;
      this.dirty = true;
    }
    toggle(byUser) { if (this.playing) this.pause(byUser); else this.play(); }
    seek(t) {
      this.time = U.clamp(t, 0, this.T);
      this.ended = this.time >= this.T - 1e-6;
      this.over = {}; this.exploring = false;
      this.started = true;
      this.dirty = true;
    }
    stepTo(k) { k = U.clamp(k, 0, this.steps.length - 1); this.seek(this.steps[k].t0 + 1e-4); }
    explore() {
      if (this.playing) this.pause(true);
      this.userPaused = true;
      this.exploring = true;
      this.dirty = true;
    }
    cycleSpeed() {
      const i = SPEEDS.indexOf(this.speed);
      this.speed = SPEEDS[(i + 1) % SPEEDS.length];
      this.dirty = true;
    }
    flash() {
      const f = this.flashEl;
      f.innerHTML = U.icon(this.playing ? 'playbtn' : 'pause');
      f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    }
    onKey(e) {
      if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); e.stopPropagation(); this.toggle(true); this.flash(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); this.stepTo(this.A.i + 1); }
      else if (e.key === 'ArrowLeft') {
        e.preventDefault(); e.stopPropagation();
        const s = this.steps[this.A.i];
        this.stepTo(this.time - s.t0 > 1.2 ? this.A.i : this.A.i - 1);
      } else if (e.key === 'Escape') { this.F.el.blur(); }
    }

    tick(dt) {
      const vis = this.inView && !this.F.el.closest('.fig-wait') && document.visibilityState !== 'hidden';
      if (!this.started && vis && this.autoOK()) { this.started = true; this.play(); }
      if (this.playing && !vis) { this.pause(false); this.autoPaused = true; }
      else if (this.autoPaused && vis && !this.userPaused) { this.autoPaused = false; this.play(); }
      if (this.playing) {
        this.time += dt * this.speed;
        if (this.time >= this.T) {
          this.time = this.T; this.playing = false; this.ended = true;
          this.emit('end');
        }
        this.dirty = true;
      }
      if (this.dirty) { this.dirty = false; this.frame(); }
    }
    frame() {
      this.A = this.api(this.time);
      if (this.def.camera) { try { this.def.camera(this.p, this.A); } catch (e) { console.error(e); } }
      this.p.render();
      this.updateUI();
    }

    /* ---------- 控制条 ---------- */
    buildBar(ctrl) {
      const bar = el('div', { class: 'film-bar' });
      this.btnPlay = el('button', { class: 'fb-play', type: 'button', title: '播放 / 暂停（空格）' });
      this.btnPlay.addEventListener('click', () => { this.toggle(true); });
      const prev = el('button', { class: 'fb-step', type: 'button', title: '上一步（←）', html: U.icon('skipback') });
      const next = el('button', { class: 'fb-step', type: 'button', title: '下一步（→）', html: U.icon('skipfwd') });
      prev.addEventListener('click', () => { const s = this.steps[this.A.i]; this.stepTo(this.time - s.t0 > 1.2 ? this.A.i : this.A.i - 1); });
      next.addEventListener('click', () => this.stepTo(this.A.i + 1));
      const track = this.track = el('div', { class: 'fb-track', role: 'slider', tabindex: '0', 'aria-label': '时间轴', 'aria-valuemin': '0', 'aria-valuemax': String(Math.round(this.T)) });
      this.segs = this.steps.map(s => {
        const seg = el('div', { class: 'fb-seg', style: { flexGrow: String(s.dur) } }, el('i'));
        track.appendChild(seg);
        return seg;
      });
      this.knob = el('div', { class: 'fb-knob' });
      this.tip = el('div', { class: 'fb-tip' });
      track.append(this.knob, this.tip);
      this.timeEl = el('span', { class: 'fb-time' });
      this.btnSpeed = el('button', { class: 'fb-speed', type: 'button', title: '播放速度' });
      this.btnSpeed.addEventListener('click', () => this.cycleSpeed());
      bar.append(this.btnPlay, prev, next, track, this.timeEl, this.btnSpeed);
      ctrl.appendChild(bar);

      const timeAt = clientX => {
        let best = null, bd = Infinity;
        for (let k = 0; k < this.segs.length; k++) {
          const r = this.segs[k].getBoundingClientRect();
          const d = clientX < r.left ? r.left - clientX : clientX > r.right ? clientX - r.right : 0;
          if (d < bd) { bd = d; best = [k, r]; }
        }
        if (!best) return 0;
        const s = this.steps[best[0]], r = best[1];
        return s.t0 + U.clamp((clientX - r.left) / Math.max(1, r.width), 0, 1) * s.dur;
      };
      let scrub = false, was = false;
      track.addEventListener('pointerdown', e => {
        scrub = true; was = this.playing;
        try { track.setPointerCapture(e.pointerId); } catch (_) { /* */ }
        track.classList.add('scrub');
        this.playing = false;
        this.seek(timeAt(e.clientX));
        e.preventDefault();
      });
      track.addEventListener('pointermove', e => {
        const t = timeAt(e.clientX);
        if (scrub) this.seek(t);
        const k = this.api(t).i;
        const r = track.getBoundingClientRect();
        this.tip.innerHTML = '<b>' + String(k + 1).padStart(2, '0') + '</b>' + U.esc(plain(this.steps[k].title)) + '<span>' + fmtT(t) + '</span>';
        this.tip.style.left = U.clamp(e.clientX - r.left, 40, r.width - 40) + 'px';
        track.classList.add('hover');
      });
      const end = () => {
        if (!scrub) return;
        scrub = false;
        track.classList.remove('scrub');
        if (was && !this.ended) this.play();
      };
      track.addEventListener('pointerup', end);
      track.addEventListener('pointercancel', end);
      track.addEventListener('pointerleave', () => track.classList.remove('hover'));
      track.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault(); e.stopPropagation();
          this.seek(this.time + (e.key === 'ArrowRight' ? 5 : -5));
        } else if (e.key === 'Home') { e.preventDefault(); this.seek(0); } else if (e.key === 'End') { e.preventDefault(); this.seek(this.T); }
      });
    }

    /** 在文字栏里列出分步拆解；点击跳到那一步 */
    list(parent) {
      const ol = el('ol', { class: 'film-steps no-turn' });
      this.items = this.steps.map(s => {
        const li = el('li', { class: 'fs-item' });
        const btn = el('button', { type: 'button', class: 'fs-btn' },
          el('span', { class: 'fs-n', text: String(s.i + 1).padStart(2, '0') }),
          el('span', { class: 'fs-title', html: U.md(s.title) }),
          el('span', { class: 'fs-time', text: fmtT(s.t0) }));
        btn.addEventListener('click', () => {
          this.stepTo(s.i);
          this.userPaused = false;
          this.play();
          this.time = s.t0 + 1e-4;
        });
        li.appendChild(btn);
        const more = el('div', { class: 'fs-more' });
        const inner = el('div', { class: 'fs-inner' });
        if (s.note) inner.appendChild(el('p', { class: 'fs-note', html: U.md(s.note) }));
        if (s.tex) inner.appendChild(el('div', { class: 'fs-tex', html: U.tex(s.tex, true) }));
        more.appendChild(inner);
        li.appendChild(more);
        li.appendChild(el('i', { class: 'fs-bar' }, el('b')));
        ol.appendChild(li);
        return li;
      });
      parent.appendChild(ol);
      this.dirty = true;
      return ol;
    }

    updateUI() {
      const A = this.A, ui = this.ui, s = A.step;
      const local = U.clamp((A.T - s.t0) / s.dur, 0, 1);
      // 字幕
      let line = '';
      if (Array.isArray(s.say)) {
        const items = s.say.map((x, k) => (Array.isArray(x) ? x : [k / s.say.length, x]));
        for (const [at, txt] of items) if (local >= at - 1e-9) line = txt;
      } else line = s.say || '';
      if (ui.line !== line) {
        ui.line = line;
        const inner = this.sub.firstChild;
        inner.classList.remove('in'); void inner.offsetWidth;
        inner.innerHTML = U.md(line);
        inner.classList.add('in');
      }
      // 时间轴
      const fills = this.segs.map((seg, k) => (k < A.i ? 1 : k > A.i ? 0 : local));
      fills.forEach((f, k) => {
        const key = 'f' + k, v = Math.round(f * 1000) / 10;
        if (ui[key] !== v) { ui[key] = v; this.segs[k].firstChild.style.width = v + '%'; }
        const st = k < A.i ? 'done' : k === A.i ? 'now' : '';
        if (ui['s' + k] !== st) { ui['s' + k] = st; this.segs[k].className = 'fb-seg' + (st ? ' ' + st : ''); }
      });
      // 进度旋钮（位于当前段内）
      const seg = this.segs[A.i];
      if (seg && seg.offsetParent) {
        const x = seg.offsetLeft + seg.offsetWidth * local;
        if (Math.abs((ui.kx || 0) - x) > .3) { ui.kx = x; this.knob.style.transform = 'translateX(' + x.toFixed(1) + 'px)'; }
      }
      this.track.setAttribute('aria-valuenow', String(Math.round(A.T)));
      const tl = fmtT(A.T) + ' / ' + fmtT(this.T);
      if (ui.tl !== tl) { ui.tl = tl; this.timeEl.textContent = tl; }
      const ps = this.ended ? 'end' : this.playing ? 'play' : 'pause';
      if (ui.ps !== ps) {
        ui.ps = ps;
        this.btnPlay.innerHTML = U.icon(ps === 'end' ? 'refresh' : ps === 'play' ? 'pause' : 'playbtn');
        this.btnPlay.classList.toggle('playing', ps === 'play');
        this.F.el.classList.toggle('is-playing', ps === 'play');
        this.F.el.classList.toggle('is-ended', ps === 'end');
      }
      const sp = this.speed + '×';
      if (ui.sp !== sp) { ui.sp = sp; this.btnSpeed.textContent = sp; this.btnSpeed.classList.toggle('on', this.speed !== 1); }
      const chip = String(A.i + 1).padStart(2, '0') + ' / ' + String(this.steps.length).padStart(2, '0');
      if (ui.chip !== chip) { ui.chip = chip; this.chip.textContent = chip; }
      const showPoster = !this.started && !this.playing && A.T === 0;
      if (ui.poster !== showPoster) { ui.poster = showPoster; this.poster.hidden = !showPoster; }
      if (ui.exp !== this.exploring) { ui.exp = this.exploring; this.F.el.classList.toggle('exploring', this.exploring); }
      // 分步列表
      if (this.items) {
        this.items.forEach((li, k) => {
          const st = k < A.i ? 'past' : k === A.i ? 'now' : '';
          if (ui['i' + k] !== st) { ui['i' + k] = st; li.className = 'fs-item' + (st ? ' ' + st : ''); }
        });
        const bar = this.items[A.i].querySelector('.fs-bar b');
        const v = Math.round(local * 1000) / 10;
        if (ui.ib !== A.i + ':' + v) { ui.ib = A.i + ':' + v; bar.style.width = v + '%'; }
      }
    }
  }

  /** 当前页面上活着的长镜头（调试用：[...Film.live][0].seek(30)） */
  Film.live = new Set();

  /* ---------- 画面上的公用小件 ---------- */
  /** 读数：rows = [[标签, 数值, 色名], …]；默认竖排在左上角，o.row 横排 */
  Film.hud = function (p, rows, o = {}) {
    const a = o.alpha != null ? o.alpha : 1;
    if (a <= 0) return;
    let x = o.x != null ? o.x : 18, y = o.y != null ? o.y : 16;
    if (o.right) x = p.W - x;
    for (const [label, value, color] of rows) {
      const al = o.right ? 'right' : 'left';
      p.labelPx(label, x, y, { size: 11, color: Theme.c.muted, alpha: a, base: 'top', align: al });
      p.labelPx(value, x, y + 15, { size: o.size || 15, mono: true, weight: '500', color: color ? (Theme.c[color] || color) : Theme.c.ink, alpha: a, base: 'top', align: al });
      if (o.row) x += (o.right ? -1 : 1) * (o.gap || 128); else y += 42;
    }
  };
  /** 水平坐标轴（世界坐标），带箭头与 KaTeX 标签 */
  Film.axisH = function (p, y, x0, x1, o = {}) {
    const a = o.alpha != null ? o.alpha : 1;
    if (a <= 0) return;
    p.arrow(x0, y, x1, y, { color: Theme.c.axis, width: 1, head: 7, alpha: a, glow: false });
    if (o.label) p.tex(o.key || ('axh' + y), o.label, x1, y, { dx: -4, dy: -10, ax: 1, ay: 1, color: 'muted', size: 15, alpha: a });
  };
  /** 竖直坐标轴 */
  Film.axisV = function (p, x, y0, y1, o = {}) {
    const a = o.alpha != null ? o.alpha : 1;
    if (a <= 0) return;
    p.arrow(x, y0, x, y1, { color: Theme.c.axis, width: 1, head: 7, alpha: a, glow: false });
    if (o.label) p.tex(o.key || ('axv' + x), o.label, x, y1, { dx: 10, dy: 2, ax: 0, ay: 0, color: 'muted', size: 15, alpha: a });
  };
  /** 刻度：在 y 处的 x 刻度 */
  Film.ticksX = function (p, y, xs, o = {}) {
    const a = o.alpha != null ? o.alpha : 1;
    if (a <= 0) return;
    for (const x of xs) {
      const px = p.X(x), py = p.Y(y);
      p.px(c => {
        c.globalAlpha = a * p.ga;
        c.strokeStyle = Theme.c.axis; c.lineWidth = 1;
        c.beginPath(); c.moveTo(Math.round(px) + .5, py - 3); c.lineTo(Math.round(px) + .5, py + 3); c.stroke();
      });
      if (o.labels !== false) p.labelPx(o.fmt ? o.fmt(x) : U.fmt(x, 3), px, py + 7, { size: 11, num: true, color: Theme.c.muted, align: 'center', base: 'top', alpha: a });
    }
  };
  /** 显微镜式比例尺（左下角） */
  Film.scaleBar = function (p, o = {}) {
    const a = o.alpha != null ? o.alpha : 1;
    if (a <= 0) return;
    const want = (o.px || 90) * (p.v.xmax - p.v.xmin) / p.W;
    const e = Math.pow(10, Math.floor(Math.log10(want)));
    const len = [5, 2, 1].map(m => m * e).find(v => v <= want) || e;
    const L = len / (p.v.xmax - p.v.xmin) * p.W;
    const x = o.x != null ? o.x : 18, y = p.H - (o.y != null ? o.y : 20);
    p.px(c => {
      c.globalAlpha = a * p.ga;
      c.strokeStyle = Theme.c.ink2; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x, y); c.lineTo(x + L, y); c.lineTo(x + L, y - 4); c.stroke();
    });
    p.labelPx(U.fmt(len, 8), x + L / 2, y - 8, { size: 11, mono: true, color: Theme.c.ink2, align: 'center', base: 'bottom', alpha: a });
  };
  /** 两个视窗之间插值（对数缩放更自然：o.log） */
  Film.lerpView = function (a, b, t) {
    return { xmin: U.lerp(a.xmin, b.xmin, t), xmax: U.lerp(a.xmax, b.xmax, t), ymin: U.lerp(a.ymin, b.ymin, t), ymax: U.lerp(a.ymax, b.ymax, t) };
  };
  /** 以 (cx,cy) 为中心、半宽 hw、半高 hh 的视窗 */
  Film.view = (cx, cy, hw, hh) => ({ xmin: cx - hw, xmax: cx + hw, ymin: cy - hh, ymax: cy + hh });

  window.Film = Film;

  /**
   * 把一段长镜头登记为某一章里的一幕（kind: 'film'）。
   *   Book.film('tangent', { after: 'derivfn', id: 'film', title: '…', intro: [md…], outro: [md…], film: {…} })
   * 左栏：引言 + 分步拆解（可点击跳转）；右栏：长镜头本身。
   */
  Book.film = function (chId, opt) {
    const scene = {
      id: opt.id || 'film', kind: 'film', title: opt.title,
      render(body, ctx) {
        const L1 = L.split(body);
        L1.el.classList.add('film-split');
        U.paras(L1.text, opt.intro || []);
        const film = new Film(L1.fig, opt.film);
        film.list(L1.text);
        if (opt.outro) U.paras(L1.text, opt.outro);
        film.on('end', () => { if (!ctx.state.watched) { ctx.state.watched = true; ctx.save(); } });
        ctx.film = film;
      },
    };
    Book.addScene(chId, opt.after, scene);
    return scene;
  };
})();
