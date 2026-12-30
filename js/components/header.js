/* =========================================================================
   ESPADIM — Cabeçalho superior (topbar)
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;
  const Cards = E.Cards;

  const Header = {
    render: function (meta) {
      const el = document.getElementById('topbar');
      if (!el) return;
      meta = meta || {};

      const lg = E.State.currentLeague();
      const p = E.State.db.profile;

      el.innerHTML =
        '<button class="es-burger" id="burgerBtn" aria-label="Abrir menu de navegação">' +
          '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' +
          '<path d="M4 7h16M4 12h16M4 17h16"/></svg>' +
        '</button>' +

        '<div class="min-w-0 flex-1">' +
          '<div class="es-topbar-title truncate">' + U.esc(meta.title || 'Visão geral') + '</div>' +
          (meta.subtitle ? '<div class="es-topbar-sub truncate hidden sm:block">' + U.esc(meta.subtitle) + '</div>' : '') +
        '</div>' +

        '<div class="hidden md:flex items-center gap-2">' +
          '<span class="es-chip">' + U.esc(U.fmtLong(new Date())) + '</span>' +
        '</div>' +

        '<a href="#/leagues" class="hidden sm:inline-flex" title="' +
          (lg ? 'Liga ' + U.esc(lg.name) : 'Nenhuma liga registrada') + '">' +
          (lg ? Cards.leagueBadge(lg.id, { rank: p.rank ? p.rank + 'º' : null })
              : '<span class="es-chip">Definir liga</span>') +
        '</a>' +

        '<a href="#/settings" class="flex items-center gap-2.5 pl-1" aria-label="Abrir configurações" title="Configurações">' +
          Cards.avatar('md') +
        '</a>';

      const burger = document.getElementById('burgerBtn');
      if (burger) burger.addEventListener('click', function () { E.Sidebar.toggle(); });
    }
  };

  E.Header = Header;
})(window);
