/* =========================================================================
   ESPADIM — Notificações (toast)
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;

  function push(message, type, duration) {
    const root = document.getElementById('toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'es-toast' + (type ? ' ' + type : '');
    el.innerHTML = '<span class="es-toast-dot"></span><span>' + E.U.esc(message) + '</span>';
    root.appendChild(el);

    const remove = function () {
      el.classList.add('is-out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 240);
    };
    setTimeout(remove, duration || 3000);
    el.addEventListener('click', remove);
  }

  E.Toast = {
    success: function (msg) { push(msg, 'success', 2800); },
    error: function (msg) { push(msg, 'error', 4200); },
    info: function (msg) { push(msg, 'info', 3200); }
  };
})(window);
