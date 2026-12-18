/**
 * app.js - Lógica Central do Tabuleiro Gamificado Missão Dezembro 2026
 * 
 * Gerencia:
 * - Estrutura de dados das frentes e tarefas
 * - Movimentação visual dos pinos no tabuleiro Ludo
 * - Banco de mensagens engraçadas e motivacionais
 * - Efeitos sonoros via Web Audio API (com proteção try/catch)
 * - Efeitos visuais de confete (canvas-confetti)
 * - Integração bidirecional com a camada sync.js (tempo real)
 */

// ==========================================================================
// DADOS DAS FRENTES, TAREFAS E MENSAGENS ENGRAÇADAS
// ==========================================================================

const GAME_DATA = {
  green: {
    id: 'green',
    name: 'Projetos',
    color: '#529977',
    emoji: '🌿',
    tasks: [
      {
        id: 'green_1',
        title: 'Apresentação fotografia + desdobre com IA',
        cheer: '📸 Apresentação de fotografia + desdobre com IA concluída! O olhar artístico encontrou o futuro e o resultado ficou de cinema!',
        diceCheer: 'Fotografia + IA no ponto! O time Projetos tá entregando estética de outro planeta!'
      },
      {
        id: 'green_2',
        title: 'Apresentação prospecção ilustração',
        cheer: '🎨 Apresentação de prospecção de ilustração finalizada! Traço fino, narrativa forte e cliente pronto pra fechar!',
        diceCheer: 'Prospecção de ilustração na mesa! Quem segura esse traço do time Projetos?!'
      },
      {
        id: 'green_3',
        title: 'Estruturação prospecção brinquedo',
        cheer: '🧸 Estruturação da prospecção de brinquedo concluída! Criatividade lúdica com estratégia de gente grande!',
        diceCheer: 'Brinquedo estruturado e pronto pra encantar! O time Projetos não brinca em serviço!'
      },
      {
        id: 'green_4',
        title: 'Pesquisa de referencias e esboços Megara',
        cheer: '✏️ Pesquisa de referências e esboços da Megara entregues! A base visual ficou tão rica que já dá pra sentir a alma do projeto!',
        diceCheer: 'Megara ganhando forma nos esboços! Cada referência é um passo rumo ao épico!'
      },
      {
        id: 'green_5',
        title: 'Template padrão de apresentações básicas para uso interno',
        cheer: '📐 Template padrão de apresentações internas pronto! Agora todo deck da casa vai sair alinhado na régua!',
        diceCheer: 'Template interno nos trinques! Produtividade e beleza andando de mãos dadas!'
      }
    ]
  },

  red: {
    id: 'red',
    name: 'Mídias',
    color: '#df633c',
    emoji: '🔥',
    tasks: [
      {
        id: 'red_1',
        title: 'Páginas Home, Sobre, Contato',
        cheer: '🌐 Páginas Home, Sobre e Contato no ar! A vitrine da Offsete agora acolhe cada visitante com estilo!',
        diceCheer: 'Home, Sobre e Contato prontas! A casa digital tá impecável!'
      },
      {
        id: 'red_2',
        title: 'Páginas Portfólio: total 11',
        cheer: '🖼️ Todas as 11 páginas de Portfólio entregues! Um desfile de projetos que faz qualquer cliente suspirar!',
        diceCheer: '11 páginas de Portfólio no bolso! É vitrine de respeito que chama!'
      },
      {
        id: 'red_3',
        title: 'Páginas Projetos: 9',
        cheer: '🚀 Bloco de 9 páginas de Projetos finalizado! Ritmo alucinante e qualidade lá no teto!',
        diceCheer: '9 páginas de Projetos entregues! O time Mídias tá voando baixo!'
      },
      {
        id: 'red_4',
        title: 'Páginas Projetos: 8',
        cheer: '⚡ Mais 8 páginas de Projetos concluídas! A esteira criativa não para um segundo!',
        diceCheer: 'Mais 8 páginas na conta! A consistência do time Mídias é surreal!'
      },
      {
        id: 'red_5',
        title: 'Páginas Projetos: 8',
        cheer: '🏆 Últimas 8 páginas de Projetos finalizadas! O site inteiro ganhou vida e potência máxima!',
        diceCheer: 'Fechando as 8 páginas finais de Projetos com chave de ouro!'
      }
    ]
  },

  blue: {
    id: 'blue',
    name: 'Zelo',
    color: '#4783aa',
    emoji: '💎',
    tasks: [
      {
        id: 'blue_1',
        title: 'Workspace 2026',
        cheer: '🗂️ Workspace 2026 estruturado! Casa arrumada, fluxos claros e paz operacional garantida!',
        diceCheer: 'Workspace 2026 rodando liso! Organização que dá gosto de ver!'
      },
      {
        id: 'blue_2',
        title: 'Fluxograma funcional para as frentes 2027',
        cheer: '🗺️ Fluxograma funcional das frentes 2027 concluído! O futuro já tem mapa, rota e clareza!',
        diceCheer: '2027 já tá desenhado no fluxograma! Visão de longo prazo é outro nível!'
      },
      {
        id: 'blue_3',
        title: 'Aprovar e aplicar nova organização drive',
        cheer: '📁 Nova organização do Drive aprovada e aplicada! Nunca mais ninguém vai perguntar "onde tá aquele arquivo?"!',
        diceCheer: 'Drive organizado é sinônimo de paz de espírito e zero retrabalho!'
      },
      {
        id: 'blue_4',
        title: 'Segurança e logins',
        cheer: '🔐 Segurança e logins blindados! Cofre trancado, acessos em dia e tranquilidade total pra equipe!',
        diceCheer: 'Segurança e logins em ordem! Ninguém passa pela defesa do time Zelo!'
      },
      {
        id: 'blue_5',
        title: 'Propor Encontro Offsete',
        cheer: '🥂 Proposta do Encontro Offsete lançada! Hora de celebrar, alinhar e fortalecer os laços da equipe!',
        diceCheer: 'Encontro Offsete proposto! União e celebração pra fechar o ciclo com alma!'
      }
    ]
  },

  yellow: {
    id: 'yellow',
    name: 'Loja',
    color: '#f3c159',
    emoji: '🛍️',
    tasks: [
      {
        id: 'yellow_1',
        title: 'Criação de planilha de Pedidos (pedidos, cliente, valor)',
        cheer: '📊 Planilha de pedidos no ar! Agora cada venda tem nome, sobrenome e valor na ponta do lápis!',
        diceCheer: 'Planilha de pedidos organizada! Controle financeiro da Loja tá brilhando!'
      },
      {
        id: 'yellow_2',
        title: 'Criação de Notion de acompanhamento de Status dos Pedidos',
        cheer: '📋 Notion de status dos pedidos criado! Da produção à entrega, nada escapa do radar da Loja!',
        diceCheer: 'Notion rodando liso! Cada pedido acompanhado com carinho do início ao fim!'
      },
      {
        id: 'yellow_3',
        title: 'Criação de Planilha de precificação de Produtos',
        cheer: '💰 Planilha de precificação pronta! Margem saudável, preço justo e zero chute na hora de vender!',
        diceCheer: 'Precificação na régua! A matemática da Loja agora trabalha a nosso favor!'
      },
      {
        id: 'yellow_4',
        title: 'Pesquisa de Plataformas de e-commerce',
        cheer: '🛒 Pesquisa de plataformas de e-commerce concluída! A vitrine digital perfeita já tá no horizonte!',
        diceCheer: 'Plataformas mapeadas! A Loja vai entrar no ar com a melhor estrutura possível!'
      },
      {
        id: 'yellow_5',
        title: 'Pesquisa de nichos, produtos e modelos de negócios de produção artística ("starterpacks" ou "lootbox" "mailclub" de fandoms, influencers, e estúdios de Design)',
        cheer: '🎁 Pesquisa de nichos e modelos artísticos finalizada! Starterpacks, lootboxes e mailclubs prontos pra virar desejo puro!',
        diceCheer: 'Modelos de produção artística mapeados! A Loja tá nascendo com alma de colecionador!'
      }
    ]
  }
};

