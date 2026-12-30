/* =========================================================================
   ESPADIM — Módulo: Estudos
   ========================================================================= */
(function (global) {
  'use strict';

  const E = global.ESPADIM;
  const U = E.U;
  const C = E.Cards;
  const S = E.State;
  const Sel = E.Select;

  const Studies = {
    meta: { title: 'Estudos', subtitle: 'Acompanhamento da preparação para a EsPCEx' },

    render: function (view) {
      const proj = Sel.studyProjection();
      const logs = S.db.studyLogs.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
      const mocks = Sel.mocksSorted();

      view.innerHTML =
        '<div class="grid grid-cols-1 lg:grid-cols-3 gap-5">' +
          '<div class="lg:col-span-2">' + weeklyHTML(proj) + '</div>' +
          '<div>' + leagueMiniHTML() + '</div>' +
        '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">' +
          '<div class="lg:col-span-2">' + dailyHTML(logs) + '</div>' +
          '<div>' + goalHTML() + '</div>' +
        '</div>' +

        '<div class="mt-5">' + mocksHTML(mocks) + '</div>';

      bind(view);
    },

    openQuickLog: openQuickLog,
    openMockModal: openMockModal
  };

  /* =========================================================================
     Resumo semanal
     ========================================================================= */
  function weeklyHTML(proj) {
    const hasGoal = proj.goal > 0;
    const paceChip = !hasGoal
      ? '<span class="es-chip">Meta não configurada</span>'
      : proj.pace === 'above' ? '<span class="es-chip es-chip-olive"><span class="es-chip-dot"></span>Acima do ritmo</span>'
      : proj.pace === 'on' ? '<span class="es-chip es-chip-steel"><span class="es-chip-dot"></span>No ritmo</span>'
      : '<span class="es-chip es-chip-warn"><span class="es-chip-dot"></span>Abaixo do ritmo</span>';

    const logsWeek = Sel.studyInWeek();

    return '' +
      '<section class="es-card es-accent es-card-pad h-full">' +
        C.sectionHead('Resumo semanal', {
          sub: U.fmtDayMonth(U.parseISO(proj.range.start)) + ' – ' + U.fmtDayMonth(U.parseISO(proj.range.end)),
          action: '<button class="es-btn es-btn-sm es-btn-primary" data-action="new-study">' + C.icon('plus') + 'Registrar horas</button>'
        }) +

        '<div class="grid grid-cols-2 md:grid-cols-4 gap-4">' +
          statBlock('Total registrado', hasGoal || proj.hours ? U.hrs(proj.hours) : '—', logsWeek.length + ' registro(s)') +
          statBlock('Meta semanal', hasGoal ? U.hrs(proj.goal) : '—', hasGoal ? 'Configurada' : 'Defina em Configurações') +
          statBlock('Atingido', hasGoal && proj.percent !== null ? proj.percent + '%' : '—', hasGoal ? 'da meta da semana' : 'sem meta definida') +
          statBlock('Projeção até domingo', hasGoal ? U.hrs(proj.projected) : '—', hasGoal ? 'com base no seu ritmo' : 'registre horas para projetar') +
        '</div>' +

        '<div class="mt-5 pt-5" style="border-top:1px solid var(--line)">' +
          '<div class="flex items-center justify-between gap-3 mb-2.5 flex-wrap">' +
            '<span class="es-eyebrow">Progresso da meta</span>' + paceChip +
          '</div>' +
          C.progress(hasGoal ? proj.percent : 0) +
          '<p class="text-[12.5px] text-muted mt-2.5">' +
            (hasGoal
              ? 'Faltam ' + U.hrs(Math.max(0, proj.goal - proj.hours)) + ' para a meta. ' +
                'Ritmo atual projetado: ' + U.hrs(proj.projected) + ' até domingo.'
              : 'Cadastre sua meta semanal de horas para acompanhar o ritmo e a projeção.') +
          '</p>' +
        '</div>' +
      '</section>';
  }

  function statBlock(label, value, sub) {
    return '<div>' +
      '<p class="es-eyebrow">' + U.esc(label) + '</p>' +
      '<p class="es-metric-sm mt-1.5">' + U.esc(String(value)) + '</p>' +
      '<p class="text-[12px] text-muted mt-0.5">' + U.esc(sub) + '</p>' +
    '</div>';
  }

  /* =========================================================================
     Registro diário
     ========================================================================= */
  function dailyHTML(logs) {
    const recent = logs.slice(0, 12);

    const list = recent.length
      ? '<div>' + recent.map(function (l) {
          return '<div class="flex items-center gap-3 py-2.5 border-b border-line last:border-0">' +
            '<span class="w-[74px] text-[13px] tabular-nums text-muted shrink-0">' + U.esc(U.fmtMedium(l.date)) + '</span>' +
            '<span class="flex-1 text-[13.5px] font-medium tabular-nums">' + U.hrs(l.hours) + '</span>' +
            '<span class="flex-1 text-[12.5px] text-muted truncate hidden sm:block">' + U.esc(l.note || '') + '</span>' +
            '<button class="es-icon-btn" data-action="del-study" data-id="' + l.id + '" aria-label="Excluir registro" ' +
              'title="Excluir">' + C.icon('trash') + '</button>' +
          '</div>';
        }).join('') + '</div>'
      : C.empty({
          title: 'Nenhuma hora registrada',
          text: 'Registre suas horas de estudo para acompanhar o progresso.',
          action: { label: 'Registrar horas', action: 'new-study' },
          actionPrimary: true
        });

    return '' +
      '<section class="es-card es-accent es-card-pad h-full">' +
        C.sectionHead('Registros de estudo', { sub: 'Mais recentes primeiro' }) +
        list +
        (logs.length > 12
          ? '<div class="mt-4 text-center"><button class="es-btn es-btn-sm" data-action="toggle-all-study">' +
              'Ver todos (' + logs.length + ')</button></div>'
          : '') +
      '</section>';
  }

  /* =========================================================================
     Meta semanal
     ========================================================================= */
  function goalHTML() {
    const goal = S.db.settings.weeklyStudyGoal;
    return '' +
      '<section class="es-card es-accent es-card-pad h-full">' +
        C.sectionHead('Meta semanal', { sub: 'Horas de estudo por semana' }) +
        '<p class="es-metric">' + (goal > 0 ? U.hrs(goal) : '—') + '</p>' +
        '<p class="text-[12.5px] text-muted mt-1.5">' +
          (goal > 0 ? 'Ajustável conforme a orientação do programa.' : 'Nenhuma meta cadastrada ainda.') +
        '</p>' +
        '<div class="mt-4 flex flex-col gap-2">' +
          '<button class="es-btn es-btn-sm es-btn-primary" data-action="edit-goal">' +
            (goal > 0 ? 'Ajustar meta' : 'Cadastrar meta') + '</button>' +
          '<a href="#/settings" class="es-btn es-btn-sm">Abrir configurações</a>' +
        '</div>' +
      '</section>';
  }

  /* =========================================================================
     Liga e ranking (atualização manual)
     ========================================================================= */
  function leagueMiniHTML() {
    const lg = S.currentLeague();
    const p = S.db.profile;

    return '' +
      '<section class="es-card es-accent es-card-pad h-full">' +
        C.sectionHead('Liga e ranking', { sub: 'Atualização manual' }) +
        '<div class="flex items-center gap-3.5 min-w-0">' +
          C.leagueTile(lg ? lg.id : null, 46) +
          '<div class="min-w-0">' +
            '<p class="text-[16px] font-semibold">' + U.esc(lg ? lg.name : 'Não definida') + '</p>' +
            '<p class="text-[12.5px] text-muted">' +
              (p.rank ? p.rank + 'º no ranking' : 'Posição não registrada') + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="mt-3.5 text-[12.5px] text-muted">' +
          (p.rankUpdatedAt
            ? 'Última atualização em ' + U.esc(U.fmtMedium(p.rankUpdatedAt)) + '.'
            : 'Nenhuma atualização registrada.') +
        '</div>' +
        '<div class="mt-4 flex flex-col gap-2">' +
          '<button class="es-btn es-btn-sm es-btn-primary" data-action="update-league">Atualizar liga e posição</button>' +
          '<a href="#/leagues" class="es-btn es-btn-sm">Ver histórico de ligas</a>' +
        '</div>' +
      '</section>';
  }

  /* =========================================================================
     Simulados
     ========================================================================= */
  function mocksHTML(mocks) {
    let content;

    if (!mocks.length) {
      content = C.empty({
        title: 'Nenhum simulado registrado',
        text: 'Registre nome, data e aproveitamento para ver sua curva de evolução.',
        action: { label: 'Registrar simulado', action: 'new-mock' },
        actionPrimary: true
      });
    } else {
      const series = mocks.slice().reverse().map(function (m) {
        return {
          label: U.fmtDayMonth(U.parseISO(m.date)),
          value: m.percent !== null ? m.percent : U.num(m.score)
        };
      });

      content =
        '<div class="grid grid-cols-1 xl:grid-cols-2 gap-6">' +
          '<div>' +
            '<p class="es-eyebrow mb-3">Evolução do aproveitamento (%)</p>' +
            E.Charts.line(series, { color: E.Charts.PALETTE.steel, height: 210, suffix: '%', aria: 'Evolução dos simulados' }) +
          '</div>' +
          '<div class="overflow-x-auto es-scroll">' +
            '<table class="es-table">' +
              '<thead><tr>' +
                '<th>Simulado</th><th>Data</th><th class="num">Nota</th><th class="num">%</th><th></th>' +
              '</tr></thead>' +
              '<tbody>' +
                mocks.map(function (m) {
                  return '<tr>' +
                    '<td class="font-medium max-w-[180px] truncate">' + U.esc(m.name) + '</td>' +
                    '<td class="text-muted tabular-nums">' + U.esc(U.fmtMedium(m.date)) + '</td>' +
                    '<td class="num">' + (m.score !== null ? U.esc(m.score) : '—') + '</td>' +
                    '<td class="num font-semibold">' + (m.percent !== null ? U.esc(m.percent) + '%' : '—') + '</td>' +
                    '<td class="num"><div class="es-row-actions justify-end">' +
                      '<button class="es-icon-btn" data-action="edit-mock" data-id="' + m.id + '" aria-label="Editar">' +
                        C.icon('edit') + '</button>' +
                      '<button class="es-icon-btn" data-action="del-mock" data-id="' + m.id + '" aria-label="Excluir">' +
                        C.icon('trash') + '</button>' +
                    '</div></td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>';
    }

    return '' +
      '<section class="es-card es-accent es-card-pad">' +
        C.sectionHead('Simulados', {
          sub: mocks.length + ' registrado(s) no histórico',
          action: '<button class="es-btn es-btn-sm es-btn-primary" data-action="new-mock">' + C.icon('plus') + 'Novo simulado</button>'
        }) +
        content +
      '</section>';
  }

  /* =========================================================================
     Modal: registro rápido de estudo
     ========================================================================= */
  function openQuickLog(opts) {
    opts = opts || {};
    E.Modal.open({
      title: 'Registrar horas de estudo',
      subtitle: 'Registro diário rápido',
      body:
        '<div class="es-field-row two">' +
          '<div class="es-field">' +
            '<label class="es-label" for="stDate">Data</label>' +
            '<input class="es-input" type="date" id="stDate" value="' + U.esc(opts.date || U.today()) + '">' +
          '</div>' +
          '<div class="es-field">' +
            '<label class="es-label" for="stHours">Horas</label>' +
            '<input class="es-input" type="number" id="stHours" min="0" max="24" step="0.5" placeholder="Ex.: 2,5" ' +
              'value="' + U.esc(opts.hours || '') + '">' +
          '</div>' +
        '</div>' +
        '<div class="es-field">' +
          '<label class="es-label" for="stNote">Observação (opcional)</label>' +
          '<input class="es-input" id="stNote" maxlength="300" placeholder="Ex.: Matemática e física" value="' +
            U.esc(opts.note || '') + '">' +
        '</div>',
      footer:
        '<button class="es-btn" data-modal-close>Cancelar</button>' +
        '<button class="es-btn es-btn-primary" id="stSave">Salvar registro</button>',
      onMount: function (wrap) {
        wrap.querySelector('#stSave').addEventListener('click', function () {
          const date = wrap.querySelector('#stDate').value;
          const rawHours = wrap.querySelector('#stHours').value.replace(',', '.');
          const hours = Number(rawHours);
          const note = wrap.querySelector('#stNote').value.trim();

          if (!date) { E.Toast.error('Informe a data.'); return; }
          if (!isFinite(hours) || hours <= 0) { E.Toast.error('Informe a quantidade de horas.'); return; }
          if (hours > 24) { E.Toast.error('A quantidade de horas não pode ultrapassar 24.'); return; }

          const existing = S.db.studyLogs.find(function (l) { return l.date === date; });
          if (existing && !opts.allowDuplicate) {
            existing.hours = U.round(existing.hours + hours, 2);
            if (note) existing.note = note;
          } else {
            S.db.studyLogs.push({ id: U.uid('st'), date: date, hours: hours, note: note });
          }

          S.commit();
          E.Modal.close();
          E.Toast.success(U.hrs(hours) + ' registradas em ' + U.fmtMedium(date) + '.');
        });
      }
    });
  }

  /* =========================================================================
     Modal: simulado
     ========================================================================= */
  function openMockModal(id) {
    const isNew = !id;
    const existing = isNew ? null : S.db.mockTests.find(function (m) { return m.id === id; });
    if (!isNew && !existing) { E.Toast.error('Simulado não encontrado.'); return; }

    const base = existing || { name: '', date: U.today(), score: null, percent: null, note: '' };

    E.Modal.open({
      title: isNew ? 'Novo simulado' : 'Editar simulado',
      body:
        '<div class="es-field">' +
          '<label class="es-label" for="mkName">Nome ou identificação</label>' +
          '<input class="es-input" id="mkName" maxlength="120" placeholder="Ex.: Simulado 3 — Física" ' +
            'value="' + U.esc(base.name) + '">' +
        '</div>' +
        '<div class="es-field-row three">' +
          '<div class="es-field">' +
            '<label class="es-label" for="mkDate">Data</label>' +
            '<input class="es-input" type="date" id="mkDate" value="' + U.esc(base.date) + '">' +
          '</div>' +
          '<div class="es-field">' +
            '<label class="es-label" for="mkScore">Pontuação</label>' +
            '<input class="es-input" type="number" id="mkScore" min="0" step="0.1" placeholder="0" ' +
              'value="' + (base.score !== null ? U.esc(base.score) : '') + '">' +
          '</div>' +
          '<div class="es-field">' +
            '<label class="es-label" for="mkPercent">Aproveitamento (%)</label>' +
            '<input class="es-input" type="number" id="mkPercent" min="0" max="100" step="0.1" placeholder="0" ' +
              'value="' + (base.percent !== null ? U.esc(base.percent) : '') + '">' +
          '</div>' +
        '</div>' +
        '<div class="es-field">' +
          '<label class="es-label" for="mkNote">Observações (opcional)</label>' +
          '<textarea class="es-textarea" id="mkNote" maxlength="300" placeholder="Comentários sobre o desempenho">' +
            U.esc(base.note) + '</textarea>' +
        '</div>',
      footer:
        (isNew ? '' : '<button class="es-btn es-btn-danger" id="mkDelete" style="margin-right:auto">Excluir</button>') +
        '<button class="es-btn" data-modal-close>Cancelar</button>' +
        '<button class="es-btn es-btn-primary" id="mkSave">Salvar</button>',
      onMount: function (wrap) {
        const scoreEl = wrap.querySelector('#mkScore');
        const pctEl = wrap.querySelector('#mkPercent');

        scoreEl.addEventListener('input', function () {
          const v = Number(scoreEl.value);
          if (scoreEl.value !== '' && isFinite(v) && v >= 0 && v <= 100 && pctEl.value === '') {
            pctEl.value = String(v);
          }
        });

        wrap.querySelector('#mkSave').addEventListener('click', function () {
          const name = wrap.querySelector('#mkName').value.trim();
          const date = wrap.querySelector('#mkDate').value;
          const scoreRaw = wrap.querySelector('#mkScore').value.replace(',', '.');
          const pctRaw = wrap.querySelector('#mkPercent').value.replace(',', '.');
          const note = wrap.querySelector('#mkNote').value.trim();

          if (!date) { E.Toast.error('Informe a data do simulado.'); return; }

          const score = scoreRaw === '' ? null : Number(scoreRaw);
          let percent = pctRaw === '' ? null : Number(pctRaw);
          if (percent === null && score !== null && score <= 100) percent = score;

          if (score !== null && !isFinite(score)) { E.Toast.error('Pontuação inválida.'); return; }
          if (percent !== null && (!isFinite(percent) || percent < 0 || percent > 100)) {
            E.Toast.error('Informe um aproveitamento entre 0 e 100.'); return;
          }

          if (isNew) {
            S.db.mockTests.push({
              id: U.uid('mt'), name: name || 'Simulado', date: date,
              score: score, percent: percent, note: note
            });
          } else {
            existing.name = name || existing.name;
            existing.date = date;
            existing.score = score;
            existing.percent = percent;
            existing.note = note;
          }

          S.commit();
          E.Modal.close();
          E.Toast.success(isNew ? 'Simulado registrado.' : 'Simulado atualizado.');
        });

        const del = wrap.querySelector('#mkDelete');
        if (del) {
          del.addEventListener('click', function () {
            E.Modal.confirm({
              title: 'Excluir simulado',
              message: 'O registro “' + existing.name + '” será removido do histórico. Esta ação não pode ser desfeita.',
              confirmLabel: 'Excluir'
            }).then(function (ok) {
              if (!ok) return;
              S.db.mockTests = S.db.mockTests.filter(function (m) { return m.id !== existing.id; });
              S.commit();
              E.Modal.close();
              E.Toast.info('Simulado excluído.');
            });
          });
        }
      }
    });
  }

  /* =========================================================================
     Modal: meta semanal
     ========================================================================= */
  function openGoalModal() {
    const current = S.db.settings.weeklyStudyGoal;
    E.Modal.open({
      title: 'Meta semanal de estudos',
      subtitle: 'Horas por semana — ajustável conforme a orientação',
      body:
        '<div class="es-field">' +
          '<label class="es-label" for="goalVal">Horas por semana</label>' +
          '<input class="es-input" type="number" id="goalVal" min="0" max="168" step="0.5" ' +
            'placeholder="Ex.: 10" value="' + (current !== null ? U.esc(current) : '') + '">' +
        '</div>' +
        '<p class="text-[12.5px] text-muted">Deixe em branco para remover a meta. ' +
          'O ESPADIM acompanha o resultado geral da semana.</p>',
      footer:
        '<button class="es-btn" data-modal-close>Cancelar</button>' +
        '<button class="es-btn es-btn-primary" id="goalSave">Salvar meta</button>',
      onMount: function (wrap) {
        wrap.querySelector('#goalSave').addEventListener('click', function () {
          const raw = wrap.querySelector('#goalVal').value.replace(',', '.').trim();
          if (raw === '') {
            S.db.settings.weeklyStudyGoal = null;
          } else {
            const v = Number(raw);
            if (!isFinite(v) || v < 0 || v > 168) { E.Toast.error('Informe um valor entre 0 e 168 horas.'); return; }
            S.db.settings.weeklyStudyGoal = v;
          }
          S.commit();
          E.Modal.close();
          E.Toast.success('Meta semanal atualizada.');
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

      switch (action) {
        case 'new-study': openQuickLog(); break;
        case 'new-mock': openMockModal(); break;
        case 'edit-mock': openMockModal(id); break;
        case 'edit-goal': openGoalModal(); break;

        case 'update-league':
          if (E.Leagues) E.Leagues.openUpdateModal();
          break;

        case 'del-study':
          E.Modal.confirm({
            title: 'Excluir registro de estudo',
            message: 'Este registro de horas será removido. Esta ação não pode ser desfeita.',
            confirmLabel: 'Excluir'
          }).then(function (ok) {
            if (!ok) return;
            S.db.studyLogs = S.db.studyLogs.filter(function (l) { return l.id !== id; });
            S.commit();
            E.Toast.info('Registro excluído.');
          });
          break;

        case 'del-mock':
          E.Modal.confirm({
            title: 'Excluir simulado',
            message: 'O registro será removido do histórico. Esta ação não pode ser desfeita.',
            confirmLabel: 'Excluir'
          }).then(function (ok) {
            if (!ok) return;
            S.db.mockTests = S.db.mockTests.filter(function (m) { return m.id !== id; });
            S.commit();
            E.Toast.info('Simulado excluído.');
          });
          break;

        case 'toggle-all-study':
          showAllLogs(view, btn);
          break;
      }
    });
  }

  function showAllLogs(view, btn) {
    const logs = S.db.studyLogs.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    const host = btn.closest('section');
    const listHost = host.querySelector('.es-empty') ? host : host;
    /* Re-render simples: lista completa. */
    const container = btn.parentNode;
    container.insertAdjacentHTML('beforebegin',
      '<div>' + logs.slice(12).map(function (l) {
        return '<div class="flex items-center gap-3 py-2.5 border-b border-line last:border-0">' +
          '<span class="w-[74px] text-[13px] tabular-nums text-muted shrink-0">' + U.esc(U.fmtMedium(l.date)) + '</span>' +
          '<span class="flex-1 text-[13.5px] font-medium tabular-nums">' + U.hrs(l.hours) + '</span>' +
          '<span class="flex-1 text-[12.5px] text-muted truncate hidden sm:block">' + U.esc(l.note || '') + '</span>' +
          '<button class="es-icon-btn" data-action="del-study" data-id="' + l.id + '" aria-label="Excluir registro">' +
            C.icon('trash') + '</button>' +
        '</div>';
      }).join('') + '</div>');
    btn.remove();
    void listHost;
  }

  E.Studies = Studies;
})(window);
