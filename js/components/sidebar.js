/* =========================================================================
   ESPADIM — Sidebar (navegação lateral)
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;
  const Cards = E.Cards;

  const NAV = [
    { id: 'dashboard', label: 'Visão geral', icon: 'grid' },
    { id: 'calendar', label: 'Calendário', icon: 'calendar' },
    { id: 'studies', label: 'Estudos', icon: 'book' },
    { id: 'training', label: 'Treinamento', icon: 'dumbbell' },
    { id: 'leagues', label: 'Ligas e conquistas', icon: 'trophy' },
    { id: 'reports', label: 'Relatórios', icon: 'chart' },
    { id: 'settings', label: 'Configurações', icon: 'settings' }
  ];

  const Sidebar = {
    NAV: NAV,

    render: function () {
      const el = document.getElementById('sidebar');
      if (!el) return;
      el.innerHTML =
        '<div class="es-brand">' +
          '<span class="es-brand-mark">' + Cards.brandMark(22) + '</span>' +
          '<div>' +
            '<div class="es-brand-name">ESPADIM</div>' +
            '<div class="es-brand-tag">Centro de comando</div>' +
          '</div>' +
        '</div>' +
        '<nav class="es-nav es-scroll">' +
          '<div class="es-nav-label">Preparação</div>' +
          NAV.slice(0, 5).map(itemHTML).join('') +
          '<div class="es-nav-label">Análise</div>' +
          NAV.slice(5).map(itemHTML).join('') +
        '</nav>' +
        '<div class="es-sidebar-foot">' +
          '<a href="#/leagues" id="sideLeague" class="es-side-league"></a>' +
          '<p class="es-signature"><b>Sua preparação.</b><br>Sua evolução. Sua conquista.</p>' +
        '</div>';

      el.addEventListener('click', function (ev) {
        const link = ev.target.closest('[data-nav]');
        if (link) Sidebar.close();
      });

      Sidebar.league();
      E.State.subscribe(Sidebar.league);
      Sidebar.setActive(E.Router ? E.Router.current() : 'dashboard');
    },

    league: function () {
      const box = document.getElementById('sideLeague');
      const lg = E.State.currentLeague();
      if (box) box.innerHTML = lg ? '<i>' + Cards.medal(lg.id, 20) + '</i>Liga ' + U.esc(lg.name) : 'Definir liga';
    },

    setActive: function (route) {
      const el = document.getElementById('sidebar');
      if (!el) return;
      el.querySelectorAll('[data-nav]').forEach(function (a) {
        const active = a.getAttribute('data-nav') === route;
        a.classList.toggle('is-active', active);
        if (active) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    },

    open: function () {
      const el = document.getElementById('sidebar');
      const ov = document.getElementById('sidebarOverlay');
      if (el) el.classList.add('is-open');
      if (ov) ov.hidden = false;
      document.body.style.overflow = 'hidden';
    },

    close: function () {
      const el = document.getElementById('sidebar');
      const ov = document.getElementById('sidebarOverlay');
      if (el) el.classList.remove('is-open');
      if (ov) ov.hidden = true;
      document.body.style.overflow = '';
    },

    toggle: function () {
      const el = document.getElementById('sidebar');
      if (el && el.classList.contains('is-open')) Sidebar.close();
      else Sidebar.open();
    }
  };

  function itemHTML(item) {
    return '<a href="#/' + item.id + '" class="es-nav-item" data-nav="' + item.id + '">' +
      Cards.icon(item.icon) + '<span>' + U.esc(item.label) + '</span></a>';
  }

  E.Sidebar = Sidebar;
})(window);