// Frases aleatórias do "Dado da Motivação"
const DICE_QUOTES = [
  "🎲 'Quem não arrisca uma tarefa concluída não chega no réveillon de 2026 de cabeça erguida!'",
  "🎲 'A meta de Dezembro tá cada vez mais perto. Respira fundo, toma uma água e bora pra cima!'",
  "🎲 'O dado rolou 6: Isso significa que a próxima tarefa concluída vale em dobro no orgulho da equipe!'",
  "🎲 'Café tomado, foco ativado! Cada pino que anda é um motivo a mais pra gente comemorar!'",
  "🎲 'O time tá entrosado demais. Dezembro de 2026 não é um sonho distante, é compromisso agendado!'",
  "🎲 'Dica do mestre do jogo: Ajude o pino do seu vizinho se você já adiantou as suas tarefas!'"
];

// ==========================================================================
// GERENCIADOR DE ÁUDIO SINTETIZADO (Web Audio API)
// ==========================================================================

class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  _ensureContext() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    } catch (e) {
      console.warn('AudioContext não disponível:', e);
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playPawnStep() {
    if (!this.enabled) return;
    try {
      this._ensureContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.15);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.16);
    } catch (e) {
      // Ignora silenciosamente se o navegador restringir áudio
    }
  }

  playTaskComplete() {
    if (!this.enabled) return;
    try {
      this._ensureContext();
      if (!this.ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.50];
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const start = now + (idx * 0.08);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.3, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(start);
        osc.stop(start + 0.26);
      });
    } catch (e) {
      // Ignora silenciosamente
    }
  }

  playVictory() {
    if (!this.enabled) return;
    try {
      this._ensureContext();
      if (!this.ctx) return;

      const fanfare = [
        { f: 523.25, d: 0.15 },
        { f: 523.25, d: 0.15 },
        { f: 523.25, d: 0.15 },
        { f: 659.25, d: 0.4 },
        { f: 783.99, d: 0.2 },
        { f: 1046.50, d: 0.8 }
      ];

      let t = this.ctx.currentTime;
      fanfare.forEach((n) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.f, t);

        gain.gain.setValueAtTime(0.35, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + n.d);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t);
        osc.stop(t + n.d);

        t += n.d * 0.9;
      });
    } catch (e) {
      // Ignora silenciosamente
    }
  }

  playDice() {
    if (!this.enabled) return;
    try {
      this._ensureContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      for (let i = 0; i < 5; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const time = now + (i * 0.05);

        osc.type = 'square';
        osc.frequency.setValueAtTime(300 + (Math.random() * 200), time);

        gain.gain.setValueAtTime(0.15, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.04);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(time);
        osc.stop(time + 0.05);
      }
    } catch (e) {
      // Ignora silenciosamente
    }
  }
}

