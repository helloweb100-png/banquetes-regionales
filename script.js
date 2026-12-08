/* ==========================================================
   Banquetes Regionales — «La Brasa Regia»
   Vanilla JS · anime.js 3.2.2 opcional (todo tiene respaldo)
   ========================================================== */

// Única fuente del número de WhatsApp (10 dígitos, sin lada país).
const WHATSAPP_NUMBER = '8135754832';

(function () {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const pad2 = n => String(n).padStart(2, '0');

  /* ---------- Tween (anime.js si existe, si no rAF) ---------- */
  function tween(from, to, dur, cb, done) {
    if (window.anime) {
      const o = { v: from };
      window.anime({ targets: o, v: to, duration: dur, easing: 'linear', update: () => cb(o.v), complete: () => { cb(to); done && done(); } });
      return;
    }
    const t0 = performance.now();
    (function step(now) {
      const k = clamp((now - t0) / dur);
      cb(lerp(from, to, k));
      if (k < 1) requestAnimationFrame(step); else done && done();
    })(t0);
  }

  /* ---------- WhatsApp ---------- */
  const hasWA = /^\d{10}$/.test(WHATSAPP_NUMBER);
  const waUrl = msg => 'https://wa.me/52' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
  function applyWA(el) {
    if (!hasWA) return;
    el.href = waUrl(el.dataset.msg || 'Hola, vi su página y quiero cotizar un banquete.');
    el.target = '_blank';
    el.rel = 'noopener';
  }
  if (!hasWA) root.classList.add('sin-wa');
  $$('[data-wa]').forEach(applyWA);

  /* ---------- Cargador ---------- */
  const loader = $('#loader');
  const ldNum = $('#ldNum');
  let finished = false;
  root.classList.add('lock');
  function finish() {
    if (finished) return;
    finished = true;
    root.classList.add('is-ready');
    if (loader) loader.classList.add('is-done');
    setTimeout(() => {
      if (loader) loader.classList.add('gone');
      root.classList.remove('lock');
      scheduleBubble();
    }, 700);
  }
  const LD = RM ? 600 : 1700;
  tween(0, 100, LD, v => { if (ldNum) ldNum.textContent = Math.round(v); });
  setTimeout(finish, LD);
  setTimeout(() => { finish(); if (loader) loader.classList.add('gone'); root.classList.remove('lock'); }, 2600);

  /* ---------- Revelados con respaldo por geometría ---------- */
  const revealEls = $$('[data-reveal]');
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: .15 });
    revealEls.forEach(el => io.observe(el));
  }
  function geoReveal() {
    const vh = window.innerHeight;
    for (let i = 0; i < revealEls.length; i++) {
      const el = revealEls[i];
      if (el.classList.contains('is-in')) continue;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .92 && r.bottom > 0) el.classList.add('is-in');
    }
  }
  let geoQueued = false;
  function queueGeo() {
    if (geoQueued) return;
    geoQueued = true;
    requestAnimationFrame(() => { geoQueued = false; geoReveal(); });
  }
  window.addEventListener('scroll', queueGeo, { passive: true });
  window.addEventListener('resize', queueGeo);
  window.addEventListener('load', () => { setTimeout(geoReveal, 2000); setTimeout(geoReveal, 4500); });
  setTimeout(geoReveal, 2800);
  geoReveal();

  /* ---------- Manifiesto: palabras que se encienden ---------- */
  const manText = $('#manText');
  const words = [];
  if (manText && !RM) {
    const nodes = Array.from(manText.childNodes);
    manText.textContent = '';
    nodes.forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(tk => {
          if (!tk) return;
          if (/^\s+$/.test(tk)) { manText.appendChild(document.createTextNode(' ')); return; }
          const s = document.createElement('span');
          s.className = 'w';
          s.textContent = tk;
          manText.appendChild(s);
          words.push(s);
        });
      } else {
        n.classList.add('w');
        manText.appendChild(n);
        words.push(n);
      }
    });
    words.forEach(w => w.style.setProperty('--l', 0));
  }

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger');
  const mmenu = $('#mmenu');
  function setMenu(open) {
    if (!burger || !mmenu) return;
    mmenu.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    mmenu.setAttribute('aria-hidden', String(!open));
    root.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', () => setMenu(!mmenu.classList.contains('is-open')));
  if (mmenu) $$('a', mmenu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Motor de scroll ---------- */
  const hdr = $('#hdr');
  const rprog = $('#rprog');
  const wm = $('#wordmark');
  if (wm) wm.dataset.progress = 'fill';

  const progEls = $$('[data-progress]').map(el => ({ el, mode: el.dataset.progress || '', tilt: el.dataset.tilt === 'photo' }));
  const stickEls = $$('[data-sticky]').map(el => ({ el, kind: el.dataset.sticky }));
  const parEls = $$('[data-speed]').map(el => ({ el, s: parseFloat(el.dataset.speed) || 0, box: el.parentElement }));

  const menuSec = $('#menu');
  const track = $('#track');
  const meterNow = $('#meterNow');
  const meterBar = $('#meterBar');
  const fuegoMedia = $('#fuegoMedia');
  const phrases = $$('[data-ph]');
  const fuegoSec = $('#fuego');
  const fuegoStage = fuegoSec ? $('.stage', fuegoSec) : null;
  const stepsEl = $('#steps');
  const stepItems = $$('.step');
  const bigNum = $('#bigNum');
  const procSec = $('#proceso');

  let dist = 0;
  function measure() {
    if (track && menuSec) {
      const pin = $('.pin', menuSec);
      dist = Math.max(0, track.scrollWidth - (pin ? pin.clientWidth : window.innerWidth));
      menuSec.style.setProperty('--dist', dist + 'px');
    }
    measureRibbons();
    sizeCanvases();
    needs = true;
  }

  let y = window.scrollY, sy = y, prevSy = y, svel = 0, needs = true, lastDir = 0, lastHdrY = 0;
  const WIN = { w: window.innerWidth, h: window.innerHeight };
  let fuegoOpen = false;
  let activeStep = -1;
  const countedSteps = new Set();

  function setVar(el, name, val) {
    const k = '_' + name;
    if (el[k] !== val) { el[k] = val; el.style.setProperty(name, val); }
  }

  function updateScroll(lag) {
    const vh = WIN.h;
    const docH = Math.max(1, document.documentElement.scrollHeight - vh);
    if (rprog) setVar(rprog, '--rp', clamp(sy / docH).toFixed(4));

    // Encabezado: se oculta al bajar, aparece al subir
    if (hdr) {
      const open = mmenu && mmenu.classList.contains('is-open');
      if (!open) {
        const d = sy - lastHdrY;
        if (Math.abs(d) > 6) {
          const down = d > 0;
          hdr.classList.toggle('is-hidden', down && sy > 240);
          lastHdrY = sy;
        }
        if (sy < 120) hdr.classList.remove('is-hidden');
      }
    }

    // --p genérico
    progEls.forEach(o => {
      const r = o.el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const top = r.top + lag;
      let p;
      if (o.mode === 'line') p = (vh * .6 - top) / Math.max(1, r.height);
      else if (o.mode === 'fill') p = (vh * .98 - top) / (vh * .55);
      else p = (vh - top) / (vh + r.height);
      p = clamp(p);
      setVar(o.el, '--p', p.toFixed(4));
      if (o.tilt && !FINE) setVar(o.el, '--rx', ((.5 - p) * 16).toFixed(2) + 'deg');
    });

    // Secciones pegajosas
    stickEls.forEach(o => {
      const r = o.el.getBoundingClientRect();
      if (r.bottom < -vh * .5 || r.top > vh * 1.5) return;
      const span = r.height - vh;
      if (span <= 0) return;
      const sp = clamp(-(r.top + lag) / span);
      setVar(o.el, '--sp', sp.toFixed(4));
      if (o.kind === 'menu' && !RM && WIN.w >= 900) {
        if (meterNow) meterNow.textContent = pad2(Math.round(sp * 5) + 1);
      } else if (o.kind === 'fuego' && !RM) {
        updateFuego(sp);
      }
    });

    // Parallax
    parEls.forEach(o => {
      const r = o.box.getBoundingClientRect();
      const off = (r.top + lag + r.height / 2) - vh / 2;
      if (Math.abs(off) > vh * 1.6) return;
      o.el.style.transform = 'translate3d(0,' + (off * o.s).toFixed(1) + 'px,0)';
    });

    // Manifiesto
    if (words.length && manText) {
      const r = manText.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        const q = clamp((vh * .88 - (r.top + lag)) / (r.height + vh * .3));
        const n = words.length;
        words.forEach((w, i) => {
          const l = clamp(q * (n + 3) - i);
          setVar(w, '--l', l.toFixed(2));
        });
      }
    }

    // Proceso
    if (procSec && stepItems.length) {
      const pr = procSec.getBoundingClientRect();
      if (pr.top < vh && pr.bottom > 0) {
        let best = 0, bd = 1e9;
        stepItems.forEach((s, i) => {
          const r = s.getBoundingClientRect();
          const d = Math.abs(r.top + r.height / 2 - vh * .5);
          if (d < bd) { bd = d; best = i; }
        });
        if (best !== activeStep) {
          activeStep = best;
          stepItems.forEach((s, i) => s.classList.toggle('is-active', i === best));
          if (bigNum) {
            bigNum.textContent = pad2(best + 1);
            bigNum.classList.remove('flip'); void bigNum.offsetWidth; bigNum.classList.add('flip');
          }
          if (!countedSteps.has(best) && !RM) {
            countedSteps.add(best);
            const sn = $('.step-n', stepItems[best]);
            if (sn) tween(0, best + 1, 600, v => { sn.textContent = pad2(Math.max(1, Math.round(v))); });
          }
        }
      }
    }
  }

  function updateFuego(sp) {
    const t = ease(clamp(sp / .62));
    if (fuegoMedia) setVar(fuegoMedia, '--t', t.toFixed(4));
    const win = [[.15, .45, false], [.5, .75, false], [.8, 1, true]];
    phrases.forEach((p, i) => {
      const [a, b, hold] = win[i] || [0, 1, true];
      const inn = clamp((sp - a) / .07);
      const out = hold ? 1 : 1 - clamp((sp - (b - .06)) / .06);
      setVar(p, '--o', (inn * out).toFixed(3));
    });
    fuegoOpen = sp > .6;
    if (fuegoStage) setVar(fuegoStage, '--bo', clamp((sp - .55) / .1).toFixed(2));
  }

  /* ---------- Cintas ---------- */
  const rbTracks = $$('.rb-track').map(el => ({ el, dir: parseFloat(el.dataset.dir), x: 0, half: 0, sk: 0 }));
  function measureRibbons() {
    rbTracks.forEach(r => {
      r.half = r.el.scrollWidth / 2;
      if (r.half > 100 && !RM) {
        r.el.classList.add('is-js');
        if (r.x === 0 && r.dir > 0) r.x = -r.half;
      }
    });
  }
  const cintasSec = $('#cintas');
  let cintasVis = true;

  /* ---------- Anillo 3D ---------- */
  const ringEl = $('#ring');
  const ringTilt = $('#ringTilt');
  const ringScene = $('#ringScene');
  let angle = 0, ptx = 0, pty = 0, tx = 0, ty = 0, ringPaused = false;
  if (ringEl && !RM) ringEl.classList.add('is-js');
  if (ringScene) {
    ringScene.addEventListener('pointerenter', () => { if (FINE) ringPaused = true; });
    ringScene.addEventListener('pointerleave', () => { ringPaused = false; });
    ringScene.addEventListener('focusin', () => { ringPaused = true; });
    ringScene.addEventListener('focusout', () => { ringPaused = false; });
  }

  /* ---------- Brasas (canvas) ---------- */
  const COLS = ['#FFDB1F', '#FF6A1A', '#FF3D1F'];
  function Embers(canvas, countFn, bokehN) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, ps = [], bk = [];
    const rnd = Math.random;
    function spawn(p, init) {
      p.x = rnd() * w; p.y = init ? rnd() * h : h + 10;
      p.vy = -(.25 + rnd() * .85); p.r = .6 + rnd() * 2.2;
      p.c = COLS[(rnd() * 3) | 0]; p.ph = rnd() * 6.28; p.sp = .01 + rnd() * .03;
      p.amp = .2 + rnd() * .6; p.a = .5 + rnd() * .5; p.vx = 0;
    }
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = countFn();
      while (ps.length < n) { const p = {}; spawn(p, true); ps.push(p); }
      ps.length = n;
      bk = [];
      for (let i = 0; i < bokehN; i++) bk.push({ x: rnd() * w, y: rnd() * h, r: 30 + rnd() * 40, vx: (rnd() - .5) * .15, vy: -(.05 + rnd() * .12), c: COLS[(rnd() * 3) | 0] });
    }
    function step(px, py) {
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        p.ph += p.sp;
        p.x += Math.sin(p.ph) * p.amp + p.vx;
        p.vx *= .95;
        p.y += p.vy;
        if (px !== null) {
          const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
          if (d2 < 19600 && d2 > .01) {
            const d = Math.sqrt(d2), f = (1 - d / 140) * 2.2;
            p.vx += (dx / d) * f * .5; p.y += (dy / d) * f * .4;
          }
        }
        if (p.y < -10 || p.x < -20 || p.x > w + 20) spawn(p, false);
      }
      for (let i = 0; i < bk.length; i++) {
        const b = bk[i]; b.x += b.vx; b.y += b.vy;
        if (b.y < -b.r) { b.y = h + b.r; b.x = rnd() * w; }
      }
    }
    function draw() {
      if (!w) return;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < bk.length; i++) {
        const b = bk[i];
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, b.c); g.addColorStop(1, 'rgba(255,106,26,0)');
        ctx.globalAlpha = .08; ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.2832); ctx.fill();
      }
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        const al = p.a * (.6 + .4 * Math.sin(p.ph * 3));
        ctx.fillStyle = p.c;
        ctx.globalAlpha = al;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
        ctx.globalAlpha = al * .18;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    return { size, step, draw, canvas };
  }

  const heroCanvas = $('#brasas');
  const heroEmb = heroCanvas && heroCanvas.getContext ? Embers(heroCanvas, () => (RM ? 40 : (window.innerWidth < 900 ? 70 : 150)), RM ? 0 : 8) : null;
  const fuegoCanvas = $('#brasas2');
  const fuegoEmb = fuegoCanvas && fuegoCanvas.getContext ? Embers(fuegoCanvas, () => 40, 0) : null;
  function sizeCanvases() {
    if (heroEmb) { heroEmb.size(); if (RM) heroEmb.draw(); }
    if (fuegoEmb) { fuegoEmb.size(); if (RM) fuegoEmb.draw(); }
  }

  /* ---------- Visibilidad por sección ---------- */
  let heroVis = true, fuegoVis = false;
  if ('IntersectionObserver' in window) {
    const vis = (el, fn) => { if (el) new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), { threshold: 0 }).observe(el); };
    vis($('#inicio'), v => { heroVis = v; });
    vis(fuegoStage, v => { fuegoVis = v; });
    vis(cintasSec, v => { cintasVis = v; });
  }

  /* ---------- Puntero ---------- */
  let mx = -9999, my = -9999, hmx = null, hmy = null;
  let dotEl = null, haloEl = null, hx = 0, hy = 0;
  window.addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    if (heroCanvas) {
      const r = heroCanvas.getBoundingClientRect();
      if (my >= r.top && my <= r.bottom) { hmx = mx - r.left; hmy = my - r.top; } else { hmx = null; hmy = null; }
    }
    ptx = (mx / WIN.w - .5) * 20;
    pty = -(my / WIN.h - .5) * 20;
    if (dotEl) root.classList.add('cur-on');
  }, { passive: true });
  window.addEventListener('pointerleave', () => { hmx = null; hmy = null; });
  document.addEventListener('pointerleave', () => { root.classList.remove('cur-on'); });

  if (FINE && !RM) {
    dotEl = document.createElement('div'); dotEl.className = 'cur-dot'; dotEl.setAttribute('aria-hidden', 'true');
    haloEl = document.createElement('div'); haloEl.className = 'cur-halo'; haloEl.setAttribute('aria-hidden', 'true');
    document.body.append(dotEl, haloEl);
    document.addEventListener('pointerover', e => {
      const t = e.target.closest && e.target.closest('a,button,label,input,textarea,.panel');
      root.classList.toggle('cur-big', !!t);
    });
  }

  /* ---------- Botones magnéticos y tilt ---------- */
  if (FINE && !RM) {
    $$('.btn--fuego,.btn--tinta').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--tx', (clamp((e.clientX - r.left - r.width / 2) / (r.width / 2), -1, 1) * 10).toFixed(1) + 'px');
        b.style.setProperty('--ty', (clamp((e.clientY - r.top - r.height / 2) / (r.height / 2), -1, 1) * 6).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
    $$('.card[data-tilt]').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--rx', ((.5 - py) * 12).toFixed(2) + 'deg');
        c.style.setProperty('--ry', ((px - .5) * 12).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
    const pc = $('.photo-card');
    if (pc) {
      pc.addEventListener('pointermove', e => {
        const r = pc.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        pc.style.setProperty('--rx', ((.5 - py) * 16).toFixed(2) + 'deg');
        pc.style.setProperty('--ry', ((px - .5) * 16).toFixed(2) + 'deg');
        pc.style.setProperty('--gx', (px * 100).toFixed(0) + '%');
        pc.style.setProperty('--gy', (py * 100).toFixed(0) + '%');
      });
      pc.addEventListener('pointerleave', () => { pc.style.setProperty('--rx', '0deg'); pc.style.setProperty('--ry', '0deg'); });
    }
  }

  /* ---------- Bento: foco de luz ---------- */
  $$('[data-spot]').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Carrusel del menú: pista ---------- */
  const trackWrap = $('.track-wrap');
  const hint = $('#swipeHint');
  if (trackWrap && hint) trackWrap.addEventListener('scroll', () => hint.classList.add('is-gone'), { passive: true, once: true });

  /* ---------- Taquiza ---------- */
  const comanda = $('#comanda');
  const taqCta = $('#taqCta');
  function updateTaq() {
    const c = ($('input[name="carne"]:checked') || {}).value || 'Trompo';
    const g = ($('input[name="guar"]:checked') || {}).value || 'Gringas';
    if (comanda) {
      comanda.textContent = c + ' + ' + g;
      comanda.classList.remove('flip'); void comanda.offsetWidth; comanda.classList.add('flip');
    }
    if (taqCta) {
      taqCta.dataset.msg = 'Hola, quiero cotizar una taquiza de ' + c + ' con guarnición ' + g + '.';
      applyWA(taqCta);
    }
  }
  $$('input[name="carne"],input[name="guar"]').forEach(i => i.addEventListener('change', updateTaq));
  if (taqCta && comanda) { taqCta.dataset.msg = 'Hola, quiero cotizar una taquiza de Trompo con guarnición Gringas.'; applyWA(taqCta); }

  /* ---------- Eventos: acordeón con reproducción automática ---------- */
  const panels = $$('.panel');
  const acc = $('#acc');
  let accIdx = 0, accTimer = null, accResume = null, accVisible = false, accUser = false;
  function setPanel(i, fromUser) {
    accIdx = i;
    panels.forEach((p, k) => {
      const on = k === i;
      p.classList.toggle('is-active', on);
      const b = $('.panel-btn', p);
      if (b) b.setAttribute('aria-expanded', String(on));
    });
    if (fromUser) { accUser = true; stopAuto(); clearTimeout(accResume); accResume = setTimeout(() => { accUser = false; startAuto(); }, 12000); }
  }
  function startAuto() {
    stopAuto();
    if (RM || accUser || !accVisible) return;
    accTimer = setInterval(() => setPanel((accIdx + 1) % panels.length, false), 4500);
  }
  function stopAuto() { clearInterval(accTimer); accTimer = null; }
  panels.forEach((p, i) => {
    const b = $('.panel-btn', p);
    if (!b) return;
    b.addEventListener('click', () => setPanel(i, true));
    b.addEventListener('focus', () => { if (!p.classList.contains('is-active')) setPanel(i, true); });
    if (FINE) p.addEventListener('pointerenter', () => { if (!p.classList.contains('is-active')) setPanel(i, true); });
    b.addEventListener('keydown', e => {
      let n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % panels.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + panels.length) % panels.length;
      if (n !== null) { e.preventDefault(); setPanel(n, true); const nb = $('.panel-btn', panels[n]); nb && nb.focus(); }
    });
  });
  if (acc && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => { accVisible = e.isIntersecting; accVisible ? startAuto() : stopAuto(); }), { threshold: .3 }).observe(acc);
  }
  if (acc) acc.addEventListener('pointerdown', () => { accUser = true; stopAuto(); clearTimeout(accResume); accResume = setTimeout(() => { accUser = false; startAuto(); }, 12000); });

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $('#qform');
  const inv = $('#f-inv');
  const fecha = $('#f-fecha');
  if (fecha) {
    const d = new Date();
    fecha.min = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  const stepInv = delta => {
    const cur = parseInt(inv.value, 10);
    const next = isNaN(cur) ? (delta > 0 ? 1 : 1) : Math.max(1, cur + delta);
    inv.value = next;
    inv.dispatchEvent(new Event('input'));
  };
  const bMenos = $('#invMenos'), bMas = $('#invMas');
  if (bMenos && inv) bMenos.addEventListener('click', () => stepInv(-1));
  if (bMas && inv) bMas.addEventListener('click', () => stepInv(1));
  const errNombre = $('#err-nombre'), errInv = $('#err-inv');
  const nombreIn = $('#f-nombre');
  if (nombreIn) nombreIn.addEventListener('input', () => { errNombre.textContent = ''; nombreIn.removeAttribute('aria-invalid'); });
  if (inv) inv.addEventListener('input', () => { errInv.textContent = ''; });

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      const nombre = nombreIn.value.trim();
      errNombre.textContent = ''; errInv.textContent = '';
      if (!nombre) {
        errNombre.textContent = 'Escribe tu nombre para que sepamos con quién hablamos.';
        nombreIn.setAttribute('aria-invalid', 'true');
        ok = false;
      }
      const n = parseInt(inv.value, 10);
      if (inv.value !== '' && (isNaN(n) || n < 1)) {
        errInv.textContent = 'Indica al menos 1 invitado.';
        ok = false;
      }
      if (!ok) { (!nombre ? nombreIn : inv).focus(); return; }
      if (!hasWA) return;

      const ev = ($('input[name="evento"]:checked') || {}).value || '';
      const platos = $$('input[name="plato"]:checked').map(i => i.value);
      const com = ($('#f-com').value || '').trim();
      let fechaTxt = '';
      if (fecha.value) {
        const [yy, mm, dd] = fecha.value.split('-').map(Number);
        fechaTxt = new Date(yy, mm - 1, dd).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
      }
      let msg = 'Hola, soy ' + nombre + '. Quiero cotizar un banquete' + (ev ? ' para ' + ev : '') + (fechaTxt ? ' el ' + fechaTxt : '') + (!isNaN(n) && n >= 1 ? ', para unas ' + n + ' personas' : '') + '. ';
      if (platos.length) msg += 'Me interesa: ' + platos.join(', ') + '. ';
      if (com) msg += com + (/[.!?]$/.test(com) ? ' ' : '. ');
      msg += 'Los vi en su página web.';

      const url = waUrl(msg);
      const btnTxt = $('#submitTxt'), okBox = $('#formOk'), okLink = $('#okLink');
      btnTxt.textContent = 'Abriendo WhatsApp…';
      window.open(url, '_blank', 'noopener');
      okLink.href = url;
      okBox.hidden = false;
      setTimeout(() => { btnTxt.textContent = 'Enviar mi solicitud por WhatsApp'; }, 2500);
    });
  }

  /* ---------- Botón flotante y burbuja ---------- */
  const bubble = $('#waBubble');
  let bubbleClosed = false;
  function scheduleBubble() {
    if (!bubble || !hasWA) return;
    setTimeout(() => { if (!bubbleClosed) bubble.classList.add('is-show'); }, 6000);
    setTimeout(() => bubble.classList.remove('is-show'), 11000);
  }
  const waClose = $('#waClose');
  if (waClose) waClose.addEventListener('click', () => { bubbleClosed = true; bubble.classList.remove('is-show'); });

  /* ---------- Volver arriba ---------- */
  const toTop = $('#toTop');
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));

  /* ---------- Bucle principal ---------- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(60, now - last) / 1000;
    last = now;
    sy = window.scrollY;
    y += (sy - y) * (RM ? 1 : .085);
    if (Math.abs(sy - y) < .05) y = sy;
    const v = sy - prevSy;
    prevSy = sy;
    svel += (v - svel) * .12;
    const lag = RM ? 0 : sy - y;
    if (needs || v !== 0 || Math.abs(lag) > .01) {
      updateScroll(lag);
      needs = false;
    }

    if (!RM) {
      // Anillo 3D
      if (heroVis && ringEl) {
        if (!ringPaused) angle += 10 * dt + svel * .25;
        tx = lerp(tx, FINE ? ptx : 0, .06);
        ty = lerp(ty, FINE ? pty : 0, .06);
        ringEl.style.transform = 'rotateY(' + angle.toFixed(2) + 'deg)';
        if (ringTilt) ringTilt.style.transform = 'rotateX(' + (-8 + ty).toFixed(2) + 'deg) rotateY(' + tx.toFixed(2) + 'deg)';
      }
      // Cintas
      if (cintasVis) {
        const sk = clamp(-svel * .35, -12, 12);
        rbTracks.forEach(r => {
          if (!r.half) return;
          const speed = r.half / 38 + Math.abs(svel) * 70;
          r.x += (r.dir < 0 ? -1 : 1) * speed * dt;
          if (r.dir < 0 && r.x <= -r.half) r.x += r.half;
          if (r.dir > 0 && r.x > 0) r.x -= r.half;
          r.sk = lerp(r.sk, sk * (r.dir < 0 ? 1 : -1), .1);
          r.el.style.transform = 'translate3d(' + r.x.toFixed(1) + 'px,0,0) skewX(' + r.sk.toFixed(2) + 'deg)';
        });
      }
      // Brasas del hero
      if (heroEmb && heroVis && !document.hidden) {
        heroEmb.step(hmx, hmy);
        heroEmb.draw();
      }
      // Brasas de la imagen que se abre
      if (fuegoEmb && fuegoVis && fuegoOpen && !document.hidden) {
        fuegoEmb.step(null, null);
        fuegoEmb.draw();
      }
      // Cursor
      if (haloEl) {
        hx = lerp(hx, mx, .18); hy = lerp(hy, my, .18);
        dotEl.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
        haloEl.style.transform = 'translate3d(' + hx.toFixed(1) + 'px,' + hy.toFixed(1) + 'px,0)';
      }
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Arranque ---------- */
  let resizeQueued = false;
  window.addEventListener('resize', () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      WIN.w = window.innerWidth; WIN.h = window.innerHeight;
      measure();
    });
  });
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
  requestAnimationFrame(frame);
})();
