/* =========================================================================
   ESPADIM — Módulo: Visão geral (Dashboard)
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;
  const C = E.Cards;
  const S = E.State;
  const Sel = E.Select;

  const Dashboard = {
    meta: { title: 'Visão geral', subtitle: 'Seu centro de comando diário' },

    render: function (view) {
      const db = S.db;
      const now = new Date();
      const today = U.toISO(now);
      const p = db.profile;
      const proj = Sel.studyProjection();
      const cons = Sel.consistency(7);

      const weekHours = proj.hours;
      const mocks = Sel.mocksSorted();
      const lastMock = Sel.lastMock();
      const workoutsDone = Sel.workoutsInWeek();
      const runsWeek = Sel.runsInWeek();
      const plannedSessions = countPlannedSessions();
      const doneEvents = Sel.occurrencesOn(today).filter(function (o) { return o.isDone; }).length;
      const totalEvents = Sel.occurrencesOn(today).length;

      view.innerHTML =
        /* ---------------- Cabeçalho ---------------- */
        heroHTML(now, p, proj, totalEvents, doneEvents) +

        /* ---------------- Bento de métricas ---------------- */
        '<div class="mt-5">' + bentoHTML({
          weekHours: weekHours,
          goal: proj.goal,
          mockCount: mocks.length,
          lastMock: lastMock,
          workoutCount: workoutsDone.length,
          runCount: runsWeek.length,
          progress: proj.percent
        }) + '</div>' +

        /* ---------------- Agenda + treino + sono ---------------- */
        '<div class="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">' +
          '<div class="lg:col-span-2">' + agendaHTML(today) + '</div>' +
          '<div class="flex flex-col gap-5">' +
            trainingHTML(today) +
            sleepHTML(today) +
          '</div>' +
        '</div>' +

        /* ---------------- Dark Program Dock ---------------- */
        '<div class="mt-5">' + dockHTML(proj, workoutsDone.length, plannedSessions, cons) + '</div>';

      bind(view, today);
      C.mountHeroFigure(view);
    }
  };

  /* =========================================================================
     Hero — Command Center (contexto + figura técnica + liga)
     ========================================================================= */
  function heroHTML(now, p, proj, totalEvents, doneEvents) {
    const week = Sel.weekRange();
    const name = p.name ? ', ' + p.name : '';
    const cons = Sel.consistency(7);

    /* Callouts discretos sobre a figura (dados reais) */
    const lg = S.currentLeague();
    const callouts =
      '<a href="#/leagues" class="es-hero-callout c1">' + (lg ? C.medal(lg.id, 16) : '') +
        (lg ? 'Liga ' + U.esc(lg.name) : 'Definir liga') + '</a>' +
      '<span class="es-hero-callout c2"><span class="dot"></span>Ritmo ' +
        (proj.percent !== null ? proj.percent + '%' : 'sem meta') + '</span>' +
      '<span class="es-hero-callout c3"><span class="dot"></span>' +
        doneEvents + '/' + (totalEvents || 0) + ' do dia</span>';

    /* Zona 1 — Contexto & Ações */
    const zoneContext =
      '<div class="min-w-0 flex flex-col">' +
        '<p class="es-eyebrow">' + U.esc(U.fmtLong(now)) + '</p>' +
        '<h1 class="es-hero-greet mt-3">' + U.esc(U.greeting()) + U.esc(name) + '.</h1>' +
        '<p class="mt-2.5 text-[15px] text-muted max-w-[46ch]">' + U.esc(U.phraseOfTheDay()) + '</p>' +

        '<p class="es-telemetry">' +
          '<span>' + U.esc(U.DIAS[now.getDay()]) + '</span>' +
          '<span>Semana ' + U.esc(U.fmtDayMonth(U.parseISO(week.start))) + ' – ' + U.esc(U.fmtDayMonth(U.parseISO(week.end))) + '</span>' +
          '<span>Consistência ' + cons.percent + '%</span>' +
          (p.rank ? '<span>' + p.rank + 'º no ranking</span>' : '') +
        '</p>' +

        /* Resumo do período — meta semanal + contadores reais */
        heroResumoHTML(proj) +

        '<div class="es-hero-actions">' +
          '<button class="es-btn es-btn-primary" data-action="quick-study">' +
            C.icon('clock') + 'Registrar estudo</button>' +
          '<button class="es-btn" data-action="quick-event">' +
            C.icon('plus') + 'Atividade</button>' +
          '<button class="es-btn" data-action="quick-mock">Simulado</button>' +
          '<button class="es-btn" data-action="quick-sleep">' + C.icon('moon') + 'Sono</button>' +
        '</div>' +
      '</div>';

    /* Zona 2 — Figura tecnológica */
    const zoneFigure =
      '<div class="relative">' + C.heroFigure() + callouts + '</div>';

    return '' +
      '<section class="es-card es-card-pad es-hero">' +
        '<div class="es-hero-grid">' + zoneContext + zoneFigure + '</div>' +
      '</section>';
  }

  /* Resumo do período — meta semanal de estudo + contadores da semana.
     Só dado real: sem meta cadastrada, exibe estado vazio de uma linha. */
  function heroResumoHTML(proj) {
    const workoutsWeek = Sel.workoutsInWeek().length;
    const runsWeek = Sel.runsInWeek().length;
    const mocksTotal = Sel.mocksSorted().length;
    const hasGoal = proj.goal > 0;
    const pct = hasGoal ? Math.min(100, Math.round((proj.hours / proj.goal) * 100)) : 0;

    function stat(label, value, sub) {
      return '<div class="es-hero-stat">' +
        '<span class="es-hero-stat-label">' + U.esc(label) + '</span>' +
        '<b class="es-hero-stat-value">' + U.esc(value) + '</b>' +
        '<span class="es-hero-stat-sub">' + U.esc(sub) + '</span>' +
      '</div>';
    }

    return '' +
      '<div class="es-hero-goal">' +
        '<div class="es-hero-goal-head">' +
          '<span>Meta semanal de estudo</span>' +
          '<b>' + (hasGoal ? U.hrs(proj.hours) + ' / ' + U.hrs(proj.goal) : '—') + '</b>' +
        '</div>' +
        (hasGoal ? C.progress(pct)
          : '<div class="es-hero-goal-empty">Nenhuma meta definida — ajuste em Configurações.</div>') +
      '</div>' +

      '<div class="es-hero-stats">' +
        stat('Treinos', String(workoutsWeek), 'nesta semana') +
        stat('Corridas', String(runsWeek), 'nesta semana') +
        stat('Simulados', String(mocksTotal), 'no total') +
      '</div>';
  }

  /* =========================================================================
     Bento Grid de métricas & telemetria
     Assimetria: 4/2 · 2/2/2 · 2/4 — tabular-nums, sparkline só com dado real.
     ========================================================================= */
  function bentoHTML(m) {
    const cards = [];

    /* — Horas estudadas (destaque, com sparkline da série semanal) — */
    const series = Sel.weeklyStudySeries(8);
    const spark = C.sparkline(series, { aria: 'Horas de estudo nas últimas 8 semanas' });
    cards.push(bentoCard({
      span: 'span-4',
      label: 'Horas estudadas na semana',
      icon: 'clock',
      value: U.hrs(m.weekHours),
      sub: m.weekHours > 0 ? 'Registrado de seg. a dom.' : '',
      empty: m.weekHours > 0 ? null : 'Seus registros aparecerão aqui.',
      footer: spark ? '<div class="es-tick-row"><span>8 semanas</span>' +
        '<span style="margin-left:auto">pico ' +
        U.hrs(Math.max.apply(null, series.map(function (d) { return d.value; }))) + '</span></div>' + spark : ''
    }));

    /* — Meta semanal — */
    cards.push(bentoCard({
      span: 'span-2',
      label: 'Meta semanal',
      icon: 'target',
      value: m.goal > 0 ? U.hrs(m.goal) : '—',
      sub: m.goal > 0 ? Math.round((m.weekHours / m.goal) * 100) + '% atingido' : '',
      empty: m.goal > 0 ? null : 'Defina sua meta nas configurações.',
      footer: m.goal > 0 ? '<div class="mt-3">' + C.progress((m.weekHours / m.goal) * 100) + '</div>' : ''
    }));

    /* — Simulados — */
    cards.push(bentoCard({
      span: 'span-2',
      label: 'Simulados registrados',
      icon: 'file',
      value: String(m.mockCount),
      sub: m.mockCount > 0 ? 'Total no histórico' : '',
      empty: m.mockCount > 0 ? null : 'Nenhum simulado registrado.'
    }));

    /* — Último resultado — */
    cards.push(bentoCard({
      span: 'span-2',
      label: 'Último resultado',
      icon: 'chart',
      value: m.lastMock
        ? (m.lastMock.percent !== null ? U.num(m.lastMock.percent) + '%' : U.num(m.lastMock.score))
        : '—',
      sub: m.lastMock ? U.esc(m.lastMock.name) + ' · ' + U.esc(U.fmtMedium(m.lastMock.date)) : '',
      empty: m.lastMock ? null : 'Registre um simulado para ver o resultado.'
    }));

    /* — Treinos concluídos — */
    const workoutBars = weeklyBars(Sel.workoutsInWeek, 6);
    cards.push(bentoCard({
      span: 'span-2',
      label: 'Treinos concluídos',
      icon: 'dumbbell',
      value: String(m.workoutCount),
      sub: 'Nesta semana',
      empty: m.workoutCount > 0 ? null : 'Nenhum treino concluído nesta semana.',
      footer: m.workoutCount > 0
        ? '<div class="es-tick-row"><span>6 semanas</span></div>' +
          C.bars(workoutBars, { aria: 'Treinos concluídos nas últimas 6 semanas', label: 'treinos' })
        : ''
    }));

    /* — Corridas — */
    const runBars = weeklyBars(Sel.runsInWeek, 6);
    cards.push(bentoCard({
      span: 'span-2',
      label: 'Corridas realizadas',
      icon: 'run',
      value: String(m.runCount),
      sub: 'Nesta semana',
      empty: m.runCount > 0 ? null : 'Nenhuma corrida nesta semana.',
      footer: m.runCount > 0
        ? '<div class="es-tick-row"><span>6 semanas</span></div>' +
          C.bars(runBars, { aria: 'Corridas nas últimas 6 semanas', label: 'corridas' })
        : ''
    }));

    /* — Progresso semanal (destaque largo) — */
    cards.push(bentoCard({
      span: 'span-4',
      label: 'Progresso semanal',
      icon: 'flame',
      value: m.progress !== null ? m.progress + '%' : null,
      sub: m.progress !== null ? 'Meta de estudos da semana' : '',
      empty: m.progress !== null ? null : 'Configure a meta semanal para acompanhar o progresso.',
      footer: m.progress !== null
        ? '<div class="mt-3">' + C.progress(m.progress) + '</div>'
        : ''
    }));

    return '<div class="es-bento">' + cards.join('') + '</div>';
  }

  /* Série de contagens por semana (apenas com dado real nos seletores). */
  function weeklyBars(selector, weeks) {
    const n = weeks || 6;
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      out.push({ value: selector(U.addDays(new Date(), -7 * i)).length });
    }
    return out;
  }

  function bentoCard(c) {
    return '' +
      '<article class="es-card es-card-pad es-card-hover flex flex-col justify-between min-h-[104px] ' + (c.span || '') + '">' +
        '<div class="flex items-start justify-between gap-3">' +
          '<span class="es-eyebrow">' + U.esc(c.label) + '</span>' +
          (c.icon ? '<span class="text-muted" style="width:16px;height:16px;flex-shrink:0" aria-hidden="true">' +
            C.icon(c.icon, 'w-4 h-4') + '</span>' : '') +
        '</div>' +
        '<div class="mt-4">' +
          (c.empty
            ? '<p class="text-[13.5px] text-muted leading-snug">' + U.esc(c.empty) + '</p>'
            : '<div class="es-metric">' + c.value + '</div>') +
          (c.sub && !c.empty ? '<p class="text-[12.5px] text-muted mt-1.5">' + c.sub + '</p>' : '') +
        '</div>' +
        (c.footer || '') +
      '</article>';
  }

  /* =========================================================================
     Agenda do dia
     ========================================================================= */
  function agendaHTML(today) {
    const items = Sel.occurrencesOn(today);

    let list;
    if (!items.length) {
      list = C.empty({
        title: 'Nada agendado para hoje.',
        text: 'Adicione atividades no calendário para montar sua rotina do dia.',
        action: { label: 'Adicionar atividade', action: 'quick-event' }
      });
    } else {
      list = '<div class="es-tech-list">' + items.map(function (ev) {
        const cat = ev.category;
        return '' +
          '<div class="es-tech-item' + (ev.isDone ? ' is-done' : '') + '">' +
            '<div class="es-tech-time">' + U.esc(ev.time || '—') + '</div>' +
            '<div class="min-w-0 flex-1 pl-2">' +
              '<p class="text-[14px] font-medium truncate' + (ev.isDone ? ' line-through opacity-60' : '') + '">' +
                U.esc(ev.title) + '</p>' +
              '<div class="mt-1.5 flex items-center gap-1.5 flex-wrap">' +
                '<span class="es-chip es-ev-cat-' + U.esc(cat) + '" style="border-left:2px solid currentColor">' +
                  U.esc(U.categoryLabel(cat)) + '</span>' +
                (ev.repeat !== 'none' ? '<span class="es-chip">' + U.esc(U.repeatLabel(ev.repeat)) + '</span>' : '') +
                (ev.isDone ? '<span class="es-chip es-chip-done">Concluída</span>' : '') +
              '</div>' +
            '</div>' +
            '<div class="es-row-actions">' +
              '<button class="es-icon-btn" data-action="toggle-event" data-id="' + ev.id + '" data-date="' + ev.occurrenceDate + '" ' +
                'title="' + (ev.isDone ? 'Reabrir' : 'Concluir') + '" aria-label="' + (ev.isDone ? 'Reabrir atividade' : 'Concluir atividade') + '" ' +
                'style="' + (ev.isDone ? 'color:var(--olive);border-color:rgba(123,142,78,.4)' : '') + '">' +
                C.icon('check') + '</button>' +
              '<button class="es-icon-btn" data-action="reschedule-event" data-id="' + ev.id + '" data-date="' + ev.occurrenceDate + '" ' +
                'title="Reagendar" aria-label="Reagendar atividade">' + C.icon('history') + '</button>' +
              '<button class="es-icon-btn" data-action="edit-event" data-id="' + ev.id + '" ' +
                'title="Editar" aria-label="Editar atividade">' + C.icon('edit') + '</button>' +
            '</div>' +
          '</div>';
      }).join('') + '</div>';
    }

    return '' +
      '<section class="es-card es-card-pad h-full">' +
        C.sectionHead('Agenda do dia', {
          sub: U.fmtLong(today),
          action: '<a href="#/calendar" class="es-btn es-btn-sm">Ver calendário ' + C.icon('arrowRight') + '</a>'
        }) +
        list +
      '</section>';
  }

  /* =========================================================================
     Treinamento do dia
     ========================================================================= */
  function trainingHTML(today) {
    const session = Sel.plannedSessionOn(today);
    const isRun = Sel.isRunDay(today);
    const done = session ? Sel.workoutDoneOn(today, session.id) : null;

    let body;

    if (session) {
      const plan = S.db.workoutPlan[session.id];
      body =
        '<div class="flex items-start gap-3.5">' +
          '<div class="w-11 h-11 rounded-[14px] grid place-items-center shrink-0" ' +
            'style="background:var(--league-light);color:var(--league-dark);font-weight:700">' + session.id + '</div>' +
          '<div class="min-w-0">' +
            '<p class="text-[15px] font-semibold leading-tight">' + U.esc(session.label) + '</p>' +
            '<p class="text-[12.5px] text-muted mt-0.5">' + U.esc(plan.focus) + '</p>' +
          '</div>' +
        '</div>' +

        '<ul class="mt-3.5 flex flex-col gap-1.5">' +
          plan.exercises.slice(0, 5).map(function (ex) {
            return '<li class="text-[13px] text-muted flex items-center gap-2">' +
              '<span style="width:5px;height:5px;border-radius:99px;background:var(--league);display:inline-block;flex-shrink:0"></span>' +
              '<span class="truncate">' + U.esc(ex) + '</span></li>';
          }).join('') +
          (plan.exercises.length > 5
            ? '<li class="text-[12.5px] text-muted pl-[13px]">+ ' + (plan.exercises.length - 5) + ' exercícios</li>' : '') +
        '</ul>' +

        '<div class="mt-4 flex items-center gap-2 flex-wrap">' +
          (done
            ? '<span class="es-chip es-chip-done"><span class="es-chip-dot"></span>Concluído</span>'
            : '<span class="es-chip es-chip-warn"><span class="es-chip-dot"></span>Pendente</span>') +
        '</div>' +

        '<div class="mt-4 flex gap-2">' +
          '<button class="es-btn es-btn-sm es-btn-primary flex-1" data-action="open-session" data-kind="' + session.id + '">' +
            'Abrir treino</button>' +
          (done
            ? '<button class="es-btn es-btn-sm" data-action="undo-session" data-kind="' + session.id + '" data-date="' + today + '">Reabrir</button>'
            : '<button class="es-btn es-btn-sm" data-action="complete-session" data-kind="' + session.id + '" data-date="' + today + '">' +
                C.icon('check') + 'Concluir</button>') +
        '</div>';
    } else if (isRun) {
      body =
        '<div class="flex items-start gap-3.5">' +
          '<div class="w-11 h-11 rounded-[14px] grid place-items-center shrink-0" ' +
            'style="background:rgba(198,139,107,.16);color:#9A6244">' + C.icon('run') + '</div>' +
          '<div class="min-w-0">' +
            '<p class="text-[15px] font-semibold leading-tight">Dia de corrida</p>' +
            '<p class="text-[12.5px] text-muted mt-0.5">Sessão semanal com progressão gradual</p>' +
          '</div>' +
        '</div>' +
        '<p class="mt-3 text-[13px] text-muted leading-relaxed">' +
          'Registre tempo total, distância e observações. Caminhada e intervalos leves contam como sessão.' +
        '</p>' +
        '<div class="mt-4 flex gap-2">' +
          '<button class="es-btn es-btn-sm es-btn-primary flex-1" data-action="quick-run">Registrar corrida</button>' +
          '<a href="#/training" class="es-btn es-btn-sm">Histórico</a>' +
        '</div>';
    } else {
      const next = nextSessionLabel(today);
      body =
        '<div class="es-empty" style="padding:24px 16px">' +
          '<div class="es-empty-title">Nenhum treino previsto para hoje</div>' +
          '<p class="es-empty-text">' + U.esc(next) + '</p>' +
          '<a href="#/training" class="es-btn es-btn-sm">Ver plano de treino</a>' +
        '</div>';
    }

    return '' +
      '<section class="es-card es-card-pad es-train">' +
        C.sectionHead('Treinamento do dia') +
        body +
      '</section>';
  }

  function nextSessionLabel(today) {
    const keys = ['A', 'B', 'C'];
    for (let i = 1; i <= 7; i++) {
      const iso = U.toISO(U.addDays(today, i));
      const s = Sel.plannedSessionOn(iso);
      if (s) return 'Próximo: ' + s.label + ' em ' + U.DIAS[U.parseISO(iso).getDay()] + '.';
    }
    return 'Configure seus dias de treino nas configurações.';
  }

  /* =========================================================================
     Sono
     ========================================================================= */
  function sleepHTML(today) {
    const rec = Sel.sleepOn(today);
    return '' +
      '<section class="es-card es-card-pad">' +
        C.sectionHead('Sono', { sub: 'Registro simples do dia' }) +
        (rec
          ? '<div class="flex items-center justify-between gap-3">' +
              '<div>' +
                '<p class="text-[12.5px] text-muted">Dormiu</p>' +
                '<p class="es-metric-sm">' + U.esc(rec.bed || '—') + '</p>' +
              '</div>' +
              '<div class="text-muted">' + C.icon('arrowRight') + '</div>' +
              '<div class="text-right">' +
                '<p class="text-[12.5px] text-muted">Acordou</p>' +
                '<p class="es-metric-sm">' + U.esc(rec.wake || '—') + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="mt-3 flex gap-2">' +
              '<button class="es-btn es-btn-sm flex-1" data-action="quick-sleep">Editar</button>' +
              '<button class="es-btn es-btn-sm es-btn-ghost" data-action="remove-sleep">Remover</button>' +
            '</div>'
          : '<div class="flex flex-col gap-3">' +
              '<p class="text-[13px] text-muted">Registre os horários para acompanhar sua recuperação.</p>' +
              '<button class="es-btn es-btn-sm es-btn-primary" data-action="quick-sleep">' + C.icon('moon') + 'Registrar sono</button>' +
            '</div>') +
      '</section>';
  }

  /* =========================================================================
     Dark Program Dock
     ========================================================================= */
  function dockHTML(proj, workoutCount, planned, cons) {
    const hasGoal = proj.goal > 0;
    const progress = hasGoal ? proj.percent : 0;

    return '' +
      '<section class="es-dock" aria-label="Painel de progresso semanal">' +
        '<div class="flex items-start justify-between gap-4 flex-wrap mb-5">' +
          '<div>' +
            '<p class="es-glass-label">Program dock</p>' +
            '<h2 class="text-[19px] font-semibold mt-1.5 tracking-[-0.01em]">Progresso semanal</h2>' +
            '<p class="es-glass-sub mt-0.5">' +
              U.esc(U.fmtDayMonth(U.parseISO(proj.range.start))) + ' – ' +
              U.esc(U.fmtDayMonth(U.parseISO(proj.range.end))) +
            '</p>' +
          '</div>' +
          '<a href="#/reports" class="es-btn es-btn-sm" style="background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.16);color:#fff">' +
            'Ver relatórios</a>' +
        '</div>' +

        '<div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">' +
          /* Medidor radial */
          '<div class="es-glass flex items-center gap-4 md:flex-col md:justify-center md:text-center">' +
            '<div class="shrink-0">' +
              (hasGoal
                ? C.radial(progress, { size: 118, stroke: 6, color: 'var(--league-primary)', center: progress + '%', sub: 'semana' })
                : C.radial(0, { size: 118, stroke: 6, color: 'rgba(255,255,255,.3)', center: '—', sub: 'sem meta' })) +
            '</div>' +
            '<div class="min-w-0">' +
              '<p class="es-glass-label">Meta de estudos</p>' +
              '<p class="es-glass-value mt-1.5">' + U.hrs(proj.hours) +
                (hasGoal ? ' <span style="font-size:15px;color:#A1A1AA;font-weight:500">/ ' + U.hrs(proj.goal) + '</span>' : '') +
              '</p>' +
              '<p class="es-glass-sub mt-1">' +
                (hasGoal
                  ? (proj.pace === 'above' ? 'Acima do ritmo' : proj.pace === 'on' ? 'No ritmo' : 'Abaixo do ritmo') +
                    ' · projeção ' + U.hrs(proj.projected)
                  : 'Cadastre a meta em Configurações') +
              '</p>' +
              '<div class="mt-3">' +
                '<div class="es-tick-row" style="color:#9A9AA3;margin-top:0;margin-bottom:6px">' +
                  '<span>Semana decorrida</span>' +
                  '<span style="margin-left:auto">' + Math.round(proj.fraction * 100) + '%</span>' +
                '</div>' +
                C.progressDark(proj.fraction * 100, '#5B7B8C') +
              '</div>' +
            '</div>' +
          '</div>' +

          /* Treinos */
          '<div class="es-glass flex flex-col justify-between">' +
            '<div>' +
              '<p class="es-glass-label">Treinamentos concluídos</p>' +
              '<p class="es-glass-value mt-2">' + workoutCount +
                ' <span style="font-size:16px;color:#A1A1AA;font-weight:500">/ ' + planned + '</span></p>' +
              '<p class="es-glass-sub mt-1">Sessões previstas nesta semana</p>' +
            '</div>' +
            '<div class="mt-4">' + C.progressDark(planned ? (workoutCount / planned) * 100 : 0, 'var(--olive)') + '</div>' +
          '</div>' +

          /* Consistência */
          '<div class="es-glass flex flex-col justify-between">' +
            '<div>' +
              '<p class="es-glass-label">Indicador de consistência</p>' +
              '<p class="es-glass-value mt-2">' + cons.percent + '%</p>' +
              '<p class="es-glass-sub mt-1">' + cons.hit + ' de ' + cons.total + ' dias com registro</p>' +
            '</div>' +
            '<div class="mt-4">' + C.progressDark(cons.percent, 'var(--clay)') + '</div>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  /* =========================================================================
     Interações
     ========================================================================= */
  function countPlannedSessions() {
    const days = S.db.settings.trainingDays;
    const week = Sel.weekRange();
    let n = 0;
    ['A', 'B', 'C'].forEach(function (k) {
      for (let i = 0; i < 7; i++) {
        const iso = U.toISO(U.addDays(U.parseISO(week.start), i));
        if (Sel.plannedSessionOn(iso) && Sel.plannedSessionOn(iso).id === k) { n++; break; }
      }
    });
    if (S.db.settings.runEnabled) {
      for (let i = 0; i < 7; i++) {
        const iso = U.toISO(U.addDays(U.parseISO(week.start), i));
        if (Sel.isRunDay(iso)) { n++; break; }
      }
    }
    return n || 1;
  }

  function bind(view, today) {
    view.addEventListener('click', function (ev) {
      const btn = ev.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      const date = btn.getAttribute('data-date');

      switch (action) {
        case 'quick-study':
          if (E.Studies) E.Studies.openQuickLog();
          break;

        case 'quick-event':
          if (E.Calendar) E.Calendar.openEventModal({ date: date || today });
          break;

        case 'quick-mock':
          if (E.Studies) E.Studies.openMockModal();
          break;

        case 'quick-sleep':
          openSleepModal(today);
          break;

        case 'quick-run':
          if (E.Training) E.Training.openRunModal();
          break;

        case 'toggle-event':
          toggleEvent(id, date);
          break;

        case 'reschedule-event':
          if (E.Calendar) E.Calendar.openRescheduleModal(id, date);
          break;

        case 'edit-event':
          if (E.Calendar) E.Calendar.openEventModal({ id: id });
          break;

        case 'go-leagues':
          E.Router.go('leagues');
          break;

        case 'open-session':
          if (E.Training) E.Training.openSession(btn.getAttribute('data-kind'), today);
          break;

        case 'complete-session':
          if (E.Training) E.Training.quickComplete(btn.getAttribute('data-kind'), date);
          break;

        case 'undo-session':
          if (E.Training) E.Training.undoComplete(btn.getAttribute('data-kind'), date);
          break;

        case 'remove-sleep':
          S.db.sleep = S.db.sleep.filter(function (s) { return s.date !== today; });
          S.commit();
          E.Toast.info('Registro de sono removido.');
          break;
      }
    });
  }

  function toggleEvent(id, date) {
    const ev = S.db.events.find(function (e) { return e.id === id; });
    if (!ev) return;
    if (ev.done[date]) delete ev.done[date];
    else ev.done[date] = true;
    S.commit();
  }

  function openSleepModal(today) {
    const rec = Sel.sleepOn(today);
    E.Modal.open({
      title: 'Registro de sono',
      subtitle: U.fmtLong(today),
      body:
        '<div class="es-field-row two">' +
          '<div class="es-field"><label class="es-label" for="sleepBed">Hora de dormir</label>' +
            '<input class="es-input" type="time" id="sleepBed" value="' + U.esc(rec ? rec.bed : '') + '"></div>' +
          '<div class="es-field"><label class="es-label" for="sleepWake">Hora de acordar</label>' +
            '<input class="es-input" type="time" id="sleepWake" value="' + U.esc(rec ? rec.wake : '') + '"></div>' +
        '</div>',
      footer:
        '<button class="es-btn" data-modal-close>Cancelar</button>' +
        '<button class="es-btn es-btn-primary" id="saveSleep">Salvar</button>',
      onMount: function (wrap) {
        wrap.querySelector('#saveSleep').addEventListener('click', function () {
          const bed = wrap.querySelector('#sleepBed').value;
          const wake = wrap.querySelector('#sleepWake').value;
          if (!bed && !wake) {
            E.Toast.error('Informe ao menos um horário.');
            return;
          }
          const existing = Sel.sleepOn(today);
          if (existing) { existing.bed = bed; existing.wake = wake; }
          else S.db.sleep.push({ id: U.uid('sl'), date: today, bed: bed, wake: wake });
          S.commit();
          E.Modal.close();
          E.Toast.success('Sono registrado.');
        });
      }
    });
  }

  E.Dashboard = Dashboard;
})(window);