// ==========================================================================
// APLICAÇÃO PRINCIPAL (JOGUIN)
// ==========================================================================

class JoguinApp {
  constructor() {
    this.sound = new SoundFX();
    
    // Estado inicial padrão
    this.state = {
      completedTasks: {},
      history: [],
      lastCheer: {
        text: "Bem-vindos ao tabuleiro da virada! O objetivo coletivo é levar todos os 4 pinos até o centro na Missão Offsete 2026. Quem vai dar o primeiro passo?!",
        author: "O Juiz do Jogo 🎲"
      }
    };

    this.cacheDOMElements();
    this.renderTaskChecklists();
    this.bindEvents();
    this.initSync();
  }

  /**
   * Garante a integridade dos dados da aplicação mesmo que venham corrompidos ou parciais
   */
  ensureStateHealth() {
    if (!this.state || typeof this.state !== 'object') {
      this.state = {};
    }
    if (!this.state.completedTasks || typeof this.state.completedTasks !== 'object') {
      this.state.completedTasks = {};
    }
    if (!Array.isArray(this.state.history)) {
      this.state.history = [];
    }
    if (!this.state.lastCheer || typeof this.state.lastCheer !== 'object') {
      this.state.lastCheer = {
        text: "Bem-vindos ao tabuleiro da virada! O objetivo coletivo é levar todos os 4 pinos até o centro na Missão Offsete 2026. Quem vai dar o primeiro passo?!",
        author: "O Juiz do Jogo 🎲"
      };
    }
  }

  cacheDOMElements() {
    // Header & Stats
    this.globalProgressText = document.getElementById('global-progress-text');
    this.globalProgressBar = document.getElementById('global-progress-bar');
    this.btnSyncStatus = document.getElementById('btn-sync-status');
    this.syncDot = document.getElementById('sync-dot');
    this.syncLabel = document.getElementById('sync-label');
    this.btnSoundToggle = document.getElementById('btn-sound-toggle');
    this.btnRollDice = document.getElementById('btn-roll-dice');

    // Sidebar
    this.cheerText = document.getElementById('cheer-text');
    this.cheerAuthor = document.getElementById('cheer-author');
    this.feedList = document.getElementById('feed-list');
    this.btnResetGame = document.getElementById('btn-reset-game');

    // Modais
    this.celebrationModal = document.getElementById('celebration-modal');
    this.modalEmoji = document.getElementById('modal-emoji');
    this.modalTitle = document.getElementById('modal-title');
    this.modalTask = document.getElementById('modal-task');
    this.modalCheer = document.getElementById('modal-cheer');
    this.btnCloseModal = document.getElementById('btn-close-modal');

    this.victoryModal = document.getElementById('victory-modal');
    this.btnCloseVictory = document.getElementById('btn-close-victory');

    // Modal de Chegada à Meta Final da Frente (5/5) & Presente Secreto
    this.teamGoalModal = document.getElementById('team-goal-modal');
    this.teamGoalEmoji = document.getElementById('team-goal-emoji');
    this.teamGoalTeamName = document.getElementById('team-goal-team-name');
    this.teamGoalBadge = document.getElementById('team-goal-badge');
    this.btnCloseTeamGoal = document.getElementById('btn-close-team-goal');

    // Modal de Seleção de Tarefa ("Qual atividade foi realizada?")
    this.taskSelectModal = document.getElementById('task-select-modal');
    this.taskSelectBadge = document.getElementById('task-select-badge');
    this.taskSelectEmoji = document.getElementById('task-select-emoji');
    this.taskSelectTeam = document.getElementById('task-select-team');
    this.taskSelectTitle = document.getElementById('task-select-title');
    this.taskSelectSubtitle = document.getElementById('task-select-subtitle');
    this.taskSelectList = document.getElementById('task-select-list');
    this.btnCloseSelect = document.getElementById('btn-close-select');

    // Modal de Senha para Reinício
    this.resetPasswordModal = document.getElementById('reset-password-modal');
    this.resetPasswordForm = document.getElementById('reset-password-form');
    this.resetPasswordInput = document.getElementById('reset-password-input');
    this.resetErrorMsg = document.getElementById('reset-error-msg');
    this.btnCancelReset = document.getElementById('btn-cancel-reset');
    this.btnConfirmReset = document.getElementById('btn-confirm-reset');

    // Toast de Notificação Ao Vivo
    this.liveToast = document.getElementById('live-toast');
    this.toastIcon = document.getElementById('toast-icon');
    this.toastTeam = document.getElementById('toast-team');
    this.toastTask = document.getElementById('toast-task');
    this.toastCheer = document.getElementById('toast-cheer');
    this.btnToastClose = document.getElementById('btn-toast-close');
    this.toastTimer = null;
  }

