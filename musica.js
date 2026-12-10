/* ==========================================================
   Banquetes Regionales — Música de fondo
   - Intenta sonar al cargar; si el navegador lo bloquea (lo normal),
     arranca en la primera interacción del visitante (clic, toque o tecla).
   - El botón flotante la silencia/activa y recuerda la elección.
   ========================================================== */
(function () {
  'use strict';

  var audio = document.getElementById('bgm');
  var btn = document.getElementById('bgmBtn');
  if (!audio || !btn) return;

  var VOLUMEN = 0.3;          // volumen de fondo (0 a 1)
  var CLAVE = 'br-musica';    // localStorage: 'off' si el visitante la silenció
  var quiere = true;          // intención del visitante
  var pausaPorPestana = false;
  var fadeId = 0;

  try { if (localStorage.getItem(CLAVE) === 'off') quiere = false; } catch (e) {}

  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) {} }

  function ui(sonando) {
    btn.classList.toggle('is-on', sonando);
    btn.setAttribute('aria-pressed', sonando ? 'true' : 'false');
    var txt = sonando ? 'Silenciar música' : 'Activar música';
    btn.setAttribute('aria-label', txt);
    btn.title = txt;
  }

  // Sube o baja el volumen suavemente (evita saltos bruscos)
  function fade(hasta, ms, fin) {
    clearInterval(fadeId);
    var desde = audio.volume, pasos = Math.max(1, Math.round(ms / 50)), n = 0;
    fadeId = setInterval(function () {
      n++;
      audio.volume = Math.min(1, Math.max(0, desde + (hasta - desde) * (n / pasos)));
      if (n >= pasos) { clearInterval(fadeId); if (fin) fin(); }
    }, 50);
  }

  function sonar() {
    audio.volume = 0;
    var p = audio.play();
    if (p && p.then) {
      p.then(function () { ui(true); fade(VOLUMEN, 1500); })
       .catch(function () { ui(false); armarGesto(); });   // bloqueado: esperar un gesto
    } else { ui(true); fade(VOLUMEN, 1500); }
  }

  function callar() {
    fade(0, 400, function () { audio.pause(); });
    ui(false);
  }

  // Primera interacción del visitante → arranca (solo si no la silenció)
  var eventos = ['pointerdown', 'mousedown', 'pointerup', 'click', 'keydown', 'touchend'];
  function alGesto(e) {
    if (btn.contains(e.target)) return;   // el botón se encarga solo
    if (!quiere || !audio.paused) { desarmarGesto(); return; }
    desarmarGesto();
    sonar();
  }
  function armarGesto() { eventos.forEach(function (ev) { document.addEventListener(ev, alGesto, true); }); }
  function desarmarGesto() { eventos.forEach(function (ev) { document.removeEventListener(ev, alGesto, true); }); }

  btn.addEventListener('click', function () {
    desarmarGesto();
    if (audio.paused) { quiere = true; guardar('on'); sonar(); }
    else { quiere = false; guardar('off'); callar(); }
  });

  // Si cambia de pestaña o minimiza, pausa; al volver, retoma
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (!audio.paused) { pausaPorPestana = true; audio.pause(); }
    } else if (pausaPorPestana) {
      pausaPorPestana = false;
      if (quiere) audio.play().catch(function () {});
    }
  });

  ui(false);
  if (quiere) { sonar(); }   // intenta sonar ya; si no puede, queda esperando el primer gesto
})();
