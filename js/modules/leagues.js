/* =========================================================================
   ESPADIM — Módulo: Ligas e conquistas
   Seis ligas, ordem fixa. Atualização sempre manual, com histórico.
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;
  const C = E.Cards;
  const S = E.State;

  const Leagues = {
    meta: { title: 'Ligas e conquistas', subtitle: 'Sua evolução na hierarquia' },

    render: function (view) {
      const lg = S.currentLeague();
      const p = S.db.profile;
      const history = S.db.leagues.history.slice().reverse();

      view.innerHTML =
        heroHTML(lg, p, history) +

        '<div class="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">' +
          '<div class="lg:col-span-2 min-w-0">' + ladderHTML(lg) + '</div>' +
          '<div class="min-w-0 w-full max-w-full">' + updateCardHTML(lg, p) + '</div>' +
        '</div>' +

        '<div class="mt-5">' + historyHTML(history) + '</div>';

      bind(view);
    },

    openUpdateModal: openUpdateModal
  };

  /* =========================================================================
     Identidade da liga atual
     ========================================================================= */
  function heroHTML(lg, p, history) {
    if (!lg) {
      return '<section class="es-card es-card-pad">' +
        '<div class="flex flex-col md:flex-row md:items-center gap-6 justify-between">' +
          '<div class="min-w-0">' +
            '<span class="es-eyebrow">Liga atual</span>' +
            '<h1 class="text-[26px] md:text-[30px] font-bold tracking-[-0.025em] mt-2">Nenhuma liga registrada</h1>' +
            '<p class="text-[14px] text-muted mt-1.5 max-w-[520px]">' +
              'A liga é definida por você. O ESPADIM mantém o histórico das mudanças e não promove ninguém automaticamente.</p>' +
          '</div>' +
          '<button class="es-btn es-btn-primary" data-action="update-league">Definir minha liga</button>' +
        '</div>' +
      '</section>';
    }

    const prev = S.db.leagues.history.length > 1
      ? E.leagueById(S.db.leagues.history[S.db.leagues.history.length - 2].league)
      : null;

    return '' +
      '<section class="es-card es-card-pad" style="background:var(--league-light);' +
        'border-color:color-mix(in srgb, var(--league) 34%, transparent)">' +
        '<div class="flex flex-col md:flex-row md:items-center gap-7 justify-between">' +

          '<div class="flex items-center gap-5 min-w-0">' +
            C.leagueTile(lg.id, 60) +
            '<div class="min-w-0">' +
              '<span class="es-eyebrow" style="color:var(--league-dark)">Liga atual</span>' +
              '<h1 class="text-[30px] md:text-[38px] font-bold tracking-[-0.03em] leading-none mt-1.5" ' +
                'style="color:var(--league-dark)">' + U.esc(lg.name) + '</h1>' +
              '<div class="mt-3 flex flex-wrap gap-2">' +
                (p.rank
                  ? '<span class="es-chip" style="background:#fff;color:var(--league-dark);border-color:var(--league)40">' +
                      p.rank + 'º no ranking</span>'
                  : '<span class="es-chip" style="background:#fff;color:var(--muted);border-color:var(--line)">' +
                      'Posição não registrada</span>') +
                (p.rankUpdatedAt
                  ? '<span class="es-chip" style="background:#fff;color:var(--muted);border-color:var(--line)">' +
                      'Atualizado em ' + U.esc(U.fmtMedium(p.rankUpdatedAt)) + '</span>'
                  : '') +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="flex items-center gap-4">' +
            '<div class="text-center">' +
              '<span class="es-avatar has-league es-avatar-xl">' +
                U.esc(U.initials(p.name || 'Espadim')) + '</span>' +
              '<p class="text-[11.5px] mt-2 font-medium" style="color:var(--league-dark)">Moldura da liga</p>' +
            '</div>' +
            '<div class="flex flex-col gap-2">' +
              '<button class="es-btn es-btn-sm es-btn-primary" data-action="update-league">Atualizar liga e posição</button>' +
              '<span class="text-[12px] text-center" style="color:var(--muted)">' +
                history.length + ' registro(s) no histórico</span>' +
            '</div>' +
          '</div>' +

        '</div>' +

        (p.rankNote
          ? '<p class="text-[13px] mt-5 pt-4" style="color:var(--league-dark);' +
            'border-top:1px solid color-mix(in srgb, var(--league) 22%, transparent)">' +
            U.esc(p.rankNote) + '</p>'
          : '') +
      '</section>';
  }

  /* =========================================================================
     Hierarquia das ligas
     ========================================================================= */
  function ladderHTML(current) {
    return '' +
      '<section class="es-card es-card-pad">' +
        C.sectionHead('Hierarquia de ligas', {
          sub: 'Ordem crescente — nenhuma promoção é calculada automaticamente'
        }) +
        '<div class="flex flex-col gap-2.5">' +
          E.LEAGUE_LIST.map(function (l, i) {
            const isCurrent = current && current.id === l.id;
            const reached = S.db.leagues.history.some(function (h) { return h.league === l.id; });

            return '<div class="es-league-row' + (isCurrent ? ' is-current' : '') + '">' +
              '<span class="text-[12px] font-bold tabular-nums w-4 text-muted">' + (i + 1) + '</span>' +
              C.leagueTile(l.id, 34) +
              '<div class="min-w-0 flex-1">' +
                '<div class="flex items-center gap-2 flex-wrap">' +
                  '<p class="text-[15px] font-semibold">' + U.esc(l.name) + '</p>' +
                  (isCurrent ? '<span class="es-chip" style="background:' + l.main + ';color:#fff;border-color:transparent">' +
                    'Atual</span>' : '') +
                  (!isCurrent && reached ? '<span class="es-chip es-chip-done">Alcançada</span>' : '') +
                '</div>' +
                '<p class="text-[12.5px] text-muted mt-0.5">' + leagueHint(l.id) + '</p>' +
              '</div>' +
              (isCurrent
                ? '<button class="es-btn es-btn-sm" data-action="update-league">Atualizar</button>'
                : '<span class="text-[11.5px] text-muted tabular-nums">' + l.step + 'ª</span>') +
            '</div>';
          }).join('') +
        '</div>' +
      '</section>';
  }

  function leagueHint(id) {
    const hints = {
      bronze: 'Primeiro degrau — entrada na hierarquia, em cobre.',
      prata: 'Segundo degrau — constância e método, em prata.',
      ouro: 'Terceiro degrau — excelência sustentada, em ouro.',
      diamante: 'Quarto degrau — precisão sob pressão, em azul-gelo.',
      mestre: 'Quinto degrau — domínio do programa, em violeta.',
      fenix: 'Degrau final — renascimento e resistência, em fogo.'
    };
    return hints[id] || '';
  }

  /* =========================================================================
     Cartão de atualização
     ========================================================================= */
  function updateCardHTML(lg, p) {
    return '' +
      '<section class="es-card es-card-pad h-full">' +
        C.sectionHead('Atualização manual', { sub: 'Liga, posição e observação' }) +
        '<div class="es-card p-4" style="background:var(--surface2);border:0;box-shadow:none;max-width:100%;overflow:hidden">' +
          '<div class="flex items-center gap-3 min-w-0">' +
            C.leagueTile(lg ? lg.id : null, 40) +
            '<div class="min-w-0" style="overflow-wrap:anywhere">' +
              '<p class="text-[14.5px] font-semibold truncate">' + U.esc(lg ? lg.name : 'Sem liga definida') + '</p>' +
              '<p class="text-[12.5px] text-muted tabular-nums">' + (p.rank ? p.rank + 'º no ranking' : '—') + '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<p class="text-[13px] text-muted mt-4 leading-relaxed">' +
          'O ESPADIM não calcula promoções. Você registra a mudança quando ela acontecer, ' +
          'e o histórico é preservado com data e observação.</p>' +
        '<button class="es-btn es-btn-sm es-btn-primary mt-4 w-full" data-action="update-league">' +
          (lg ? 'Atualizar registro' : 'Definir liga') + '</button>' +
      '</section>';
  }

  /* =========================================================================
     Histórico
     ========================================================================= */
  function historyHTML(history) {
    if (!history.length) {
      return '<section class="es-card es-card-pad">' +
        C.sectionHead('Histórico de ligas') +
        C.empty({
          title: 'Nenhuma alteração registrada',
          text: 'Quando você atualizar sua liga, a mudança aparecerá aqui com data e observação.',
          action: { label: 'Registrar agora', action: 'update-league' },
          actionPrimary: true
        }) +
      '</section>';
    }

    return '' +
      '<section class="es-card es-card-pad">' +
        C.sectionHead('Histórico de ligas', { sub: history.length + ' registro(s)' }) +
        '<div class="es-timeline">' +
          history.map(function (h) {
            const l = E.leagueById(h.league);
            return '<div class="es-timeline-item">' +
              '<span class="es-timeline-dot" style="border-color:' + (l ? l.main : '#A1A1AA') + '"></span>' +
              '<div class="flex items-start justify-between gap-3 flex-wrap">' +
                '<div class="min-w-0">' +
                  '<div class="flex items-center gap-2 flex-wrap">' +
                    '<p class="text-[14.5px] font-semibold">' + U.esc(l ? l.name : 'Registro') + '</p>' +
                    (h.rank ? '<span class="es-chip">' + h.rank + 'º no ranking</span>' : '') +
                    '<span class="es-chip">' + U.esc(h.date ? U.fmtMedium(h.date) : 'sem data') + '</span>' +
                  '</div>' +
                  (h.note ? '<p class="text-[13px] text-muted mt-1">' + U.esc(h.note) + '</p>' : '') +
                '</div>' +
                '<button class="es-icon-btn" data-action="del-history" data-id="' + U.esc(h.id) + '" ' +
                  'aria-label="Excluir registro do histórico" title="Excluir registro">' + C.icon('trash') + '</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</section>';
  }

  /* =========================================================================
     Modal de atualização
     ========================================================================= */
  function openUpdateModal() {
    const p = S.db.profile;
    const currentId = S.db.leagues.current;

    E.Modal.open({
      title: 'Atualizar liga e ranking',
      subtitle: 'Registro manual — nada é calculado automaticamente',
      body:
        '<div class="es-field">' +
          '<label class="es-label" for="lgSel">Liga atual</label>' +
          '<select class="es-select" id="lgSel">' +
            '<option value="">— Nenhuma liga —</option>' +
            E.LEAGUE_LIST.map(function (l) {
              return '<option value="' + l.id + '"' + (currentId === l.id ? ' selected' : '') + '>' +
                l.step + '. ' + U.esc(l.name) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div class="es-field-row two">' +
          '<div class="es-field">' +
            '<label class="es-label" for="lgRank">Posição no ranking (opcional)</label>' +
            '<input class="es-input" type="number" id="lgRank" min="1" step="1" placeholder="Ex.: 12" ' +
              'value="' + (p.rank ? U.esc(p.rank) : '') + '">' +
          '</div>' +
          '<div class="es-field">' +
            '<label class="es-label" for="lgDate">Data da atualização</label>' +
            '<input class="es-input" type="date" id="lgDate" value="' + U.today() + '">' +
          '</div>' +
        '</div>' +
        '<div class="es-field">' +
          '<label class="es-label" for="lgNote">Observação (opcional)</label>' +
          '<textarea class="es-textarea" id="lgNote" maxlength="300" placeholder="Ex.: Promoção após o ciclo de novembro">' +
            U.esc(p.rankNote) + '</textarea>' +
        '</div>' +
        '<p class="text-[12px] text-muted">A alteração é adicionada ao histórico com data e observação.</p>',
      footer:
        '<button class="es-btn" data-modal-close>Cancelar</button>' +
        '<button class="es-btn es-btn-primary" id="lgSave">Salvar registro</button>',
      onMount: function (wrap) {
        wrap.querySelector('#lgSave').addEventListener('click', function () {
          const league = wrap.querySelector('#lgSel').value || null;
          const rankRaw = wrap.querySelector('#lgRank').value;
          const date = wrap.querySelector('#lgDate').value;
          const note = wrap.querySelector('#lgNote').value.trim();

          const rank = rankRaw === '' ? null : Number(rankRaw);
          if (rank !== null && (!isFinite(rank) || rank < 1)) {
            E.Toast.error('Posição inválida.'); return;
          }

          const prevLeague = S.db.leagues.current;
          const prevRank = p.rank;

          const changed = league !== prevLeague || rank !== prevRank;

          S.db.leagues.current = league;
          p.rank = rank;
          p.rankUpdatedAt = date || U.today();
          p.rankNote = note;

          if (changed || !S.db.leagues.history.length) {
            S.db.leagues.history.push({
              id: U.uid('lg'), league: league, rank: rank,
              date: date || U.today(), note: note
            });
          } else {
            const last = S.db.leagues.history[S.db.leagues.history.length - 1];
            last.league = league; last.rank = rank;
            last.date = date || U.today(); last.note = note;
          }

          S.commit();
          E.Modal.close();
          E.Toast.success('Registro de liga atualizado.');
        });
      }
    });
  }

  /* =========================================================================
     Interações
     ========================================================================= */
  function bind(view) {
    view.addEventListener('click', function (ev) {
      const btn = ev.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');

      if (action === 'update-league') { openUpdateModal(); return; }

      if (action === 'del-history') {
        E.Modal.confirm({
          title: 'Excluir registro do histórico',
          message: 'Este registro será removido do histórico de ligas. Sua liga atual não será alterada.',
          confirmLabel: 'Excluir'
        }).then(function (ok) {
          if (!ok) return;
          S.db.leagues.history = S.db.leagues.history.filter(function (h) { return h.id !== id; });
          S.commit();
          E.Toast.info('Registro excluído.');
        });
      }
    });
  }

  E.Leagues = Leagues;
})(window);