  /**
   * Renderiza os itens de checklist na barra lateral
   */
  renderTaskChecklists() {
    this.ensureStateHealth();

    Object.values(GAME_DATA).forEach((team) => {
      const container = document.getElementById(`tasks-${team.id}`);
      if (!container) return;

      container.innerHTML = '';
      team.tasks.forEach((task, idx) => {
        const item = document.createElement('div');
        item.className = 'task-item';
        item.id = `item-${task.id}`;
        item.dataset.taskId = task.id;
        item.dataset.team = team.id;

        const isChecked = !!this.state.completedTasks[task.id];
        if (isChecked) item.classList.add('completed');

        item.innerHTML = `
          <input type="checkbox" class="task-checkbox" ${isChecked ? 'checked' : ''} aria-label="${task.title}">
          <span class="task-label">${task.title}</span>
          <span class="task-step-badge">${isChecked ? '✓ Concluída' : 'Meta pendente'}</span>
        `;

        // Clique no item inteiro alterna a tarefa
        item.addEventListener('click', (e) => {
          if (e.target.tagName !== 'INPUT') {
            const cb = item.querySelector('input[type="checkbox"]');
            if (cb) cb.checked = !cb.checked;
          }
          this.toggleTask(team.id, task.id);
        });

        container.appendChild(item);
      });
    });
  }

