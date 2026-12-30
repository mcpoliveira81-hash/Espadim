/* =========================================================================
   ESPADIM — Módulo: Treinamento (musculação A/B/C e corrida)
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;
  const C = E.Cards;
  const S = E.State;
  const Sel = E.Select;

  const EQUIPMENT = [
    '4 anilhas de 1,25 kg',
    '4 anilhas de 1,5 kg',
    '4 anilhas de 2 kg',
    '2 barras de halteres',
    '1 barra central'
  ];

  const Training = {
    meta: { title: 'Treinamento', subtitle: 'Musculação e corrida' },

    render: function (view) {
      const today = U.today();
      const session = Sel.plannedSessionOn(today);
      const isRun = Sel.isRunDay(today);
      const plan = S.db.workoutPlan;

      view.innerHTML =
        '<div class="grid grid-cols-1 lg:grid-cols-3 gap-5">' +
          '<div class="lg:col-span-2">' + todayHTML(today, session, plan) + '</div>' +
          '<div>' + runTodayHTML(today, isRun) + '</div>' +
        '</div>' +

        '<div class="mt-5">' +
          C.sectionHead('Divisão de treinos', { sub: 'Edite a composição e a ordem dos exercícios' }) +
          '<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">' +
            ['A', 'B', 'C'].map(function (k) { return planCardHTML(k, plan[k], today); }).join('') +
            equipmentHTML() +
          '</div>' +
        '</div>' +

        '<div class="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">' +
          runsHTML() +
          historyHTML() +
        '</div>';

      bind(view, today);
    },

    openSession: openSession,
    quickComplete: quickComplete,
    undoComplete: undoComplete,
    openRunModal: openRunModal
  };

  /* =========================================================================
     Sessão do dia
     ========================================================================= */
  function todayHTML(today, session, plan) {
    let body;

    if (session) {
      const done = Sel.workoutDoneOn(today, session.id);
      const exercises = plan[session.id].exercises;

      body =
        '<div class="flex items-start gap-4">' +
          '<div class="w-14 h-14 rounded-[18px] grid place-items-center text-[20px] font-bold shrink-0" ' +
            'style="background:var(--league-light);color:var(--league-dark)">' + session.id + '</div>' +
          '<div class="min-w-0 flex-1">' +
            '<div class="flex items-center gap-2 flex-wrap">' +
              '<h3 class="text-[18px] font-semibold tracking-[-0.01em]">' + U.esc(session.label) + '</h3>' +
              (done ? '<span class="es-chip es-chip-done"><span class="es-chip-dot"></span>Concluído</span>'
                    : '<span class="es-chip es-chip-warn"><span class="es-chip-dot"></span>Pendente</span>') +
            '</div>' +
            '<p class="text-[13px] text-muted mt-1">' + U.esc(plan[session.id].focus) + ' · ' +
              exercises.length + ' exercícios</p>' +
          '</div>' +
        '</div>' +

        '<ol class="mt-4 flex flex-col gap-1">' +
          exercises.map(function (ex, i) {
            const logged = done && done.detail && done.detail[i];
            return '<li class="flex items-center gap-3 py-2 border-b border-line last:border-0">' +
              '<span class="w-5 text-[12px] tabular-nums text-muted">' + (i + 1) + '</span>' +
              '<span class="flex-1 text-[13.5px]">' + U.esc(ex) + '</span>' +
              (logged && (logged.sets || logged.reps || logged.load)
                ? '<span class="es-chip">' + U.esc([logged.sets && logged.sets + 'x', logged.reps, logged.load].filter(Boolean).join(' · ')) + '</span>'
                : '') +
            '</li>';
          }).join('') +
        '</ol>' +

        '<div class="mt-4 flex gap-2 flex-wrap">' +
          '<button class="es-btn es-btn-sm es-btn-primary" data-action="open-session" data-kind="' + session.id + '">' +
            'Abrir treino</button>' +
          (done
            ? '<button class="es-btn es-btn-sm" data-action="undo-session" data-kind="' + session.id + '" data-date="' + today + '">Reabrir</button>'
            : '<button class="es-btn es-btn-sm" data-action="complete-session" data-kind="' + session.id + '" data-date="' + today + '">' +
                C.icon('check') + 'Marcar como concluído</button>') +
        '</div>';
    } else if (isRun) {
      body =
        '<div class="es-empty" style="padding:26px 16px">' +
          '<div class="es-empty-title">Hoje é dia de corrida</div>' +
          '<p class="es-empty-text">Sessão semanal progressiva — caminhada e intervalos leves valem como treino.</p>' +
          '<button class="es-btn es-btn-sm es-btn-primary" data-action="new-run">Registrar corrida</button>' +
        '</div>';
    } else {
      body =
        '<div class="es-empty" style="padding:26px 16px">' +
          '<div class="es-empty-title">Descanso programado</div>' +
          '<p class="es-empty-text">' + U.esc(nextSessionLabel(today)) + '</p>' +
          '<a href="#/calendar" class="es-btn es-btn-sm">Ver agenda</a>' +
        '</div>';
    }

    return '<section class="es-card es-accent es-card-pad h-full">' +
      C.sectionHead('Treino de hoje', { sub: U.fmtLong(today) }) + body + '</section>';
  }

  function nextSessionLabel(today) {
    for (let i = 1; i <= 7; i++) {
      const iso = U.toISO(U.addDays(today, i));
      const s = Sel.plannedSessionOn(iso);
      if (s) return 'Próximo treino: ' + s.label + ' em ' + U.DIAS[U.parseISO(iso).getDay()] + '.';
    }
    return 'Configure seus dias de treino em Configurações.';
  }

  function runTodayHTML(today, isRun) {
    const last = S.db.runs.slice().sort(function (a, b) { return b.date.localeCompare(a.date); })[0];
    const doneToday = S.db.runs.find(function (r) { return r.date === today; });

    return '<section class="es-card es-accent es-card-pad h-full flex flex-col">' +
      C.sectionHead('Corrida', {
        sub: S.db.settings.runEnabled
          ? 'Sessão em ' + U.DIAS[S.db.settings.runDay]
          : 'Desativada nas configurações'
      }) +

      (doneToday
        ? '<div class="es-card p-4" style="background:var(--surface2);border:0">' +
            '<p class="es-eyebrow">Sessão de hoje</p>' +
            '<p class="es-metric-sm mt-1.5">' + U.esc(U.minutesLabel(doneToday.duration)) + '</p>' +
            '<p class="text-[12.5px] text-muted mt-1">' +
              (doneToday.distance ? U.esc(doneToday.distance) + ' km' : 'Distância não informada') +
              (doneToday.pace ? ' · ' + U.esc(doneToday.pace) + '/km' : '') +
            '</p>' +
          '</div>'
        : '<p class="text-[13.5px] text-muted leading-relaxed">' +
            (isRun ? 'Registre a sessão de hoje para acompanhar a progressão.'
                   : 'Nenhuma corrida registrada para hoje.') +
          '</p>') +

      (last
        ? '<div class="mt-4 pt-4" style="border-top:1px solid var(--line)">' +
            '<p class="es-eyebrow mb-2">Última sessão</p>' +
            '<div class="flex items-center justify-between gap-2">' +
              '<div class="min-w-0">' +
                '<p class="text-[14px] font-medium tabular-nums">' + U.esc(U.minutesLabel(last.duration)) + '</p>' +
                '<p class="text-[12.5px] text-muted truncate">' + U.esc(U.fmtMedium(last.date)) +
                  (last.distance ? ' · ' + U.esc(last.distance) + ' km' : '') + '</p>' +
              '</div>' +
              '<span class="es-chip">' + U.esc(last.pace || '—') + '</span>' +
            '</div>' +
          '</div>'
        : '') +

      '<div class="mt-auto pt-4 flex flex-col gap-2">' +
        '<button class="es-btn es-btn-sm es-btn-primary" data-action="new-run">' + C.icon('plus') + 'Registrar corrida</button>' +
        '<p class="text-[11.5px] text-muted leading-snug">' +
          'Progressão conservadora: priorize a constância, não a velocidade.</p>' +
      '</div>' +
    '</section>';
  }

  /* =========================================================================
     Cartões do plano
     ========================================================================= */
  function planCardHTML(key, session, today) {
    const day = S.db.settings.trainingDays[key];
    const isToday = Sel.plannedSessionOn(today) && Sel.plannedSessionOn(today).id === key;

    return '<article class="es-card p-5 flex flex-col" style="' +
      (isToday ? 'border-color:var(--league);box-shadow:0 0 0 1px var(--league)' : '') + '">' +
      '<div class="flex items-start justify-between gap-2">' +
        '<div class="flex items-center gap-2.5">' +
          '<span class="w-9 h-9 rounded-[11px] grid place-items-center font-bold text-[14px]" ' +
            'style="background:var(--league-light);color:var(--league-dark)">' + key + '</span>' +
          '<div>' +
            '<p class="text-[14.5px] font-semibold leading-tight">' + U.esc(session.label) + '</p>' +
            '<p class="text-[11.5px] text-muted">' + U.esc(U.DIAS[day]) + '</p>' +
          '</div>' +
        '</div>' +
        '<button class="es-icon-btn" data-action="edit-plan" data-kind="' + key + '" aria-label="Editar ' +
          U.esc(session.label) + '" title="Editar plano">' + C.icon('edit') + '</button>' +
      '</div>' +

      '<p class="text-[12.5px] mt-3" style="color:var(--league-dark)">' + U.esc(session.focus) + '</p>' +

      '<ol class="mt-3 flex flex-col gap-1.5 flex-1">' +
        session.exercises.map(function (ex, i) {
          return '<li class="text-[13px] flex gap-2 items-start">' +
            '<span class="text-muted tabular-nums text-[11.5px] mt-0.5">' + (i + 1) + '</span>' +
            '<span class="text-ink">' + U.esc(ex) + '</span></li>';
        }).join('') +
      '</ol>' +

      '<button class="es-btn es-btn-sm mt-4 w-full" data-action="open-session" data-kind="' + key + '">' +
        'Abrir treino</button>' +
    '</article>';
  }

  function equipmentHTML() {
    return '<article class="es-card p-5">' +
      '<div class="flex items-center gap-2.5">' +
        '<span class="w-9 h-9 rounded-[11px] grid place-items-center bg-surface2 text-muted">' +
          C.icon('dumbbell') + '</span>' +
        '<div>' +
          '<p class="text-[14.5px] font-semibold leading-tight">Equipamentos</p>' +
          '<p class="text-[11.5px] text-muted">Disponíveis em casa</p>' +
        '</div>' +
      '</div>' +
      '<ul class="mt-3.5 flex flex-col gap-2">' +
        EQUIPMENT.map(function (item) {
          return '<li class="flex items-center gap-2.5 text-[13px]">' +
            '<span style="width:5px;height:5px;border-radius:99px;background:var(--olive);display:inline-block;flex-shrink:0"></span>' +
            U.esc(item) + '</li>';
        }).join('') +
      '</ul>' +
    '</article>';
  }

  /* =========================================================================
     Corridas
     ========================================================================= */
  function runsHTML() {
    const runs = S.db.runs.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });

    const body = runs.length
      ? '<div class="overflow-x-auto es-scroll">' +
          '<table class="es-table">' +
            '<thead><tr><th>Data</th><th class="num">Tempo</th><th class="num">Distância</th>' +
              '<th class="num">Ritmo</th><th></th></tr></thead>' +
            '<tbody>' +
              runs.slice(0, 12).map(function (r) {
                return '<tr>' +
                  '<td class="tabular-nums">' + U.esc(U.fmtMedium(r.date)) + '</td>' +
                  '<td class="num">' + U.esc(U.minutesLabel(r.duration)) + '</td>' +
                  '<td class="num">' + (r.distance ? U.esc(r.distance) + ' km' : '—') + '</td>' +
                  '<td class="num font-medium">' + U.esc(r.pace || '—') + '</td>' +
                  '<td class="num"><div class="es-row-actions justify-end">' +
                    '<button class="es-icon-btn" data-action="edit-run" data-id="' + r.id + '" aria-label="Editar">' +
                      C.icon('edit') + '</button>' +
                    '<button class="es-icon-btn" data-action="del-run" data-id="' + r.id + '" aria-label="Excluir">' +
                      C.icon('trash') + '</button>' +
                  '</div></td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table>' +
        '</div>'
      : C.empty({
          title: 'Nenhuma corrida registrada',
          text: 'Comece de forma conservadora: caminhada e intervalos leves de corrida.',
          action: { label: 'Registrar corrida', action: 'new-run' }
        });

    return '<section class="es-card es-accent es-card-pad">' +
      C.sectionHead('Histórico de corridas', {
        sub: runs.length + ' sessão(ões)',
        action: '<button class="es-btn es-btn-sm es-btn-primary" data-action="new-run">' + C.icon('plus') + 'Nova</button>'
      }) + body + '</section>';
  }

  /* =========================================================================
     Histórico de treinos + evolução de cargas
     ========================================================================= */
  function historyHTML() {
    const workouts = S.db.workouts.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    const week = Sel.weekRange();
    const doneWeek = Sel.workoutsInWeek().length;

    const list = workouts.length
      ? workouts.slice(0, 10).map(function (w) {
          return '<div class="flex items-center gap-3 py-2.5 border-b border-line last:border-0">' +
            '<span class="w-8 h-8 rounded-[10px] grid place-items-center text-[12.5px] font-bold shrink-0" ' +
              'style="background:var(--league-light);color:var(--league-dark)">' + U.esc(w.kind) + '</span>' +
            '<div class="min-w-0 flex-1">' +
              '<p class="text-[13.5px] font-medium truncate">' + U.esc(w.name) + '</p>' +
              '<p class="text-[12px] text-muted tabular-nums">' + U.esc(U.fmtMedium(w.date)) +
                (w.detail && w.detail.length ? ' · ' + w.detail.length + ' exercícios com carga' : '') + '</p>' +
            '</div>' +
            '<span class="es-chip es-chip-done">Concluído</span>' +
            '<button class="es-icon-btn" data-action="del-workout" data-id="' + w.id + '" aria-label="Excluir">' +
              C.icon('trash') + '</button>' +
          '</div>';
        }).join('')
      : C.empty({
          title: 'Nenhum treino concluído',
          text: 'Abra um treino e marque a sessão como concluída para registrar sua frequência.'
        });

    const loads = loadEvolution();

    return '<section class="es-card es-accent es-card-pad">' +
      C.sectionHead('Histórico de treinos', {
        sub: doneWeek + ' concluído(s) nesta semana · ' + workouts.length + ' no total',
        action: '<a href="#/reports" class="es-btn es-btn-sm">Relatórios</a>'
      }) +
      list +
      '<div class="mt-5 pt-5" style="border-top:1px solid var(--line)">' +
        '<p class="es-eyebrow mb-3">Evolução de cargas registradas</p>' +
        (loads.length
          ? '<div class="overflow-x-auto es-scroll"><table class="es-table">' +
              '<thead><tr><th>Exercício</th><th class="num">Última</th><th class="num">Anterior</th><th class="num">Variação</th></tr></thead>' +
              '<tbody>' +
                loads.map(function (l) {
                  const diff = l.last - l.prev;
                  return '<tr>' +
                    '<td class="max-w-[200px] truncate">' + U.esc(l.name) + '</td>' +
                    '<td class="num font-medium">' + U.esc(l.lastLabel) + '</td>' +
                    '<td class="num text-muted">' + U.esc(l.prevLabel) + '</td>' +
                    '<td class="num" style="color:' + (diff > 0 ? '#5E7035' : diff < 0 ? '#9A6244' : 'var(--muted)') + '">' +
                      (diff > 0 ? '▲ ' : diff < 0 ? '▼ ' : '— ') + (diff !== 0 ? U.esc(Math.abs(U.round(diff, 2))) : '') +
                    '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody></table></div>'
          : '<p class="text-[13px] text-muted">Registre cargas no modo detalhado do treino para acompanhar a evolução.</p>') +
      '</div>' +
    '</section>';
  }

  function loadEvolution() {
    const map = {};
    S.db.workouts.forEach(function (w) {
      (w.detail || []).forEach(function (d) {
        if (!d.name || !d.load) return;
        const val = parseFloat(String(d.load).replace(',', '.'));
        if (!isFinite(val)) return;
        (map[d.name] = map[d.name] || []).push({ date: w.date, value: val, raw: d.load });
      });
    });

    return Object.keys(map).map(function (name) {
      const list = map[name].sort(function (a, b) { return b.date.localeCompare(a.date); });
      if (list.length < 2) return null;
      return {
        name: name,
        last: list[0].value,
        prev: list[1].value,
        lastLabel: list[0].raw,
        prevLabel: list[1].raw
      };
    }).filter(Boolean).slice(0, 8);
  }

  /* =========================================================================
     Modal: abrir treino (modo rápido / modo detalhado)
     ========================================================================= */
  function openSession(kind, date) {
    const plan = S.db.workoutPlan[kind];
    if (!plan) { E.Toast.error('Treino não encontrado.'); return; }

    const targetDate = date || U.today();
    const existing = Sel.workoutDoneOn(targetDate, kind);
    let mode = existing && existing.detail && existing.detail.length ? 'detail' : 'quick';

    const render = function (wrap) {
      const panel = wrap.querySelector('#sessionPanel');
      const segBtns = wrap.querySelectorAll('[data-action="session-mode"]');

      segBtns.forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-mode') === mode);
      });

      if (mode === 'quick') {
        panel.innerHTML =
          '<ol class="flex flex-col gap-1.5">' +
            plan.exercises.map(function (ex, i) {
              return '<li class="flex items-center gap-3 py-2 border-b border-line last:border-0">' +
                '<span class="w-5 text-[12px] tabular-nums text-muted">' + (i + 1) + '</span>' +
                '<span class="flex-1 text-[13.5px]">' + U.esc(ex) + '</span>' +
              '</li>';
            }).join('') +
          '</ol>' +
          '<p class="text-[12.5px] text-muted mt-3">' +
            'Modo rápido: registre a conclusão da sessão sem preencher séries e cargas.</p>';
      } else {
        const current = existing || { detail: [] };
        panel.innerHTML =
          '<div class="flex flex-col gap-3">' +
            plan.exercises.map(function (ex, i) {
              const d = current.detail[i] || {};
              return '<div class="es-card p-3" style="box-shadow:none;border-radius:14px">' +
                '<p class="text-[13.5px] font-medium mb-2">' + (i + 1) + '. ' + U.esc(ex) + '</p>' +
                '<div class="grid grid-cols-3 gap-2">' +
                  field('Séries', 'sets', i, d.sets, 'Ex.: 3') +
                  field('Repetições', 'reps', i, d.reps, 'Ex.: 10') +
                  field('Carga', 'load', i, d.load, 'Ex.: 8 kg') +
                '</div>' +
                '<div class="mt-2">' + field('Observação', 'note', i, d.note, 'Opcional', true) + '</div>' +
              '</div>';
            }).join('') +
          '</div>';
      }

      wrap.querySelector('#sessionSave').textContent =
        mode === 'quick' ? 'Marcar como concluído' : 'Salvar e concluir';
    };

    E.Modal.open({
      title: plan.label,
      subtitle: U.esc(plan.focus) + ' · ' + U.fmtMedium(targetDate),
      width: '620px',
      body:
        '<div class="flex items-center justify-between gap-3 mb-4 flex-wrap">' +
          C.segmented([{ id: 'quick', label: 'Modo rápido' }, { id: 'detail', label: 'Modo detalhado' }], mode, 'session-mode') +
          (existing ? '<span class="es-chip es-chip-done">Sessão já concluída</span>' : '') +
        '</div>' +
        '<div id="sessionPanel"></div>',
      footer:
        (existing ? '<button class="es-btn es-btn-ghost" id="sessionUndo" style="margin-right:auto">Reabrir</button>' : '') +
        '<button class="es-btn" data-modal-close>Fechar</button>' +
        '<button class="es-btn es-btn-primary" id="sessionSave"></button>',
      onMount: function (wrap) {
        render(wrap);

        wrap.addEventListener('click', function (ev) {
          const seg = ev.target.closest('[data-action="session-mode"]');
          if (seg) { mode = seg.getAttribute('data-value'); render(wrap); }
        });

        wrap.querySelector('#sessionSave').addEventListener('click', function () {
          const detail = [];
          if (mode === 'detail') {
            plan.exercises.forEach(function (ex, i) {
              detail.push({
                name: ex,
                sets: val(wrap, 'sets', i),
                reps: val(wrap, 'reps', i),
                load: val(wrap, 'load', i),
                note: val(wrap, 'note', i)
              });
            });
          }

          const record = Sel.workoutDoneOn(targetDate, kind);
          if (record) {
            record.detail = detail;
            record.status = 'done';
          } else {
            S.db.workouts.push({
              id: U.uid('wo'), date: targetDate, kind: kind, name: plan.label,
              status: 'done', detail: detail, note: ''
            });
          }

          S.commit();
          E.Modal.close();
          E.Toast.success(plan.label + ' concluído em ' + U.fmtMedium(targetDate) + '.');
        });

        const undo = wrap.querySelector('#sessionUndo');
        if (undo) {
          undo.addEventListener('click', function () { E.Modal.close(); undoComplete(kind, targetDate); });
        }
      }
    });

    function field(label, name, i, value, placeholder, full) {
      return '<label class="block" style="' + (full ? '' : '') + '">' +
        '<span class="es-label">' + label + '</span>' +
        '<input class="es-input" style="height:36px" data-field="' + name + '" data-index="' + i + '" ' +
          'placeholder="' + U.esc(placeholder) + '" value="' + U.esc(value || '') + '">' +
      '</label>';
    }

    function val(wrap, name, i) {
      const el = wrap.querySelector('[data-field="' + name + '"][data-index="' + i + '"]');
      return el ? el.value.trim() : '';
    }
  }

  /* =========================================================================
     Conclusão rápida
     ========================================================================= */
  function quickComplete(kind, date) {
    const plan = S.db.workoutPlan[kind];
    if (!plan) return;
    if (Sel.workoutDoneOn(date, kind)) { E.Toast.info('Treino já concluído nesta data.'); return; }

    S.db.workouts.push({
      id: U.uid('wo'), date: date, kind: kind, name: plan.label,
      status: 'done', detail: [], note: ''
    });
    S.commit();
    E.Toast.success(plan.label + ' concluído.');
  }

  function undoComplete(kind, date) {
    const record = Sel.workoutDoneOn(date, kind);
    if (!record) return;

    const hasDetail = record.detail && record.detail.length > 0;
    const doUndo = function () {
      S.db.workouts = S.db.workouts.filter(function (w) { return w.id !== record.id; });
      S.commit();
      E.Toast.info('Sessão reaberta.');
    };

    if (hasDetail) {
      E.Modal.confirm({
        title: 'Reabrir treino',
        message: 'As séries, repetições e cargas registradas nesta sessão serão perdidas. Deseja continuar?',
        confirmLabel: 'Reabrir'
      }).then(function (ok) { if (ok) doUndo(); });
    } else {
      doUndo();
    }
  }

  /* =========================================================================
     Modal: corrida
     ========================================================================= */
  function openRunModal(id) {
    const isNew = !id;
    const existing = isNew ? null : S.db.runs.find(function (r) { return r.id === id; });
    if (!isNew && !existing) { E.Toast.error('Corrida não encontrada.'); return; }
    const base = existing || { date: U.today(), duration: '', distance: '', pace: '', note: '' };

    E.Modal.open({
      title: isNew ? 'Registrar corrida' : 'Editar corrida',
      subtitle: 'Sessão com progressão gradual',
      body:
        '<div class="es-field-row two">' +
          '<div class="es-field">' +
            '<label class="es-label" for="rnDate">Data</label>' +
            '<input class="es-input" type="date" id="rnDate" value="' + U.esc(base.date) + '">' +
          '</div>' +
          '<div class="es-field">' +
            '<label class="es-label" for="rnDur">Tempo total (min)</label>' +
            '<input class="es-input" type="number" id="rnDur" min="0" max="600" step="1" placeholder="Ex.: 30" ' +
              'value="' + U.esc(base.duration) + '">' +
          '</div>' +
        '</div>' +
        '<div class="es-field-row two">' +
          '<div class="es-field">' +
            '<label class="es-label" for="rnDist">Distância (km) — opcional</label>' +
            '<input class="es-input" type="number" id="rnDist" min="0" step="0.01" placeholder="Ex.: 3" ' +
              'value="' + U.esc(base.distance) + '">' +
          '</div>' +
          '<div class="es-field">' +
            '<label class="es-label" for="rnPace">Ritmo (min/km)</label>' +
            '<input class="es-input" id="rnPace" placeholder="calculado automaticamente" ' +
              'value="' + U.esc(base.pace) + '">' +
          '</div>' +
        '</div>' +
        '<div class="es-field">' +
          '<label class="es-label" for="rnNote">Observações (opcional)</label>' +
          '<textarea class="es-textarea" id="rnNote" maxlength="300" placeholder="Ex.: 2 min caminhada + 1 min corrida">' +
            U.esc(base.note) + '</textarea>' +
        '</div>' +
        '<p class="text-[12px] text-muted">Caminhada e intervalos leves contam como sessão concluída.</p>',
      footer:
        (isNew ? '' : '<button class="es-btn es-btn-danger" id="rnDelete" style="margin-right:auto">Excluir</button>') +
        '<button class="es-btn" data-modal-close>Cancelar</button>' +
        '<button class="es-btn es-btn-primary" id="rnSave">Salvar</button>',
      onMount: function (wrap) {
        const dur = wrap.querySelector('#rnDur');
        const dist = wrap.querySelector('#rnDist');
        const pace = wrap.querySelector('#rnPace');

        const calc = function () {
          const d = Number(dur.value), km = Number(dist.value);
          if (d > 0 && km > 0) pace.value = U.pace(d, km);
        };
        dur.addEventListener('input', calc);
        dist.addEventListener('input', calc);
        if (isNew) calc();

        wrap.querySelector('#rnSave').addEventListener('click', function () {
          const date = wrap.querySelector('#rnDate').value;
          const duration = Number(dur.value);
          const distance = dist.value === '' ? 0 : Number(dist.value);
          const paceVal = pace.value.trim();
          const note = wrap.querySelector('#rnNote').value.trim();

          if (!date) { E.Toast.error('Informe a data.'); return; }
          if (!isFinite(duration) || duration <= 0) { E.Toast.error('Informe o tempo total em minutos.'); return; }
          if (distance !== 0 && (!isFinite(distance) || distance <= 0)) {
            E.Toast.error('Distância inválida.'); return;
          }

          if (isNew) {
            S.db.runs.push({
              id: U.uid('rn'), date: date, duration: duration, distance: distance,
              pace: paceVal, note: note
            });
          } else {
            existing.date = date;
            existing.duration = duration;
            existing.distance = distance;
            existing.pace = paceVal;
            existing.note = note;
          }

          S.commit();
          E.Modal.close();
          E.Toast.success('Corrida registrada.');
        });

        const del = wrap.querySelector('#rnDelete');
        if (del) {
          del.addEventListener('click', function () {
            E.Modal.confirm({
              title: 'Excluir corrida',
              message: 'O registro desta sessão será removido. Esta ação não pode ser desfeita.',
              confirmLabel: 'Excluir'
            }).then(function (ok) {
              if (!ok) return;
              S.db.runs = S.db.runs.filter(function (r) { return r.id !== existing.id; });
              S.commit();
              E.Modal.close();
              E.Toast.info('Corrida excluída.');
            });
          });
        }
      }
    });
  }

  /* =========================================================================
     Modal: editar plano
     ========================================================================= */
  function openPlanModal(kind) {
    const session = S.db.workoutPlan[kind];
    if (!session) return;

    E.Modal.open({
      title: 'Editar ' + session.label,
      subtitle: 'Um exercício por linha — a ordem é preservada',
      width: '560px',
      body:
        '<div class="es-field-row two">' +
          '<div class="es-field">' +
            '<label class="es-label" for="plFocus">Foco</label>' +
            '<input class="es-input" id="plFocus" maxlength="120" value="' + U.esc(session.focus) + '">' +
          '</div>' +
          '<div class="es-field">' +
            '<label class="es-label" for="plDay">Dia da semana</label>' +
            '<select class="es-select" id="plDay">' +
              U.DIAS.map(function (d, i) {
                return '<option value="' + i + '"' +
                  (S.db.settings.trainingDays[kind] === i ? ' selected' : '') + '>' + U.esc(d) + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="es-field">' +
          '<label class="es-label" for="plList">Exercícios</label>' +
          '<textarea class="es-textarea" id="plList" style="min-height:220px">' +
            U.esc(session.exercises.join('\n')) + '</textarea>' +
        '</div>' +
        '<p class="text-[12px] text-muted">Os exercícios atuais estão pré-preenchidos. Salvar substitui a lista.</p>',
      footer:
        '<button class="es-btn" data-modal-close>Cancelar</button>' +
        '<button class="es-btn es-btn-primary" id="plSave">Salvar plano</button>',
      onMount: function (wrap) {
        wrap.querySelector('#plSave').addEventListener('click', function () {
          const list = wrap.querySelector('#plList').value
            .split('\n').map(function (s) { return s.trim(); }).filter(Boolean);

          if (!list.length) { E.Toast.error('O plano precisa de ao menos um exercício.'); return; }

          session.focus = wrap.querySelector('#plFocus').value.trim() || session.focus;
          session.exercises = list;
          S.db.settings.trainingDays[kind] = Number(wrap.querySelector('#plDay').value);
          session.day = S.db.settings.trainingDays[kind];

          S.commit();
          E.Modal.close();
          E.Toast.success(session.label + ' atualizado.');
        });
      }
    });
  }

  /* =========================================================================
     Interações
     ========================================================================= */
  function bind(view, today) {
    view.addEventListener('click', function (ev) {
      const btn = ev.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const kind = btn.getAttribute('data-kind');
      const id = btn.getAttribute('data-id');
      const date = btn.getAttribute('data-date') || today;

      switch (action) {
        case 'open-session': openSession(kind, today); break;
        case 'complete-session': quickComplete(kind, date); break;
        case 'undo-session': undoComplete(kind, date); break;
        case 'edit-plan': openPlanModal(kind); break;
        case 'new-run': openRunModal(); break;
        case 'edit-run': openRunModal(id); break;

        case 'del-run':
          E.Modal.confirm({
            title: 'Excluir corrida',
            message: 'O registro será removido do histórico. Esta ação não pode ser desfeita.',
            confirmLabel: 'Excluir'
          }).then(function (ok) {
            if (!ok) return;
            S.db.runs = S.db.runs.filter(function (r) { return r.id !== id; });
            S.commit();
            E.Toast.info('Corrida excluída.');
          });
          break;

        case 'del-workout':
          E.Modal.confirm({
            title: 'Excluir registro de treino',
            message: 'O treino e suas cargas registradas serão removidos. Esta ação não pode ser desfeita.',
            confirmLabel: 'Excluir'
          }).then(function (ok) {
            if (!ok) return;
            S.db.workouts = S.db.workouts.filter(function (w) { return w.id !== id; });
            S.commit();
            E.Toast.info('Registro excluído.');
          });
          break;
      }
    });
  }

  E.Training = Training;
})(window);
