/* =========================================================================
   ESPADIM — Inicialização da aplicação
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;

  function boot() {
    /* 1. Carrega dados persistidos (ou cria o estado inicial). */
    E.State.init();

    /* 2. Monta a navegação. */
    E.Sidebar.render();

    /* 3. Sobe o roteador e desenha o primeiro módulo. */
    E.Router.start();

    /* 4. Fecha o menu mobile ao clicar fora. */
    const overlay = document.getElementById('sidebarOverlay');
    if (overlay) {
      overlay.addEventListener('click', function () { E.Sidebar.close(); });
    }

    /* 5. Fecha o menu ao redimensionar para desktop. */
    let resizeTimer;
    global.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (global.innerWidth >= 1024) E.Sidebar.close();
      }, 150);
    });

    /* 6. Salva automaticamente ao sair da página. */
    global.addEventListener('beforeunload', function () {
      E.Storage.write(E.State.db);
    });

    /* 7. Exposição de apoio para depuração. */
    global.ESPADIM_DEBUG = {
      export: function () { return E.Storage.exportJSON(E.State.db); },
      usage: function () { return E.Storage.usage(); },
      reset: function () { E.Storage.clear(); E.State.init(); E.Router.rerender(); }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
