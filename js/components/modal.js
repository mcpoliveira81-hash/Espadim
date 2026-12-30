/* =========================================================================
   ESPADIM — Modal + confirmação de ações destrutivas
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;
  let lastFocused = null;

  function root() { return document.getElementById('modalRoot'); }

  function close() {
    const r = root();
    if (!r) return;
    r.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      try { lastFocused.focus(); } catch (e) { /* noop */ }
    }
    lastFocused = null;
  }

  /**
   * open({ title, subtitle, body, footer, onMount, width })
   * body/footer são HTML strings. Retorna o elemento do modal.
   */
  function open(opts) {
    opts = opts || {};
    lastFocused = document.activeElement;
    const r = root();
    r.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'es-modal-backdrop';
    wrap.innerHTML =
      '<div class="es-modal" role="dialog" aria-modal="true" aria-label="' + U.esc(opts.title || 'Diálogo') + '"' +
      (opts.width ? ' style="max-width:' + opts.width + '"' : '') + '>' +
        '<div class="es-modal-head">' +
          '<div>' +
            '<div class="es-modal-title">' + U.esc(opts.title || '') + '</div>' +
            (opts.subtitle ? '<div class="es-modal-sub">' + opts.subtitle + '</div>' : '') +
          '</div>' +
          '<button class="es-icon-btn" data-modal-close aria-label="Fechar">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="es-modal-body">' + (opts.body || '') + '</div>' +
        '<div class="es-modal-foot">' + (opts.footer || '') + '</div>' +
      '</div>';

    r.appendChild(wrap);
    document.body.style.overflow = 'hidden';

    wrap.addEventListener('click', function (ev) {
      if (ev.target === wrap) close();
    });
    wrap.querySelectorAll('[data-modal-close]').forEach(function (b) {
      b.addEventListener('click', close);
    });

    const escHandler = function (ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); close(); document.removeEventListener('keydown', escHandler); }
    };
    document.addEventListener('keydown', escHandler);

    if (typeof opts.onMount === 'function') opts.onMount(wrap);

    const focusTarget = wrap.querySelector('input, select, textarea, button.es-btn-primary');
    if (focusTarget) setTimeout(function () { try { focusTarget.focus(); } catch (e) {} }, 60);

    return wrap;
  }

  /** Promessa de confirmação para ações destrutivas. */
  function confirm(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      let settled = false;
      const done = function (v) { if (!settled) { settled = true; resolve(v); close(); } };

      open({
        title: opts.title || 'Confirmar ação',
        subtitle: opts.subtitle || '',
        body: '<p style="font-size:14px;color:var(--muted);line-height:1.6;margin:0 0 6px">' +
              (opts.message || 'Esta ação não pode ser desfeita.') + '</p>' +
              (opts.extra || ''),
        footer:
          '<button class="es-btn" data-act="cancel">Cancelar</button>' +
          '<button class="es-btn ' + (opts.danger === false ? 'es-btn-primary' : 'es-btn-danger') + '" data-act="ok">' +
            U.esc(opts.confirmLabel || 'Confirmar') + '</button>',
        onMount: function (wrap) {
          wrap.querySelector('[data-act="cancel"]').addEventListener('click', function () { done(false); });
          wrap.querySelector('[data-act="ok"]').addEventListener('click', function () { done(true); });
        }
      });
    });
  }

  E.Modal = { open: open, close: close, confirm: confirm };
})(window);
