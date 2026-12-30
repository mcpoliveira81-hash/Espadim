/* =========================================================================
   ESPADIM — Roteador (navegação por hash, sem recarregar a aplicação)
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;

  const REGISTRY = {
    dashboard: function () { return E.Dashboard; },
    calendar: function () { return E.Calendar; },
    studies: function () { return E.Studies; },
    training: function () { return E.Training; },
    leagues: function () { return E.Leagues; },
    reports: function () { return E.Reports; },
    settings: function () { return E.Settings; }
  };

  const FALLBACK_META = {
    dashboard: { title: 'Visão geral', subtitle: 'Seu centro de comando diário' },
    calendar: { title: 'Calendário', subtitle: 'Atividades, rotina e compromissos' },
    studies: { title: 'Estudos', subtitle: 'Acompanhamento da preparação para a EsPCEx' },
    training: { title: 'Treinamento', subtitle: 'Musculação e corrida' },
    leagues: { title: 'Ligas e conquistas', subtitle: 'Sua evolução na hierarquia' },
    reports: { title: 'Relatórios', subtitle: 'Evolução com base nos seus registros' },
    settings: { title: 'Configurações', subtitle: 'Perfil, preferências e dados' }
  };

  const Router = {
    _route: 'dashboard',

    start: function () {
      window.addEventListener('hashchange', function () { Router.render(); });
      if (!location.hash || location.hash === '#/') {
        location.replace('#/dashboard');
      } else {
        Router.render();
      }
    },

    current: function () { return Router._route; },

    parse: function () {
      const raw = (location.hash || '').replace(/^#\/?/, '');
      const id = raw.split('?')[0].split('/')[0];
      return REGISTRY[id] ? id : 'dashboard';
    },

    go: function (id) {
      if (!REGISTRY[id]) id = 'dashboard';
      if (Router.parse() === id) Router.render();
      else location.hash = '#/' + id;
    },

    /* Desenha o módulo atual sem recarregar a página. */
    render: function () {
      const id = Router.parse();
      Router._route = id;
      const mod = REGISTRY[id]();
      const meta = (mod && mod.meta) || FALLBACK_META[id] || { title: 'ESPADIM', subtitle: '' };

      E.Header.render(meta);
      E.Sidebar.setActive(id);

      const view = document.getElementById('view');
      if (!view) return;

      if (!mod || typeof mod.render !== 'function') {
        view.innerHTML = '<div class="es-card es-card-pad"><p>Módulo indisponível.</p></div>';
        return;
      }

      try {
        mod.render(view);
        view.classList.remove('es-view-enter');
        void view.offsetWidth; // reinicia animação de entrada
        view.classList.add('es-view-enter');
      } catch (err) {
        console.error('[ESPADIM] Erro ao renderizar "' + id + '":', err);
        view.innerHTML =
          '<div class="es-card es-card-pad">' +
            '<h2 class="es-section-title">Não foi possível carregar esta tela</h2>' +
            '<p class="text-[13.5px] text-muted mt-1.5">Ocorreu um erro inesperado. Seus dados continuam salvos.</p>' +
            '<button class="es-btn es-btn-sm es-btn-primary mt-4" onclick="location.reload()">Recarregar</button>' +
          '</div>';
      }
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    },

    rerender: function () { Router.render(); }
  };

  E.Router = Router;
})(window);
