/* =========================================================================
   ESPADIM — Módulo: Calendário
   Quatro visualizações (semana, mês, ano, dia) sobre a mesma base de eventos.
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;
  const C = E.Cards;
  const S = E.State;
  const Sel = E.Select;

  const VIEWS = [
    { id: 'week', label: 'Semana' },
    { id: 'month', label: 'Mês' },
    { id: 'year', label: 'Ano' },
    { id: 'day', label: 'Dia' }
  ];

  /* Estado de navegação do módulo (persiste entre renderizações). */
  const cal = {
    view: 'week',
    anchor: new Date(),
    history: false
  };

  const Calendar = {
    meta: { title: 'Calendário', subtitle: 'Atividades, rotina e compromissos' },

    init: function () {
      cal.view = S.db.settings.defaultCalendarView || 'week';
    },

    render: function (view) {
      if (!cal.initialized) {
        cal.view = S.db.settings.defaultCalendarView || 'week';
        cal.initialized = true;
      }

      view.innerHTML =
        toolbarHTML() +
        (cal.history ? historyHTML() : bodyHTML()) +
        (cal.history ? '' : pendingBannerHTML());

      bind(view);
    },

    openEventModal: openEventModal,
    openRescheduleModal: openRescheduleModal
  };

  /* =========================================================================
     Barra de ferramentas
     ========================================================================= */
  function toolbarHTML() {
    const title = cal.view === 'year'
      ? cal.anchor.getFullYear()
      : cal.view === 'month'
        ? U.MESES[cal.anchor.getMonth()] + ' de ' + cal.anchor.getFullYear()
        : cal.view === 'day'
          ? U.fmtLong(cal.anchor)
          : 'Semana de ' + U.fmtDayMonth(U.startOfWeek(cal.anchor, S.db.settings.weekStart)) +
            ' – ' + U.fmtDayMonth(U.endOfWeek(cal.anchor, S.db.settings.weekStart));

    return '' +
      '<div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">' +
        '<div class="min-w-0">' +
          '<h1 class="text-[24px] md:text-[28px] font-bold tracking-[-0.025em] leading-tight truncate">' +
            U.esc(title) + '</h1>' +
          '<div class="mt-2.5 flex items-center gap-2 flex-wrap">' +
            C.segmented(VIEWS, cal.history ? null : cal.view, 'cal-view') +
            '<button class="es-btn es-btn-sm ' + (cal.history ? 'es-btn-primary' : '') + '" data-action="cal-history">' +
              C.icon('history') + (cal.history ? 'Voltar' : 'Histórico') + '</button>' +
          '</div>' +
        '</div>' +

        '<div class="flex items-center gap-2 flex-wrap">' +
          '<button class="es-icon-btn" data-action="cal-prev" aria-label="Período anterior">' + C.icon('chevronLeft') + '</button>' +
          '<button class="es-btn es-btn-sm" data-action="cal-today">Hoje</button>' +
          '<button class="es-icon-btn" data-action="cal-next" aria-label="Próximo período">' + C.icon('chevronRight') + '</button>' +
          '<button class="es-btn es-btn-sm es-btn-primary" data-action="cal-new">' + C.icon('plus') + 'Nova atividade</button>' +
        '</div>' +
      '</div>';
  }

  function bodyHTML() {
    if (cal.view === 'month') return monthHTML();
    if (cal.view === 'year') return yearHTML();
    if (cal.view === 'day') return dayHTML();
    return weekHTML();
  }

  /* =========================================================================
     Sugestão de reagendamento (somente eventos flexíveis pendentes)
     ========================================================================= */
  function pendingBannerHTML() {
    const today = U.today();
    const stale = [];

    S.db.events.forEach(function (ev) {
      if (ev.fixed) return;                       // eventos fixos nunca são sugeridos
      if (ev.repeat !== 'none') return;           // recorrências não envelhecem
      if (ev.date >= today) return;
      if (ev.done[ev.date]) return;
      stale.push(ev);
    });

    if (!stale.length) return '';

    return '' +
      '<div class="es-card es-card-pad mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3" ' +
        'style="border-color:rgba(198,139,107,.45);background:#FDF8F5">' +
        '<div class="min-w-0">' +
          '<p class="text-[14px] font-semibold">' + stale.length + ' atividade' +
            (stale.length > 1 ? 's' : '') + ' pendente' + (stale.length > 1 ? 's' : '') +
            ' de dias anteriores</p>' +
          '<p class="text-[12.5px] text-muted mt-0.5">Eventos flexíveis podem ser reagendados para hoje. ' +
            'Eventos fixos permanecem onde estão.</p>' +
        '</div>' +
        '<div class="flex gap-2 shrink-0">' +
          '<button class="es-btn es-btn-sm" data-action="requery-later">Reagendar para depois</button>' +
          '<button class="es-btn es-btn-sm es-btn-primary" data-action="requery-today">Trazer para hoje</button>' +
        '</div>' +
      '</div>';
  }

  /* =========================================================================
     Visualização semanal (principal)
     ========================================================================= */
  function weekHTML() {
    const ws = S.db.settings.weekStart;
    const days = U.weekDays(cal.anchor, ws);
    const today = U.today();

    const head = days.map(function (d) {
      return '<div class="es-cal-head hidden lg:block">' + U.DIAS_CURTOS[d.getDay()] + '</div>';
    }).join('');

    const cells = days.map(function (d) {
      const iso = U.toISO(d);
      const items = Sel.occurrencesOn(iso);
      const isToday = iso === today;

      return '' +
        '<div class="es-cal-day' + (isToday ? ' is-today' : '') + '" style="min-height:150px">' +
          '<div class="flex items-center justify-between gap-1 mb-1">' +
            '<span class="es-cal-daynum">' + d.getDate() + '</span>' +
            '<span class="lg:hidden text-[10.5px] font-semibold uppercase tracking-wider text-muted">' +
              U.DIAS_CURTOS[d.getDay()] + '</span>' +
            '<button class="es-icon-btn" style="width:24px;height:24px" data-action="cal-new" data-date="' + iso + '" ' +
              'aria-label="Adicionar atividade em ' + U.esc(U.fmtMedium(iso)) + '">' + C.icon('plus') + '</button>' +
          '</div>' +
          '<div class="flex flex-col gap-1">' +
            (items.length
              ? items.slice(0, 5).map(function (ev) { return eventChip(ev); }).join('') +
                (items.length > 5
                  ? '<button class="text-[10.5px] text-muted text-left px-1 hover:text-ink" data-action="cal-day" data-date="' +
                    iso + '">+ ' + (items.length - 5) + ' mais</button>'
                  : '')
              : '<span class="text-[10.5px] text-muted opacity-60 px-1 py-1">—</span>') +
          '</div>' +
        '</div>';
    }).join('');

    return '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2">' + head + cells + '</div>';
  }

  function eventChip(ev) {
    return '<button class="es-cal-ev es-ev-cat-' + U.esc(ev.category) + (ev.isDone ? ' is-done' : '') + '" ' +
      'data-action="edit-occ" data-id="' + ev.id + '" data-date="' + ev.occurrenceDate + '" ' +
      'title="' + U.esc((ev.time ? ev.time + ' — ' : '') + ev.title) + '">' +
      (ev.time ? '<b>' + U.esc(ev.time) + '</b> ' : '') + U.esc(ev.title) + '</button>';
  }

  /* =========================================================================
     Visualização mensal
     ========================================================================= */
  function monthHTML() {
    const first = new Date(cal.anchor.getFullYear(), cal.anchor.getMonth(), 1);
    const ws = S.db.settings.weekStart;
    const gridStart = U.startOfWeek(first, ws);
    const today = U.today();

    let cells = '';
    for (let i = 0; i < 42; i++) {
      const d = U.addDays(gridStart, i);
      const iso = U.toISO(d);
      const outside = d.getMonth() !== cal.anchor.getMonth();
      const items = Sel.occurrencesOn(iso);

      cells += '' +
        '<div class="es-cal-day' + (outside ? ' is-outside' : '') + (iso === today ? ' is-today' : '') + '" ' +
          'data-action="cal-day" data-date="' + iso + '" role="button" tabindex="0" ' +
          'aria-label="' + U.esc(U.fmtLong(d)) + '">' +
          '<div class="flex items-center justify-between">' +
            '<span class="es-cal-daynum">' + d.getDate() + '</span>' +
            (items.length ? '<span class="text-[9.5px] text-muted tabular-nums">' + items.length + '</span>' : '') +
          '</div>' +
          '<div class="flex flex-col gap-1 overflow-hidden">' +
            items.slice(0, 3).map(function (ev) { return eventChip(ev); }).join('') +
            (items.length > 3 ? '<span class="text-[10px] text-muted px-1">+' + (items.length - 3) + '</span>' : '') +
          '</div>' +
        '</div>';
    }

    const head = U.DIAS_CURTOS.slice(ws).concat(U.DIAS_CURTOS.slice(0, ws))
      .map(function (n) { return '<div class="es-cal-head">' + n + '</div>'; }).join('');

    return '<div class="es-cal-grid">' + head + cells + '</div>';
  }

  /* =========================================================================
     Visualização anual
     ========================================================================= */
  function yearHTML() {
    const year = cal.anchor.getFullYear();
    const today = U.today();
    const ws = S.db.settings.weekStart;

    const months = U.MESES.map(function (name, m) {
      const first = new Date(year, m, 1);
      const gridStart = U.startOfWeek(first, ws);
      let days = '';
      let withEvents = 0;

      for (let i = 0; i < 42; i++) {
        const d = U.addDays(gridStart, i);
        const iso = U.toISO(d);
        const outside = d.getMonth() !== m;
        const has = Sel.occurrencesOn(iso).length > 0;
        if (has && !outside) withEvents++;

        days += '<button ' +
          'class="rounded-md text-[10.5px] leading-none py-1 tabular-nums transition-colors ' +
          (outside ? 'text-transparent pointer-events-none' : 'hover:bg-surface2') + '" ' +
          'data-action="cal-day" data-date="' + iso + '" ' +
          'style="' +
            (iso === today ? 'background:var(--league);color:#fff;font-weight:700;' : '') +
            (has && iso !== today ? 'background:var(--league-light);color:var(--league-dark);font-weight:600;' : '') +
          '">' + d.getDate() + '</button>';
      }

      return '' +
        '<article class="es-card p-4">' +
          '<div class="flex items-center justify-between mb-2.5">' +
            '<button class="text-[13.5px] font-semibold hover:text-steel" data-action="cal-month" data-month="' + m + '">' +
              name + '</button>' +
            '<span class="text-[10.5px] text-muted">' + (withEvents ? withEvents + ' dias' : '') + '</span>' +
          '</div>' +
          '<div class="grid grid-cols-7 gap-0.5 text-center">' +
            U.DIAS_CURTOS.slice(ws).concat(U.DIAS_CURTOS.slice(0, ws)).map(function (n) {
              return '<span class="text-[9px] text-muted uppercase">' + n.charAt(0) + '</span>';
            }).join('') +
            days +
          '</div>' +
        '</article>';
    }).join('');

    return '<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">' + months + '</div>';
  }

  /* =========================================================================
     Visualização diária
     ========================================================================= */
  function dayHTML() {
    const iso = U.toISO(cal.anchor);
    const items = Sel.occurrencesOn(iso);

    if (!items.length) {
      return '<div class="es-card es-card-pad">' +
        C.empty({
          title: 'Nenhuma atividade em ' + U.fmtMedium(iso),
          text: 'Adicione atividades para montar a rotina deste dia.',
          action: { label: 'Adicionar atividade', action: 'cal-new' }
        }) + '</div>';
    }

    return '<div class="es-card es-card-pad">' +
      C.sectionHead('Atividades do dia', {
        sub: U.fmtLong(iso),
        action: '<button class="es-btn es-btn-sm es-btn-primary" data-action="cal-new" data-date="' + iso + '">' +
          C.icon('plus') + 'Nova</button>'
      }) +
      '<div>' + items.map(function (ev, i) { return dayRow(ev, i, items.length); }).join('') + '</div>' +
    '</div>';
  }

  function dayRow(ev, index, total) {
    return '' +
      '<div class="flex items-center gap-3 py-3 border-b border-line last:border-0">' +
        '<div class="w-[52px] shrink-0">' +
          '<div class="text-[13.5px] font-semibold tabular-nums ' + (ev.isDone ? 'text-olive' : '') + '">' +
            U.esc(ev.time || '—') + '</div>' +
        '</div>' +
        '<div class="min-w-0 flex-1">' +
          '<p class="text-[14px] font-medium truncate' + (ev.isDone ? ' line-through opacity-60' : '') + '">' +
            U.esc(ev.title) + '</p>' +
          '<div class="mt-1 flex flex-wrap gap-1.5">' +
            '<span class="es-chip">' + U.esc(U.categoryLabel(ev.category)) + '</span>' +
            (ev.repeat !== 'none' ? '<span class="es-chip">' + U.esc(U.repeatLabel(ev.repeat)) + '</span>' : '') +
            (ev.fixed ? '<span class="es-chip es-chip-clay">Fixo</span>' : '') +
            (ev.isDone ? '<span class="es-chip es-chip-done">Concluída</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="es-row-actions">' +
          '<button class="es-icon-btn" data-action="move-up" data-id="' + ev.id + '" data-date="' + ev.occurrenceDate + '" ' +
            'aria-label="Mover para cima" title="Mover para cima"' + (index === 0 ? ' disabled' : '') + '>' + C.icon('up') + '</button>' +
          '<button class="es-icon-btn" data-action="move-down" data-id="' + ev.id + '" data-date="' + ev.occurrenceDate + '" ' +
            'aria-label="Mover para baixo" title="Mover para baixo"' + (index === total - 1 ? ' disabled' : '') + '>' + C.icon('down') + '</button>' +
          '<button class="es-icon-btn" data-action="toggle-occ" data-id="' + ev.id + '" data-date="' + ev.occurrenceDate + '" ' +
            'aria-label="Concluir" title="Concluir"' + (ev.isDone ? ' style="color:var(--olive);border-color:rgba(123,142,78,.4)"' : '') + '>' +
            C.icon('check') + '</button>' +
          '<button class="es-icon-btn" data-action="edit-occ" data-id="' + ev.id + '" data-date="' + ev.occurrenceDate + '" ' +
            'aria-label="Editar" title="Editar">' + C.icon('edit') + '</button>' +
        '</div>' +
      '</div>';
  }

  /* =========================================================================
     Histórico
     ========================================================================= */
  function historyHTML() {
    const today = U.today();
    const from = U.toISO(U.addDays(new Date(), -60));
    const list = Sel.eventsBetween(from, U.toISO(U.addDays(new Date(), -1)));

    if (!list.length) {
      return '<div class="es-card es-card-pad">' +
        C.empty({
          title: 'Nenhum histórico nos últimos 60 dias',
          text: 'As atividades concluídas e pendentes aparecerão aqui.'
        }) + '</div>';
    }

    const byDate = {};
    list.forEach(function (ev) {
      (byDate[ev.occurrenceDate] = byDate[ev.occurrenceDate] || []).push(ev);
    });

    const dates = Object.keys(byDate).sort().reverse();

    return '<div class="es-card es-card-pad">' +
      C.sectionHead('Histórico de atividades', { sub: 'Últimos 60 dias' }) +
      '<div class="flex flex-col gap-5">' +
        dates.map(function (iso) {
          const items = byDate[iso];
          const done = items.filter(function (i) { return i.isDone; }).length;
          return '<div>' +
            '<div class="flex items-center justify-between mb-1.5">' +
              '<p class="text-[13.5px] font-semibold">' + U.esc(U.fmtLong(iso)) + '</p>' +
              '<span class="es-chip">' + done + '/' + items.length + ' concluídas</span>' +
            '</div>' +
            items.map(function (ev) {
              return '<div class="flex items-center gap-3 py-2 border-b border-line last:border-0">' +
                '<span class="w-[46px] text-[13px] tabular-nums text-muted">' + U.esc(ev.time || '—') + '</span>' +
                '<span class="flex-1 text-[13.5px] truncate' + (ev.isDone ? ' line-through opacity-60' : '') + '">' +
                  U.esc(ev.title) + '</span>' +
                '<span class="es-chip">' + U.esc(U.categoryLabel(ev.category)) + '</span>' +
                '<button class="es-icon-btn" data-action="edit-occ" data-id="' + ev.id + '" data-date="' + ev.occurrenceDate + '" ' +
                  'aria-label="Editar">' + C.icon('edit') + '</button>' +
              '</div>';
            }).join('') +
          '</div>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  /* =========================================================================
     Modal de atividade (criar / editar)
     ========================================================================= */
  function openEventModal(opts) {
    opts = opts || {};
    const isNew = !opts.id;
    const existing = isNew ? null : S.db.events.find(function (e) { return e.id === opts.id; });
    if (!isNew && !existing) { E.Toast.error('Atividade não encontrada.'); return; }

    const base = existing || {
      title: '',
      date: opts.date || U.today(),
      time: '',
      category: 'estudos',
      repeat: 'none',
      fixed: false
    };

    const categoryOpts = U.CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '"' + (base.category === c.id ? ' selected' : '') + '>' + U.esc(c.label) + '</option>';
    }).join('');

    const repeatOpts = U.REPEATS.map(function (r) {
      return '<option value="' + r.id + '"' + (base.repeat === r.id ? ' selected' : '') + '>' + U.esc(r.label) + '</option>';
    }).join('');

    E.Modal.open({
      title: isNew ? 'Nova atividade' : 'Editar atividade',
      subtitle: isNew ? 'A atividade aparece automaticamente no dashboard' : 'Alterações valem para o registro',
      body:
        '<div class="es-field">' +
          '<label class="es-label" for="evTitle">Nome</label>' +
          '<input class="es-input" id="evTitle" maxlength="120" placeholder="Ex.: Revisão de matemática" ' +
            'value="' + U.esc(base.title) + '">' +
        '</div>' +
        '<div class="es-field-row two">' +
          '<div class="es-field">' +
            '<label class="es-label" for="evDate">' + (base.repeat !== 'none' ? 'A partir de' : 'Data') + '</label>' +
            '<input class="es-input" type="date" id="evDate" value="' + U.esc(base.date) + '">' +
          '</div>' +
          '<div class="es-field">' +
            '<label class="es-label" for="evTime">Horário (opcional)</label>' +
            '<input class="es-input" type="time" id="evTime" value="' + U.esc(base.time) + '">' +
          '</div>' +
        '</div>' +
        '<div class="es-field-row two">' +
          '<div class="es-field">' +
            '<label class="es-label" for="evCat">Categoria</label>' +
            '<select class="es-select" id="evCat">' + categoryOpts + '</select>' +
          '</div>' +
          '<div class="es-field">' +
            '<label class="es-label" for="evRepeat">Recorrência</label>' +
            '<select class="es-select" id="evRepeat">' + repeatOpts + '</select>' +
          '</div>' +
        '</div>' +
        '<div class="es-field">' +
          '<label class="es-check">' +
            '<input type="checkbox" id="evFixed"' + (base.fixed ? ' checked' : '') + '>' +
            '<span>Evento fixo — não sugerir reagendamento automático</span>' +
          '</label>' +
        '</div>',
      footer:
        (isNew ? '' : '<button class="es-btn es-btn-danger" id="evDelete" style="margin-right:auto">Excluir</button>') +
        '<button class="es-btn" data-modal-close>Cancelar</button>' +
        '<button class="es-btn es-btn-primary" id="evSave">Salvar</button>',
      onMount: function (wrap) {
        wrap.querySelector('#evSave').addEventListener('click', function () {
          const title = wrap.querySelector('#evTitle').value.trim();
          const date = wrap.querySelector('#evDate').value;
          const time = wrap.querySelector('#evTime').value;
          const category = wrap.querySelector('#evCat').value;
          const repeat = wrap.querySelector('#evRepeat').value;
          const fixed = wrap.querySelector('#evFixed').checked;

          if (!title) { E.Toast.error('Informe o nome da atividade.'); return; }
          if (!date) { E.Toast.error('Informe a data da atividade.'); return; }

          if (isNew) {
            S.db.events.push({
              id: U.uid('ev'), title: title, date: date, time: time, category: category,
              repeat: repeat, fixed: fixed, order: nextOrder(date), done: {}, skipped: []
            });
          } else {
            existing.title = title;
            existing.date = date;
            existing.time = time;
            existing.category = category;
            existing.repeat = repeat;
            existing.fixed = fixed;
          }

          S.commit();
          E.Modal.close();
          E.Toast.success(isNew ? 'Atividade criada.' : 'Atividade atualizada.');
        });

        const del = wrap.querySelector('#evDelete');
        if (del) {
          del.addEventListener('click', function () {
            E.Modal.confirm({
              title: 'Excluir atividade',
              message: 'A atividade “' + existing.title + '” será removida, incluindo suas recorrências e conclusões. Esta ação não pode ser desfeita.',
              confirmLabel: 'Excluir'
            }).then(function (ok) {
              if (!ok) return;
              S.db.events = S.db.events.filter(function (e) { return e.id !== existing.id; });
              S.commit();
              E.Modal.close();
              E.Toast.info('Atividade excluída.');
            });
          });
        }
      }
    });
  }

  /* =========================================================================
     Reagendar ocorrência
     ========================================================================= */
  function openRescheduleModal(id, date) {
    const ev = S.db.events.find(function (e) { return e.id === id; });
    if (!ev) { E.Toast.error('Atividade não encontrada.'); return; }

    const isRecurring = ev.repeat !== 'none';
    const newDate = U.toISO(U.addDays(date, 1));

    E.Modal.open({
      title: 'Reagendar atividade',
      subtitle: U.esc(ev.title),
      body:
        '<div class="es-field">' +
          '<label class="es-label" for="rsDate">Nova data</label>' +
          '<input class="es-input" type="date" id="rsDate" value="' + newDate + '">' +
        '</div>' +
        '<p class="text-[12.5px] text-muted leading-relaxed">' +
          (isRecurring
            ? 'Esta é uma atividade recorrente: apenas esta ocorrência será movida. As demais continuam na série.'
            : 'A atividade será movida para a nova data.') +
        '</p>',
      footer:
        '<button class="es-btn" data-modal-close>Cancelar</button>' +
        '<button class="es-btn es-btn-primary" id="rsSave">Reagendar</button>',
      onMount: function (wrap) {
        wrap.querySelector('#rsSave').addEventListener('click', function () {
          const target = wrap.querySelector('#rsDate').value;
          if (!target) { E.Toast.error('Escolha uma data.'); return; }

          if (isRecurring) {
            if (ev.skipped.indexOf(date) < 0) ev.skipped.push(date);
            S.db.events.push({
              id: U.uid('ev'), title: ev.title, date: target, time: ev.time, category: ev.category,
              repeat: 'none', fixed: ev.fixed, order: ev.order, done: {}, skipped: []
            });
          } else {
            if (ev.done[date]) { delete ev.done[target]; delete ev.done[date]; }
            ev.date = target;
          }

          S.commit();
          E.Modal.close();
          E.Toast.success('Atividade reagendada para ' + U.fmtMedium(target) + '.');
        });
      }
    });
  }

  /* =========================================================================
     Ações auxiliares
     ========================================================================= */
  function nextOrder(date) {
    const items = Sel.occurrencesOn(date);
    if (!items.length) return 0;
    return Math.max.apply(null, items.map(function (i) { return i.order; })) + 1;
  }

  function toggleOcc(id, date) {
    const ev = S.db.events.find(function (e) { return e.id === id; });
    if (!ev) return;
    if (ev.done[date]) delete ev.done[date];
    else ev.done[date] = true;
    S.commit();
  }

  function moveOcc(id, date, dir) {
    const items = Sel.occurrencesOn(date);
    const i = items.findIndex(function (x) { return x.id === id; });
    const j = i + dir;
    if (i < 0 || j < 0 || j >= items.length) return;

    const a = items[i], b = items[j];
    const evA = S.db.events.find(function (e) { return e.id === a.id; });
    const evB = S.db.events.find(function (e) { return e.id === b.id; });
    if (!evA || !evB) return;

    const tmp = evA.order;
    evA.order = evB.order;
    evB.order = tmp;

    /* Garante ordem única mesmo com valores iguais. */
    items.forEach(function (it, idx) {
      const e = S.db.events.find(function (x) { return x.id === it.id; });
      if (e) e.order = idx;
    });

    S.commit();
  }

  function shift(days) {
    if (cal.view === 'year') cal.anchor = U.addMonths(cal.anchor, days);
    else if (cal.view === 'month') cal.anchor = U.addMonths(cal.anchor, days);
    else if (cal.view === 'day') cal.anchor = U.addDays(cal.anchor, days);
    else cal.anchor = U.addDays(cal.anchor, days * 7);
    S.commit({ rerender: true });
  }

  function rescheduleMany(mode) {
    const today = U.today();
    const targets = S.db.events.filter(function (ev) {
      return !ev.fixed && ev.repeat === 'none' && ev.date < today && !ev.done[ev.date];
    });
    if (!targets.length) { E.Toast.info('Nenhuma atividade flexível pendente.'); return; }

    targets.forEach(function (ev) {
      ev.date = mode === 'today' ? today : ev.date;
      if (mode !== 'today') ev.date = U.toISO(U.addDays(today, 1));
    });

    S.commit();
    E.Toast.success(targets.length + ' atividade(s) reagendada(s).');
  }

  /* =========================================================================
     Vinculação de eventos
     ========================================================================= */
  function bind(view) {
    view.addEventListener('click', function (ev) {
      const target = ev.target.closest('[data-action]');
      if (!target) return;
      const action = target.getAttribute('data-action');
      const date = target.getAttribute('data-date');
      const id = target.getAttribute('data-id');

      /* Célula de dia já tem ação própria; impedir duplicação. */
      if (action === 'edit-occ' || action === 'toggle-occ' ||
          action === 'move-up' || action === 'move-down' ||
          action === 'cal-new') {
        ev.stopPropagation();
      }

      switch (action) {
        case 'cal-view':
          cal.view = target.getAttribute('data-value');
          cal.history = false;
          S.commit();
          break;

        case 'cal-history':
          cal.history = !cal.history;
          S.commit();
          break;

        case 'cal-prev': shift(-1); break;
        case 'cal-next': shift(1); break;

        case 'cal-today':
          cal.anchor = new Date();
          cal.history = false;
          S.commit();
          break;

        case 'cal-new':
          openEventModal({ date: date || U.toISO(cal.anchor) });
          break;

        case 'cal-day':
          cal.anchor = U.parseISO(date) || new Date();
          cal.view = 'day';
          cal.history = false;
          S.commit();
          break;

        case 'cal-month':
          cal.anchor = new Date(cal.anchor.getFullYear(), Number(target.getAttribute('data-month')), 1);
          cal.view = 'month';
          S.commit();
          break;

        case 'edit-occ':
          openEventModal({ id: id });
          break;

        case 'toggle-occ':
          toggleOcc(id, date);
          break;

        case 'move-up': moveOcc(id, date, -1); break;
        case 'move-down': moveOcc(id, date, 1); break;

        case 'requery-today': rescheduleMany('today'); break;
        case 'requery-later': rescheduleMany('tomorrow'); break;
      }
    });

    view.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      const cell = ev.target.closest('[data-action="cal-day"]');
      if (cell) { ev.preventDefault(); cell.click(); }
    });
  }

  E.Calendar = Calendar;
})(window);
