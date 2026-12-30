/* =========================================================================
   ESPADIM — Módulo: Relatórios
   Gráficos construídos exclusivamente sobre dados reais registrados.
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;
  const C = E.Cards;
  const S = E.State;
  const Sel = E.Select;
  const Ch = E.Charts;

  /* Estado de filtros do módulo. */
  const filters = { mode: 'weeks', weeks: 8 };

  const Reports = {
    meta: { title: 'Relatórios', subtitle: 'Evolução com base nos seus registros' },

    render: function (view) {
      const buckets = buildBuckets();
      const hasAny = hasAnyData();

      view.innerHTML =
        toolbarHTML() +

        (!hasAny
          ? '<div class="es-card es-card-pad">' +
              C.empty({
                title: 'Ainda não há dados suficientes para relatórios',
                text: 'Registre horas de estudo, treinos, corridas e simulados para visualizar sua evolução.',
                action: { label: 'Registrar estudo agora', action: 'go-studies' },
                actionPrimary: true
              }) +
            '</div>'
          : '<div class="grid grid-cols-1 xl:grid-cols-2 gap-5">' +
              chartCard('Horas de estudo', 'Por ' + (filters.mode === 'year' ? 'mês' : 'semana'),
                Ch.bar(buckets.map(function (b) {
                  return { label: b.label, value: b.studyHours, color: Ch.PALETTE.steel };
                }), { suffix: ' h', showValues: true, emptyText: 'Registre horas de estudo para gerar este gráfico.' }),
                'go-studies') +

              chartCard('Simulados', 'Evolução do aproveitamento',
                Ch.line(mockSeries(), { suffix: '%', color: Ch.PALETTE.clay,
                  emptyText: 'Registre simulados para ver a curva de aproveitamento.' }), 'go-studies') +

              chartCard('Treinos concluídos', 'Por ' + (filters.mode === 'year' ? 'mês' : 'semana'),
                Ch.bar(buckets.map(function (b) {
                  return { label: b.label, value: b.workouts, color: Ch.PALETTE.olive };
                }), { showValues: true, emptyText: 'Conclua treinos para gerar este gráfico.' }), 'go-training') +

              chartCard('Frequência de corrida', 'Sessões por ' + (filters.mode === 'year' ? 'mês' : 'semana'),
                Ch.bar(buckets.map(function (b) {
                  return { label: b.label, value: b.runs, color: Ch.PALETTE.clay };
                }), { showValues: true, emptyText: 'Registre corridas para gerar este gráfico.' }), 'go-training') +

              chartCard('Consistência semanal', 'Dias com ao menos um registro (%)',
                Ch.bar(buckets.map(function (b) {
                  return { label: b.label, value: b.consistency, color: b.consistency >= 70 ? Ch.PALETTE.olive : Ch.PALETTE.steel };
                }), { suffix: '%', showValues: true, emptyText: 'Registre suas atividades para medir a consistência.' })) +

              leagueReportHTML() +
            '</div>');

      bind(view);
    }
  };

  /* =========================================================================
     Filtros
     ========================================================================= */
  function toolbarHTML() {
    const year = S.db.settings.referenceYear;
    const items = [
      { id: '4', label: '4 semanas' },
      { id: '8', label: '8 semanas' },
      { id: '12', label: '12 semanas' },
      { id: 'year', label: 'Ano ' + year }
    ];
    const active = filters.mode === 'year' ? 'year' : String(filters.weeks);

    return '' +
      '<div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">' +
        '<div>' +
          '<h1 class="text-[26px] md:text-[30px] font-bold tracking-[-0.025em]">Relatórios</h1>' +
          '<p class="text-[13.5px] text-muted mt-1">Dados reais dos seus registros — nenhum número estimado.</p>' +
        '</div>' +
        '<div class="flex items-center gap-2 flex-wrap">' +
          C.segmented(items, active, 'report-filter') +
          '<a href="#/studies" class="es-btn es-btn-sm">Registrar dados</a>' +
        '</div>' +
      '</div>';
  }

  function chartCard(title, sub, chartHTML, action) {
    return '<section class="es-card es-card-pad">' +
      C.sectionHead(title, {
        sub: sub,
        action: action ? '<button class="es-btn es-btn-xs" data-action="' + action + '">Abrir módulo</button>' : ''
      }) +
      chartHTML +
    '</section>';
  }

  function leagueReportHTML() {
    const history = S.db.leagues.history.slice().reverse();

    const body = history.length
      ? '<div class="es-timeline">' + history.map(function (h) {
          const l = E.leagueById(h.league);
          return '<div class="es-timeline-item">' +
            '<span class="es-timeline-dot" style="border-color:' + (l ? l.main : '#A1A1AA') + '"></span>' +
            '<div class="flex items-center gap-2 flex-wrap">' +
              '<p class="text-[14px] font-semibold">' + U.esc(l ? l.name : 'Sem liga') + '</p>' +
              (h.rank ? '<span class="es-chip">' + h.rank + 'º</span>' : '') +
              '<span class="es-chip">' + U.esc(h.date ? U.fmtMedium(h.date) : '—') + '</span>' +
            '</div>' +
            (h.note ? '<p class="text-[12.5px] text-muted mt-0.5">' + U.esc(h.note) + '</p>' : '') +
          '</div>';
        }).join('') + '</div>'
      : '<p class="text-[13px] text-muted">Nenhuma alteração de liga registrada.</p>';

    return '<section class="es-card es-card-pad">' +
      C.sectionHead('Histórico de ligas', {
        sub: 'Todas as alterações registradas',
        action: '<button class="es-btn es-btn-xs" data-action="go-leagues">Abrir módulo</button>'
      }) + body + '</section>';
  }

  /* =========================================================================
     Séries de dados
     ========================================================================= */
  function buildBuckets() {
    const out = [];

    if (filters.mode === 'year') {
      const year = S.db.settings.referenceYear;
      for (let m = 0; m < 12; m++) {
        const start = new Date(year, m, 1);
        const end = new Date(year, m + 1, 0);
        out.push(bucket(U.MESES_CURTOS[m], U.toISO(start), U.toISO(end)));
      }
      return out;
    }

    const n = filters.weeks;
    for (let i = n - 1; i >= 0; i--) {
      const ref = U.addDays(new Date(), -7 * i);
      const w = Sel.weekRange(ref);
      out.push(bucket(U.fmtDayMonth(U.parseISO(w.start)), w.start, w.end));
    }
    return out;
  }

  function bucket(label, startISO, endISO) {
    const logs = S.db.studyLogs.filter(function (l) { return U.inRange(l.date, startISO, endISO); });
    const workouts = S.db.workouts.filter(function (w) {
      return w.status === 'done' && U.inRange(w.date, startISO, endISO);
    });
    const runs = S.db.runs.filter(function (r) { return U.inRange(r.date, startISO, endISO); });

    /* Dias disponíveis no período (não conta dias futuros). */
    const today = U.today();
    const realEnd = endISO < today ? endISO : today;
    const totalDays = Math.max(1, U.daysBetween(startISO, realEnd) + 1);

    const hitDays = {};
    logs.forEach(function (l) { if (l.hours > 0) hitDays[l.date] = 1; });
    workouts.forEach(function (w) { hitDays[w.date] = 1; });
    runs.forEach(function (r) { hitDays[r.date] = 1; });
    S.db.events.forEach(function (ev) {
      Object.keys(ev.done).forEach(function (d) {
        if (ev.done[d] && U.inRange(d, startISO, endISO)) hitDays[d] = 1;
      });
    });
    S.db.sleep.forEach(function (s) {
      if (U.inRange(s.date, startISO, endISO) && (s.bed || s.wake)) hitDays[s.date] = 1;
    });

    return {
      label: label,
      start: startISO,
      end: endISO,
      studyHours: U.round(U.sum(logs, function (l) { return l.hours; }), 1),
      workouts: workouts.length,
      runs: runs.length,
      consistency: Math.round((Object.keys(hitDays).length / totalDays) * 100)
    };
  }

  function mockSeries() {
    const list = Sel.mocksSorted().slice().reverse();
    let filtered = list;

    if (filters.mode === 'year') {
      const year = S.db.settings.referenceYear;
      filtered = list.filter(function (m) { return m.date.slice(0, 4) === String(year); });
    } else {
      const from = U.toISO(U.addDays(new Date(), -7 * filters.weeks));
      filtered = list.filter(function (m) { return m.date >= from; });
    }

    return filtered.map(function (m) {
      return {
        label: U.fmtDayMonth(U.parseISO(m.date)),
        value: m.percent !== null ? m.percent : U.num(m.score)
      };
    });
  }

  function hasAnyData() {
    return S.db.studyLogs.length > 0 || S.db.workouts.length > 0 ||
      S.db.runs.length > 0 || S.db.mockTests.length > 0;
  }

  /* =========================================================================
     Interações
     ========================================================================= */
  function bind(view) {
    view.addEventListener('click', function (ev) {
      const btn = ev.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');

      if (action === 'report-filter') {
        const value = btn.getAttribute('data-value');
        if (value === 'year') filters.mode = 'year';
        else { filters.mode = 'weeks'; filters.weeks = Number(value); }
        S.commit();
        return;
      }

      const nav = {
        'go-studies': 'studies',
        'go-training': 'training',
        'go-leagues': 'leagues'
      };
      if (nav[action]) E.Router.go(nav[action]);
    });
  }

  E.Reports = Reports;
})(window);