  /**
   * Vincula os eventos de clique, teclado e botões
   */
  bindEvents() {
    // Alternar som
    this.btnSoundToggle.addEventListener('click', () => {
      const active = this.sound.toggle();
      this.btnSoundToggle.textContent = active ? '🔊' : '🔇';
      this.btnSoundToggle.style.opacity = active ? '1' : '0.6';
    });

    // Rolar dado
    this.btnRollDice.addEventListener('click', () => this.rollDice());

    // Fechar modais de celebração
    this.btnCloseModal.addEventListener('click', () => this.closeCelebrationModal());
    this.btnCloseVictory.addEventListener('click', () => this.closeVictoryModal());
    if (this.btnCloseTeamGoal) {
      this.btnCloseTeamGoal.addEventListener('click', () => this.closeTeamGoalModal());
    }

    // Fechar modal de pergunta de atividade
    if (this.btnCloseSelect) {
      this.btnCloseSelect.addEventListener('click', () => this.closeTaskSelectModal());
    }

    // Fechar toast ao clicar no botão
    if (this.btnToastClose) {
      this.btnToastClose.addEventListener('click', () => this.closeLiveToast());
    }

    // Fechar modal ao clicar fora
    [this.celebrationModal, this.victoryModal, this.teamGoalModal, this.taskSelectModal, this.resetPasswordModal].forEach((modal) => {
      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) {
            modal.setAttribute('aria-hidden', 'true');
          }
        });
      }
    });

    // Fechar modais ao pressionar tecla Escape
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeCelebrationModal();
        this.closeVictoryModal();
        this.closeTeamGoalModal();
        this.closeTaskSelectModal();
        this.closeResetPasswordModal();
      }
    });

    // Resetar jogo com senha "3patinhos"
    this.btnResetGame.addEventListener('click', () => {
      this.openResetPasswordModal();
    });

    if (this.btnCancelReset) {
      this.btnCancelReset.addEventListener('click', () => {
        this.closeResetPasswordModal();
      });
    }

    if (this.resetPasswordForm) {
      this.resetPasswordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.submitResetPassword();
      });
    }

    // Acordeom dos cards de times (não recolhe se clicou no botão de avançar)
    document.querySelectorAll('.team-card-header').forEach((header) => {
      header.addEventListener('click', (e) => {
        if (e.target.closest('.btn-advance-team')) return;
        const card = header.closest('.team-card');
        card.classList.toggle('collapsed');
      });
    });

    // Botões "+ Avançar Pino" de cada time na barra lateral
    document.querySelectorAll('.btn-advance-team').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const teamId = btn.dataset.team;
        this.openTaskSelectModal(teamId);
      });
    });

    // Clique direto nos pinos do tabuleiro para abrir a pergunta de atividade
    document.querySelectorAll('.pawn').forEach((pawn) => {
      pawn.addEventListener('click', (e) => {
        e.stopPropagation();
        const teamId = pawn.id.replace('pawn-', '');
        this.openTaskSelectModal(teamId);
      });
    });

    // Clique nas bases dos times no tabuleiro para abrir a pergunta
    ['green', 'red', 'blue', 'yellow'].forEach((teamId) => {
      const base = document.querySelector(`.base-${teamId}`);
      if (base) {
        base.addEventListener('click', (e) => {
          if (e.target.closest('.pawn')) return;
          this.openTaskSelectModal(teamId);
        });
      }
    });

    // Clique nas casas do tabuleiro para abrir a pergunta
    document.querySelectorAll('.tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        const teamId = tile.dataset.team;
        this.openTaskSelectModal(teamId);
      });
    });
  }

  /**
   * Inicializa a sincronização via sync.js
   */
  initSync() {
    const initial = window.GameSync.getInitialState();
    if (initial) {
      this.state = initial;
    }
    this.ensureStateHealth();

    this.updateUI();
    this.updateSyncBadge();

    // Atualiza badge caso status mude dinamicamente
    window.GameSync.onStatusChange(() => {
      this.updateSyncBadge();
    });

    // Exibe alerta amigável se houver falha de rede, auth ou permissão no Firebase
    window.GameSync.onSyncError(({ title, message }) => {
      this.showSyncErrorToast(title, message);
    });

    // 2. Registra escutador de atualizações remotas / de outras abas
    window.GameSync.onStateChange((newState, source) => {
      const prevCompleted = { ...(this.state.completedTasks || {}) };

      this.state = newState;
      this.ensureStateHealth();
      this.updateUI();

      // Se a mudança veio de fora (outra máquina ou aba), notifica ao vivo!
      if (source !== 'local_action') {
        const newlyDoneId = Object.keys(this.state.completedTasks).find(
          id => this.state.completedTasks[id] && !prevCompleted[id]
        );

        if (newlyDoneId) {
          let foundTeam = null;
          let foundTask = null;
          for (const team of Object.values(GAME_DATA)) {
            const tk = team.tasks.find(x => x.id === newlyDoneId);
            if (tk) {
              foundTeam = team;
              foundTask = tk;
              break;
            }
          }

          if (foundTeam && foundTask) {
            // Notificação visual Toast + Confetes + Fanfarra de Conquista
            this.showLiveToast(foundTeam, foundTask);
            this.triggerConfetti();
            this.sound.playTaskComplete();
          } else {
            this.sound.playPawnStep();
          }
        } else {
          this.sound.playPawnStep();
        }
      }
    });
  }

  /**
   * Alterna a conclusão de uma tarefa
   */
  toggleTask(teamId, taskId) {
    this.ensureStateHealth();

    const isNowDone = !this.state.completedTasks[taskId];
    this.state.completedTasks[taskId] = isNowDone;

    const team = GAME_DATA[teamId];
    const task = team.tasks.find(t => t.id === taskId);

    let historyItem = null;

    if (isNowDone) {
      const timeStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      
      this.state.lastCheer = {
        text: task.cheer,
        author: `Time ${team.name} ${team.emoji}`
      };

      // Remove duplicatas prévias se existirem e insere no topo
      this.state.history = this.state.history.filter(item => {
        if (item.taskId) return item.taskId !== taskId;
        return !(item.teamId === teamId && item.taskTitle === task.title);
      });

      historyItem = {
        taskId: taskId,
        teamId: team.id,
        teamName: team.name,
        taskTitle: task.title,
        cheer: task.cheer,
        time: timeStr
      };

      this.state.history.unshift(historyItem);

      if (this.state.history.length > 20) {
        this.state.history.pop();
      }

      // Efeitos de Sucesso
      this.sound.playTaskComplete();
      this.triggerConfetti();

      // Checa se todas as metas gerais foram batidas (Vitória Coletiva) ou se a frente chegou ao pódio
      const totalMetas = Object.values(GAME_DATA).reduce((sum, t) => sum + t.tasks.length, 0);
      const totalDoneCount = Object.values(GAME_DATA).reduce(
        (sum, t) => sum + t.tasks.filter(tk => !!this.state.completedTasks[tk.id]).length,
        0
      );
      const allTasksDone = totalDoneCount === totalMetas;
      const currentTeamDoneCount = team.tasks.filter(t => !!this.state.completedTasks[t.id]).length;

      if (allTasksDone) {
        // Se todas as metas foram concluídas, a Grande Vitória Coletiva já será acionada no updateUI()
        this.closeCelebrationModal();
        this.closeTeamGoalModal();
      } else if (currentTeamDoneCount === team.tasks.length) {
        this.triggerTeamGoal(team);
      } else {
        this.showCelebrationModal(team, task);
      }
    } else {
      // Tarefa desfeita: remove imediatamente do histórico de avanços
      this.state.history = this.state.history.filter(item => {
        if (item.taskId) return item.taskId !== taskId;
        return !(item.teamId === teamId && item.taskTitle === task.title);
      });

      // Atualiza o painel de comemoração com o avanço mais recente remanescente
      if (this.state.history.length > 0) {
        const latest = this.state.history[0];
        this.state.lastCheer = {
          text: latest.cheer || `Avanço ativo na frente ${latest.teamName}!`,
          author: `Time ${latest.teamName}`
        };
      } else {
        this.state.lastCheer = {
          text: "Bem-vindos ao tabuleiro da virada! O objetivo coletivo é levar todos os 4 pinos até o centro em Dezembro de 2026. Quem vai dar o primeiro passo?!",
          author: "O Juiz do Jogo 🎲"
        };
      }

      this.sound.playPawnStep();
    }

    // Publica alteração granular desta tarefa para a rede / abas
    window.GameSync.publishTaskToggle(taskId, isNowDone, historyItem, this.state);
    this.updateUI();
  }

  /**
   * Rola o dado interativo e propaga o cheer para todo o time
   */
  rollDice() {
    this.ensureStateHealth();
    this.sound.playDice();

    const teams = Object.values(GAME_DATA);
    const randomTeam = teams[Math.floor(Math.random() * teams.length)];
    const randomQuote = DICE_QUOTES[Math.floor(Math.random() * DICE_QUOTES.length)];

    this.state.lastCheer = {
      text: randomQuote,
      author: `Rolo da Sorte: Frente ${randomTeam.name} ${randomTeam.emoji}`
    };

    this.cheerText.textContent = `"${this.state.lastCheer.text}"`;
    this.cheerAuthor.textContent = `— ${this.state.lastCheer.author}`;

    // Efeito visual no botão de dado
    this.btnRollDice.style.transform = 'scale(1.15) rotate(15deg)';
    setTimeout(() => {
      this.btnRollDice.style.transform = '';
    }, 250);

    // Propaga apenas a rolagem de dados em tempo real para a tela dos colegas
    window.GameSync.publishCheer(this.state.lastCheer, this.state);
  }

  /**
   * Atualiza toda a interface (tabuleiro, contadores, pinos, histórico)
   */
  updateUI() {
    this.ensureStateHealth();

    let totalDone = 0;
    const totalMetas = Object.values(GAME_DATA).reduce((sum, team) => sum + team.tasks.length, 0);

    // Atualiza cada time
    Object.values(GAME_DATA).forEach((team) => {
      // 1. Pega os IDs de tarefas concluídas deste time
      const teamCompletedTaskIds = Object.keys(this.state.completedTasks).filter(
        id => this.state.completedTasks[id] && team.tasks.some(t => t.id === id)
      );

      // 2. Ordena de acordo com o histórico cronológico de avanços (da mais antiga para a mais recente)
      const orderedCompletedTasks = [];
      const teamHistoryAsc = [...this.state.history]
        .reverse()
        .filter(item => item.teamId === team.id && teamCompletedTaskIds.includes(item.taskId));

      teamHistoryAsc.forEach(h => {
        if (!orderedCompletedTasks.some(t => t.id === h.taskId)) {
          const taskObj = team.tasks.find(t => t.id === h.taskId);
          if (taskObj) orderedCompletedTasks.push(taskObj);
        }
      });

      // Tarefas marcadas que eventualmente não estejam no histórico
      teamCompletedTaskIds.forEach(id => {
        if (!orderedCompletedTasks.some(t => t.id === id)) {
          const taskObj = team.tasks.find(t => t.id === id);
          if (taskObj) orderedCompletedTasks.push(taskObj);
        }
      });

      const teamDoneCount = orderedCompletedTasks.length;

      // 3. Atualiza checkboxes e badges no painel lateral
      team.tasks.forEach((task) => {
        const isDone = !!this.state.completedTasks[task.id];
        const item = document.getElementById(`item-${task.id}`);
        if (item) {
          const cb = item.querySelector('input[type="checkbox"]');
          if (cb) cb.checked = isDone;
          item.classList.toggle('completed', isDone);

          const badge = item.querySelector('.task-step-badge');
          if (badge) {
            const stepIdx = orderedCompletedTasks.findIndex(t => t.id === task.id);
            badge.textContent = isDone ? `✓ Concluída (Casa ${stepIdx + 1})` : 'Meta pendente';
          }
        }
      });

      // 4. Atualiza as 5 casas do tabuleiro para este time em sequência
      for (let step = 1; step <= 5; step++) {
        const tile = document.getElementById(`tile-${team.id}-${step}`);
        if (!tile) continue;

        const taskForThisStep = orderedCompletedTasks[step - 1];
        const tooltip = tile.querySelector('.tile-tooltip');
        const taskNameEl = tile.querySelector('.tile-task-name');

        if (taskForThisStep) {
          tile.classList.add('active');
          if (taskNameEl) {
            taskNameEl.textContent = taskForThisStep.title;
          }
          if (tooltip) {
            tooltip.textContent = `Casa ${step}: ${taskForThisStep.title} ✓`;
          }
          tile.setAttribute('title', `Casa ${step}: ${taskForThisStep.title}`);
        } else {
          tile.classList.remove('active');
          if (taskNameEl) {
            taskNameEl.textContent = '';
          }
          if (tooltip) {
            tooltip.textContent = step === 5 ? `Casa 5 (Chegada à Meta)` : `Casa ${step}`;
          }
          tile.setAttribute('title', `Casa ${step} - Frente ${team.name}`);
        }
      }

      // 5. Atualiza texto do time "X/N concluídas"
      const countEl = document.getElementById(`count-${team.id}`);
      if (countEl) {
        countEl.textContent = `${teamDoneCount}/${team.tasks.length} concluídas`;
      }

      // 6. Move o pino correspondente no tabuleiro
      this.positionPawn(team.id, teamDoneCount);

      totalDone += teamDoneCount;
    });

    // Atualiza barra de progresso global
    const pct = Math.round((totalDone / totalMetas) * 100);
    this.globalProgressText.textContent = `${totalDone} / ${totalMetas} (${pct}%)`;
    this.globalProgressBar.style.width = `${pct}%`;

    // Atualiza o painel do último Cheer
    if (this.state.lastCheer) {
      this.cheerText.textContent = `"${this.state.lastCheer.text}"`;
      this.cheerAuthor.textContent = `— ${this.state.lastCheer.author}`;
    }

    // Atualiza lista do feed
    this.renderHistoryFeed();

    // Checagem de Grande Vitória Coletiva (20/20)
    if (totalDone === totalMetas) {
      this.triggerVictory();
    }
  }

  /**
   * Posiciona o pino no tabuleiro de acordo com o número de metas concluídas
   */
  positionPawn(teamId, count) {
    const pawn = document.getElementById(`pawn-${teamId}`);
    if (!pawn) return;

    const totalForTeam = GAME_DATA[teamId]?.tasks?.length || 5;
    let targetSlot = null;

    if (count === 0) {
      targetSlot = document.getElementById(`base-slot-${teamId}`);
    } else if (count >= totalForTeam) {
      targetSlot = document.getElementById(`podium-${teamId}`);
    } else {
      const tile = document.getElementById(`tile-${teamId}-${count}`);
      if (tile) {
        targetSlot = tile.querySelector('.tile-pawn-slot');
      }
    }

    if (targetSlot && pawn.parentElement !== targetSlot) {
      pawn.classList.add('hopping');
      targetSlot.appendChild(pawn);
      setTimeout(() => pawn.classList.remove('hopping'), 600);
    }
  }

  /**
   * Renderiza os itens do histórico de avanços
   */
  renderHistoryFeed() {
    this.feedList.innerHTML = '';
    if (!this.state.history || this.state.history.length === 0) {
      this.feedList.innerHTML = '<li class="feed-item" style="color: #64748b; text-align: center;">Nenhuma meta concluída ainda. O jogo começou! 🚀</li>';
      return;
    }

    this.state.history.forEach((h) => {
      const li = document.createElement('li');
      li.className = 'feed-item';
      
      const teamColor = GAME_DATA[h.teamId] ? GAME_DATA[h.teamId].color : '#fff';

      li.innerHTML = `
        <div class="feed-item-top">
          <span class="feed-item-team" style="color: ${teamColor};">● ${h.teamName}</span>
          <span class="feed-item-time">${h.time}</span>
        </div>
        <span class="feed-item-task">${h.taskTitle}</span>
      `;

      this.feedList.appendChild(li);
    });
  }

  /**
   * Exibe o modal de celebração por tarefa
   */
  showCelebrationModal(team, task) {
    this.modalEmoji.textContent = team.emoji;
    this.modalTitle.textContent = `Avanço do Time ${team.name}!`;
    this.modalTask.textContent = `Meta batida: "${task.title}"`;
    this.modalCheer.textContent = task.cheer;
    this.celebrationModal.removeAttribute('aria-hidden');
  }

  closeCelebrationModal() {
    this.celebrationModal.setAttribute('aria-hidden', 'true');
  }

  /**
   * Abre o modal que pergunta qual atividade foi realizada pelo time
   */
  openTaskSelectModal(teamId) {
    const team = GAME_DATA[teamId];
    if (!team || !this.taskSelectModal) return;

    this.currentSelectTeamId = teamId;
    this.taskSelectEmoji.textContent = team.emoji;
    this.taskSelectTeam.textContent = `Frente ${team.name}`;
    this.taskSelectTeam.style.color = team.color;
    this.taskSelectBadge.style.borderColor = team.color;

    // Renderiza a lista de tarefas daquele grupo
    this.taskSelectList.innerHTML = '';
    let pendingCount = 0;

    team.tasks.forEach((task, idx) => {
      const isDone = !!(this.state.completedTasks && this.state.completedTasks[task.id]);
      if (!isDone) pendingCount++;

      const card = document.createElement('div');
      card.className = `select-task-card ${isDone ? 'is-completed' : ''}`;
      card.dataset.taskId = task.id;

      card.innerHTML = `
        <div class="select-task-check-circle" style="${isDone ? `background: ${team.color}; border-color: ${team.color};` : ''}"></div>
        <div class="select-task-info">
          <span class="select-task-name">${task.title}</span>
          <span class="select-task-step">${isDone ? '✓ Meta Concluída' : 'Meta da frente'}</span>
        </div>
        <span class="select-task-action-badge">${isDone ? '✓ Concluída (Clique para desfazer)' : 'Dar Check ✓'}</span>
      `;

      card.addEventListener('click', () => {
        // Dá o check e avança
        this.closeTaskSelectModal();
        this.toggleTask(teamId, task.id);
      });

      this.taskSelectList.appendChild(card);
    });

    if (pendingCount === 0) {
      const emptyNotice = document.createElement('div');
      emptyNotice.className = 'select-tasks-empty';
      emptyNotice.innerHTML = `
        🎉 <strong>Todas as ${team.tasks.length} metas da frente ${team.name} já foram concluídas!</strong><br>
        O pino deste time já está brilhando no centro da Missão Offsete 2026!
      `;
      this.taskSelectList.appendChild(emptyNotice);
    }

    this.taskSelectModal.removeAttribute('aria-hidden');
  }

  closeTaskSelectModal() {
    if (this.taskSelectModal) {
      this.taskSelectModal.setAttribute('aria-hidden', 'true');
    }
  }

  /**
   * Exibe toast flutuante em tempo real quando outra pessoa da equipe avança
   */
  showLiveToast(team, task) {
    if (!this.liveToast) return;
    this.toastIcon.textContent = team.emoji;
    this.toastTeam.textContent = `Frente ${team.name}`;
    this.toastTeam.style.color = team.color;
    this.toastTask.textContent = task.title;
    this.toastCheer.textContent = `"${task.cheer}"`;
    this.liveToast.style.borderColor = team.color;
    this.liveToast.removeAttribute('aria-hidden');

    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.closeLiveToast();
    }, 6000);
  }

  showSyncErrorToast(title, message) {
    if (!this.liveToast) return;
    this.toastIcon.textContent = '⚠️';
    this.toastTeam.textContent = title || 'Erro de Sincronização';
    this.toastTeam.style.color = '#dc2626';
    this.toastTask.textContent = 'Falha ao sincronizar com a equipe';
    this.toastCheer.textContent = message;
    this.liveToast.style.borderColor = '#ef4444';
    this.liveToast.removeAttribute('aria-hidden');

    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.closeLiveToast();
    }, 8000);
  }

  closeLiveToast() {
    if (this.liveToast) {
      this.liveToast.setAttribute('aria-hidden', 'true');
    }
  }

  /**
   * Grande Vitória Coletiva (20/20 concluídas)
   */
  triggerVictory() {
    this.sound.playVictory();
    // Confetes por dois minutos (120 segundos)
    this.triggerEpicConfetti(120 * 1000);
    this.victoryModal.removeAttribute('aria-hidden');
  }

  closeVictoryModal() {
    this.victoryModal.setAttribute('aria-hidden', 'true');
  }

  /**
   * Celebração de Chegada à Meta Final da Frente (5/5) & Presente Secreto
   */
  triggerTeamGoal(team) {
    this.sound.playVictory();
    this.triggerEpicConfetti(6 * 1000);
    if (this.teamGoalModal) {
      if (this.teamGoalEmoji) this.teamGoalEmoji.textContent = team.emoji;
      if (this.teamGoalTeamName) {
        this.teamGoalTeamName.textContent = `Frente ${team.name}`;
        this.teamGoalTeamName.style.color = team.color;
      }
      if (this.teamGoalBadge) {
        this.teamGoalBadge.style.borderColor = team.color;
      }
      this.teamGoalModal.removeAttribute('aria-hidden');
    }
  }

  closeTeamGoalModal() {
    if (this.teamGoalModal) {
      this.teamGoalModal.setAttribute('aria-hidden', 'true');
    }
  }

  /**
   * Efeito de confete padrão
   */
  triggerConfetti() {
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.65 },
        colors: ['#529977', '#df633c', '#4783aa', '#f3c159']
      });
    }
  }

  /**
   * Efeito épico de confetes e fogos contínuos na vitória
   * @param {number} customDuration - Duração em milissegundos
   */
  triggerEpicConfetti(customDuration = 4500) {
    if (typeof confetti !== 'function') return;

    if (this.confettiAnimationId) {
      cancelAnimationFrame(this.confettiAnimationId);
      this.confettiAnimationId = null;
    }

    const duration = customDuration;
    const end = Date.now() + duration;
    const self = this;

    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#529977', '#df633c', '#4783aa', '#f3c159']
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#529977', '#df633c', '#4783aa', '#f3c159']
      });

      if (Date.now() < end) {
        self.confettiAnimationId = requestAnimationFrame(frame);
      } else {
        self.confettiAnimationId = null;
      }
    })();
  }

  /**
   * Reiniciar jogo
   */
  resetGame() {
    if (this.confettiAnimationId) {
      cancelAnimationFrame(this.confettiAnimationId);
      this.confettiAnimationId = null;
    }
    this.closeCelebrationModal();
    this.closeVictoryModal();
    this.closeTeamGoalModal();
    this.closeLiveToast();
    this.closeTaskSelectModal();
    this.closeResetPasswordModal();

    this.state = {
      completedTasks: {},
      history: [],
      lastCheer: {
        text: "Tabuleiro reiniciado! Novo ciclo em direção à Missão Offsete 2026! Quem dá o pontapé inicial?!",
        author: "O Juiz do Jogo 🎲"
      }
    };
    window.GameSync.resetAll(this.state);
    this.updateUI();
  }

  /**
   * Gerenciamento do Modal de Senha para Reinício
   */
  openResetPasswordModal() {
    if (!this.resetPasswordModal) return;
    if (this.resetPasswordInput) {
      this.resetPasswordInput.value = '';
      this.resetPasswordInput.classList.remove('shake');
    }
    if (this.resetErrorMsg) {
      this.resetErrorMsg.textContent = '';
      this.resetErrorMsg.style.display = 'none';
    }
    this.resetPasswordModal.removeAttribute('aria-hidden');
    setTimeout(() => {
      if (this.resetPasswordInput) this.resetPasswordInput.focus();
    }, 100);
  }

  closeResetPasswordModal() {
    if (this.resetPasswordModal) {
      this.resetPasswordModal.setAttribute('aria-hidden', 'true');
    }
  }

  submitResetPassword() {
    const entered = (this.resetPasswordInput ? this.resetPasswordInput.value : '').trim();
    if (entered === '3patinhos') {
      this.closeResetPasswordModal();
      this.resetGame();
    } else {
      if (this.resetPasswordInput) {
        this.resetPasswordInput.classList.remove('shake');
        void this.resetPasswordInput.offsetWidth;
        this.resetPasswordInput.classList.add('shake');
        this.resetPasswordInput.focus();
      }
      if (this.resetErrorMsg) {
        this.resetErrorMsg.textContent = '❌ Senha incorreta! Digite a senha correta ("3patinhos") para autorizar o reinício.';
        this.resetErrorMsg.style.display = 'block';
      }
    }
  }

  updateSyncBadge() {
    const status = window.GameSync.getStatus();
    this.syncDot.className = `sync-dot ${status.dotClass}`;
    this.syncLabel.textContent = status.label;
    if (this.btnSyncStatus && status.title) {
      this.btnSyncStatus.title = status.title;
    }
  }
}

// Inicializa a aplicação quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  window.App = new JoguinApp();
});
