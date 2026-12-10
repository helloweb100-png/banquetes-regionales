/* ==========================================================
   Banquetes Regionales — Música de fondo
   - Intenta sonar desde que carga (pantalla de carga incluida).
   - Los navegadores bloquean el audio automático hasta que el visitante
     toca la página: en ese caso se muestra un aviso y la música arranca con
     el primer clic, toque o tecla en CUALQUIER parte de la página.
   - El botón flotante la silencia/activa. Si el visitante la silencia, solo se
     respeta durante esa visita: la próxima vez que entre vuelve a intentar sonar.
   ========================================================== */
(function () {
  'use strict';

  var audio = document.getElementById('bgm');
  var btn = document.getElementById('bgmBtn');
  var hint = document.getElementById('bgmHint');
  if (!audio || !btn) return;

  var VOLUMEN = 0.3;          // volumen de fondo (0 a 1)
  var CLAVE = 'br-musica';    // sessionStorage: 'off' si la silenció en ESTA visita
  var quiere = true;          // intención del visitante
  var pausaPorPestana = false;
  var fadeId = 0, hintId = 0;

  // La versión anterior guardaba "apagada" para siempre (localStorage): se borra.
  try { localStorage.removeItem(CLAVE); } catch (e) {}
  try { if (sessionStorage.getItem(CLAVE) === 'off') quiere = false; } catch (e) {}

  function guardar(v) { try { sessionStorage.setItem(CLAVE, v); } catch (e) {} }

  function ui(sonando) {
    btn.classList.toggle('is-on', sonando);
    btn.setAttribute('aria-pressed', sonando ? 'true' : 'false');
    var txt = sonando ? 'Silenciar música' : 'Activar música';
    btn.setAttribute('aria-label', txt);
    btn.title = txt;
  }

  // Aviso "Toca para activar la música" (solo cuando el navegador bloqueó el sonido)
  function mostrarHint() {
    if (!hint || !quiere || !audio.paused) return;
    hint.classList.add('is-show');
    clearTimeout(hintId);
    hintId = setTimeout(ocultarHint, 10000);
  }
  function ocultarHint() {
    clearTimeout(hintId);
    if (hint) hint.classList.remove('is-show');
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
      p.then(function () { ui(true); ocultarHint(); fade(VOLUMEN, 1500); })
       .catch(function () { ui(false); armarGesto(); mostrarHint(); });   // bloqueado: esperar un gesto
    } else { ui(true); ocultarHint(); fade(VOLUMEN, 1500); }
  }

  function callar() {
    ocultarHint();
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
