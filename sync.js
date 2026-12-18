/**
 * sync.js - Camada de Sincronização em Tempo Real para o Tabuleiro Gamificado
 *
 * Arquitetura v2 (Atômica & Resiliente):
 * 1. MODO LOCAL / MULTI-ABAS (BroadcastChannel + localStorage):
 *    Sincroniza instantaneamente entre abas no mesmo navegador.
 *
 * 2. MODO NUVEM EM TEMPO REAL (Firebase Realtime Database):
 *    - Atualizações granulares por tarefa via `update()` (evita que um usuário
 *      sobrescreva o progresso do outro).
 *    - Monitoramento real de conectividade via `.info/connected`.
 *    - Diagnóstico explícito de falhas de rede, Auth Anônima ou Permissão.
 */

const SYNC_STORAGE_KEY = 'joguin_missao_2026_state';
const FIREBASE_CONFIG_KEY = 'joguin_firebase_config';
const BROADCAST_CHANNEL_NAME = 'joguin_missao_2026_channel';

class GameSyncManager {
  constructor() {
    this.broadcastChannel = null;
    this.firebaseApp = null;
    this.firebaseDb = null;
    this.dbRef = null;
    this.connectedRef = null;
    this.isFirebaseActive = false;
    this.hasReceivedCloudState = false;
    this.hasEverConnected = false;
    this.connectionState = 'local'; // 'local' | 'connecting' | 'online' | 'reconnecting' | 'error'
    this.lastErrorMessage = '';

    this.listeners = [];
    this.statusListeners = [];
    this.errorListeners = [];
    this.lastStateHash = '';

    this._initBroadcastChannel();
    this._initFirebaseIfAvailable();
  }

  onStatusChange(callback) {
    if (typeof callback === 'function') {
      this.statusListeners.push(callback);
    }
  }

  onSyncError(callback) {
    if (typeof callback === 'function') {
      this.errorListeners.push(callback);
    }
  }

  _notifyStatusChange() {
    const status = this.getStatus();
    this.statusListeners.forEach((fn) => {
      try { fn(status); } catch (e) { console.error('Erro em ouvinte de status:', e); }
    });
  }

  _notifyError(title, message, code = '') {
    this.lastErrorMessage = message;
    this.errorListeners.forEach((fn) => {
      try { fn({ title, message, code }); } catch (e) { console.error('Erro em ouvinte de erro:', e); }
    });
  }

  /**
   * Sanitiza e normaliza o estado recebido (do Firebase, LocalStorage ou Broadcast)
   */
  _sanitizeState(raw) {
    const defaultCheer = {
      text: "Bem-vindos ao tabuleiro da virada! O objetivo coletivo é levar todos os 4 pinos até o centro na Missão Offsete 2026. Quem vai dar o primeiro passo?!",
      author: "O Juiz do Jogo 🎲"
    };

    if (!raw || typeof raw !== 'object') {
      return {
        completedTasks: {},
        history: [],
        lastCheer: defaultCheer,
        updatedAt: 0
      };
    }

    // Normaliza completedTasks mantendo apenas tarefas verdadeiramente concluídas
    const completedTasks = {};
    if (raw.completedTasks && typeof raw.completedTasks === 'object') {
      Object.keys(raw.completedTasks).forEach((key) => {
        if (key === '_empty' || key === '_init') return;
        if (raw.completedTasks[key] === true) {
          completedTasks[key] = true;
        }
      });
    }

    // Normaliza history (aceita array legado, objeto misto ou mapa por taskId)
    let rawHistoryList = [];
    if (Array.isArray(raw.history)) {
      rawHistoryList = raw.history;
    } else if (raw.history && typeof raw.history === 'object') {
      rawHistoryList = Object.values(raw.history);
    }

    // Filtra itens válidos, consistentes com completedTasks, e deduplica por taskId
    const seenByTaskId = new Map();
    const withoutTaskId = [];

    rawHistoryList.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      if (item.taskId) {
        // Garante consistência: se a tarefa não está concluída, não entra no histórico
        if (!completedTasks[item.taskId]) return;

        const existing = seenByTaskId.get(item.taskId);
        const itemTs = typeof item.orderTs === 'number' ? item.orderTs : 0;
        const existingTs = existing && typeof existing.orderTs === 'number' ? existing.orderTs : -1;

        if (!existing || itemTs >= existingTs) {
          seenByTaskId.set(item.taskId, {
            taskId: item.taskId,
            teamId: item.teamId,
            teamName: item.teamName,
            taskTitle: item.taskTitle,
            cheer: item.cheer,
            time: item.time || '',
            orderTs: itemTs || (rawHistoryList.length - idx)
          });
        }
      } else if (item.taskTitle) {
        withoutTaskId.push(item);
      }
    });

    const history = [...seenByTaskId.values(), ...withoutTaskId]
      .sort((a, b) => (b.orderTs || 0) - (a.orderTs || 0))
      .slice(0, 50);

    // Normaliza lastCheer
    let lastCheer = defaultCheer;
    if (raw.lastCheer && typeof raw.lastCheer === 'object' && raw.lastCheer.text) {
      lastCheer = {
        text: raw.lastCheer.text,
        author: raw.lastCheer.author || 'O Juiz do Jogo 🎲'
      };
    }

    return {
      completedTasks,
      history,
      lastCheer,
      updatedAt: raw.updatedAt || 0
    };
  }

  /**
   * Gera hash determinístico ignorando timestamps voláteis (evita eco no próprio cliente)
   */
  _computeStateHash(cleanState) {
    const sortedTasks = {};
    Object.keys(cleanState.completedTasks || {})
      .sort()
      .forEach((k) => {
        sortedTasks[k] = cleanState.completedTasks[k];
      });

    const stableHistory = (cleanState.history || []).map((h) => ({
      taskId: h.taskId || '',
      teamId: h.teamId || '',
      taskTitle: h.taskTitle || '',
      time: h.time || ''
    }));

    return JSON.stringify({
      completedTasks: sortedTasks,
      history: stableHistory,
      lastCheer: cleanState.lastCheer
    });
  }

  /**
   * Inicializa o canal BroadcastChannel para sincronia entre abas locais
   */
  _initBroadcastChannel() {
    if ('BroadcastChannel' in window) {
      this.broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      this.broadcastChannel.onmessage = (event) => {
        if (event && event.data && event.data.type === 'STATE_UPDATE') {
          this._notifyListeners(event.data.payload, 'broadcast');
        }
      };
    }
  }

  /**
   * Carrega credenciais do Firebase de window.FIREBASE_CONFIG ou localStorage
   */
  _initFirebaseIfAvailable() {
    let savedConfig = null;

    if (window.FIREBASE_CONFIG) {
      savedConfig = window.FIREBASE_CONFIG;
    } else {
      const raw = localStorage.getItem(FIREBASE_CONFIG_KEY);
      if (raw) {
        try {
          savedConfig = JSON.parse(raw);
        } catch (e) {
          console.warn('Erro ao decodificar configuração do Firebase:', e);
        }
      }
    }

    if (savedConfig && savedConfig.apiKey && savedConfig.databaseURL) {
      this.connectionState = 'connecting';
      this._notifyStatusChange();

      if (typeof firebase !== 'undefined') {
        this.connectFirebase(savedConfig);
      } else {
        window.addEventListener('load', () => {
          if (typeof firebase !== 'undefined' && !this.isFirebaseActive) {
            this.connectFirebase(savedConfig);
          }
        }, { once: true });
      }
    }
  }

  /**
   * Conecta ao Firebase Realtime Database com monitoramento real de rede e auth
   */
  connectFirebase(config) {
    try {
      if (typeof firebase === 'undefined') {
        console.warn('Firebase SDK ainda não carregou via CDN.');
        this.connectionState = 'error';
        this._notifyStatusChange();
        this._notifyError('SDK indisponível', 'Não foi possível carregar o Firebase. Verifique sua internet.');
        return false;
      }

      if (!firebase.apps.length) {
        this.firebaseApp = firebase.initializeApp(config);
      } else {
        this.firebaseApp = firebase.app();
      }

      this.firebaseDb = firebase.database();
      this.connectionState = 'connecting';
      this._notifyStatusChange();

      // Monitora conectividade real do socket do Firebase (.info/connected)
      if (this.connectedRef) {
        this.connectedRef.off();
      }
      this.connectedRef = this.firebaseDb.ref('.info/connected');
      this.connectedRef.on('value', (snap) => {
        const isConnected = snap.val() === true;
        if (isConnected) {
          this.hasEverConnected = true;
          if (this.connectionState !== 'error') {
            this.connectionState = 'online';
            this.isFirebaseActive = true;
            this.lastErrorMessage = '';
            this._notifyStatusChange();
          }
        } else {
          this.isFirebaseActive = false;
          if (this.hasEverConnected && this.connectionState !== 'error') {
            this.connectionState = 'reconnecting';
            this._notifyStatusChange();
          }
        }
      });

      const attachDatabaseListener = () => {
        if (this.dbRef) {
          this.dbRef.off();
        }
        this.dbRef = this.firebaseDb.ref('missao_dezembro_2026');

        // Escuta mudanças em tempo real na nuvem
        this.dbRef.on('value', (snapshot) => {
          this.hasReceivedCloudState = true;
          this.isFirebaseActive = true;
          if (this.connectionState === 'connecting' || this.connectionState === 'error' || this.connectionState === 'reconnecting') {
            this.connectionState = 'online';
            this.lastErrorMessage = '';
            this._notifyStatusChange();
          }

          const cloudState = snapshot.val();
          const cleanState = this._sanitizeState(cloudState);
          this._notifyListeners(cleanState, 'firebase');
        }, (error) => {
          console.error('Erro de permissão ou conexão no Firebase:', error);
          this.isFirebaseActive = false;
          this.connectionState = 'error';
          const isPerm = error && (error.code === 'PERMISSION_DENIED' || String(error.message).includes('permission_denied'));
          const msg = isPerm
            ? 'Sem permissão para ler o banco (verifique Auth Anônima e Regras no Firebase).'
            : 'Falha ao ler dados da nuvem. Verifique sua conexão.';
          this._notifyError('Erro de Sincronização', msg, error?.code || '');
          this._notifyStatusChange();
        });

        localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(config));
      };

      if (typeof firebase.auth === 'function') {
        const auth = firebase.auth();
        if (auth.currentUser) {
          attachDatabaseListener();
        } else {
          auth.signInAnonymously()
            .then(() => {
              attachDatabaseListener();
            })
            .catch((err) => {
              console.error('Falha na autenticação anônima do Firebase:', err);
              // Ainda tenta anexar o listener caso as regras do RTDB permitam acesso público;
              // se as regras exigirem auth, o callback de erro do .on('value') reportará PERMISSION_DENIED.
              attachDatabaseListener();
              if (err && err.code === 'auth/operation-not-allowed') {
                this._notifyError(
                  'Autenticação Anônima desativada',
                  'Ative o provedor Anônimo no Firebase Console (Authentication > Sign-in method).',
                  err.code
                );
              }
            });
        }
      } else {
        attachDatabaseListener();
      }

      return true;
    } catch (err) {
      console.error('Falha ao conectar ao Firebase:', err);
      this.isFirebaseActive = false;
      this.connectionState = 'error';
      this._notifyError('Falha ao conectar', 'Não foi possível iniciar a conexão com a nuvem.');
      this._notifyStatusChange();
      return false;
    }
  }

  /**
   * Remove credenciais do Firebase e volta para modo local
   */
  disconnectFirebase() {
    if (this.dbRef) this.dbRef.off();
    if (this.connectedRef) this.connectedRef.off();
    this.isFirebaseActive = false;
    this.connectionState = 'local';
    localStorage.removeItem(FIREBASE_CONFIG_KEY);
    this._notifyStatusChange();
  }

  /**
   * Registra um callback para quando o estado mudar em qualquer tela
   */
  onStateChange(callback) {
    if (typeof callback === 'function') {
      this.listeners.push(callback);
    }
  }

  /**
   * Notifica todos os ouvintes internos da tela com estado limpo e seguro
   */
  _notifyListeners(rawState, source) {
    const state = this._sanitizeState(rawState);
    const hash = this._computeStateHash(state);

    if (hash === this.lastStateHash) return; // Evita loop e eco do próprio cliente
    this.lastStateHash = hash;

    localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(state));

    this.listeners.forEach((fn) => {
      try {
        fn(state, source);
      } catch (e) {
        console.error('Erro ao executar ouvinte de estado:', e);
      }
    });
  }

  _persistLocalAndBroadcast(cleanState) {
    this.lastStateHash = this._computeStateHash(cleanState);
    localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(cleanState));

    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage({
        type: 'STATE_UPDATE',
        payload: cleanState,
        timestamp: Date.now()
      });
    }
  }

  /**
   * Publica alteração granular de UMA tarefa (evita sobrescrever avanços de outros usuários)
   */
  publishTaskToggle(taskId, isNowDone, historyItem, fullLocalState) {
    const cleanState = this._sanitizeState(fullLocalState);
    this._persistLocalAndBroadcast(cleanState);

    if (!this.dbRef) {
      if (this.connectionState === 'error' || this.connectionState === 'connecting') {
        this._notifyError('Sem conexão com a nuvem', 'Sua alteração ficou apenas local e ainda não foi enviada para a equipe.');
      }
      return Promise.resolve(false);
    }

    const updates = {};
    updates[`completedTasks/${taskId}`] = isNowDone ? true : null;
    if (isNowDone) {
      updates['completedTasks/_empty'] = null;
      if (historyItem) {
        updates[`history/${taskId}`] = {
          ...historyItem,
          orderTs: firebase.database.ServerValue.TIMESTAMP
        };
      }
    } else {
      updates[`history/${taskId}`] = null;
    }

    if (cleanState.lastCheer) {
      updates['lastCheer'] = cleanState.lastCheer;
    }
    updates['updatedAt'] = firebase.database.ServerValue.TIMESTAMP;

    return this.dbRef.update(updates)
      .then(() => true)
      .catch((err) => {
        console.error('Erro ao salvar tarefa no Firebase:', err);
        this._notifyError(
          'Falha ao salvar na nuvem',
          'Não foi possível enviar esse avanço para a equipe. Verifique sua conexão ou permissões.',
          err?.code || ''
        );
        return false;
      });
  }

  /**
   * Publica apenas a mensagem do dado (lastCheer), sem tocar nas tarefas
   */
  publishCheer(lastCheer, fullLocalState) {
    const cleanState = this._sanitizeState(fullLocalState);
    this._persistLocalAndBroadcast(cleanState);

    if (!this.dbRef) return Promise.resolve(false);

    return this.dbRef.update({
      lastCheer: cleanState.lastCheer,
      updatedAt: firebase.database.ServerValue.TIMESTAMP
    }).then(() => true).catch((err) => {
      console.error('Erro ao sincronizar rolagem do dado:', err);
      this._notifyError('Falha na rede', 'Não foi possível enviar a rolagem do dado para a equipe.', err?.code || '');
      return false;
    });
  }

  /**
   * Reinicia o tabuleiro inteiro na nuvem (ação explícita de reset)
   */
  resetAll(resetState) {
    const cleanState = this._sanitizeState(resetState);
    this._persistLocalAndBroadcast(cleanState);

    if (!this.dbRef) return Promise.resolve(false);

    const firebasePayload = {
      completedTasks: { _empty: true },
      history: null,
      lastCheer: cleanState.lastCheer,
      updatedAt: firebase.database.ServerValue.TIMESTAMP
    };

    return this.dbRef.set(firebasePayload)
      .then(() => true)
      .catch((err) => {
        console.error('Erro ao reiniciar tabuleiro no Firebase:', err);
        this._notifyError('Erro ao reiniciar na nuvem', 'Não foi possível zerar o tabuleiro para a equipe.', err?.code || '');
        return false;
      });
  }

  /**
   * Mantido por compatibilidade caso algum trecho chame publishState diretamente
   */
  publishState(newState) {
    const cleanState = this._sanitizeState(newState);
    this._persistLocalAndBroadcast(cleanState);

    if (this.dbRef) {
      const historyMap = {};
      cleanState.history.forEach((item) => {
        if (item && item.taskId) {
          historyMap[item.taskId] = {
            ...item,
            orderTs: item.orderTs || firebase.database.ServerValue.TIMESTAMP
          };
        }
      });

      const firebasePayload = {
        completedTasks: Object.keys(cleanState.completedTasks).length === 0
          ? { _empty: true }
          : cleanState.completedTasks,
        history: Object.keys(historyMap).length === 0 ? null : historyMap,
        lastCheer: cleanState.lastCheer,
        updatedAt: firebase.database.ServerValue.TIMESTAMP
      };

      this.dbRef.set(firebasePayload).catch((err) => {
        console.error('Erro ao sincronizar com Firebase:', err);
        this._notifyError('Erro ao sincronizar', 'Falha ao enviar estado para a nuvem.', err?.code || '');
      });
    }
  }

  /**
   * Retorna o estado salvo localmente ou nulo
   */
  getInitialState() {
    const raw = localStorage.getItem(SYNC_STORAGE_KEY);
    if (raw) {
      try {
        return this._sanitizeState(JSON.parse(raw));
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  /**
   * Retorna informações reais sobre o status de conectividade
   */
  getStatus() {
    switch (this.connectionState) {
      case 'online':
        return {
          mode: 'firebase',
          label: 'Ao Vivo (Online)',
          dotClass: 'online',
          title: 'Conectado em tempo real com a equipe'
        };
      case 'connecting':
        return {
          mode: 'firebase',
          label: 'Conectando à Nuvem...',
          dotClass: 'local',
          title: 'Estabelecendo conexão com o Firebase...'
        };
      case 'reconnecting':
        return {
          mode: 'firebase',
          label: 'Reconectando...',
          dotClass: 'offline',
          title: 'Conexão perdida. Tentando reconectar automaticamente...'
        };
      case 'error':
        return {
          mode: 'firebase',
          label: 'Erro de Rede/Permissão',
          dotClass: 'offline',
          title: this.lastErrorMessage || 'Falha na conexão com o Firebase'
        };
      default:
        return {
          mode: 'local',
          label: 'Modo Local',
          dotClass: 'local',
          title: 'Sincronização apenas entre abas deste navegador'
        };
    }
  }
}

// Expõe globalmente
window.GameSync = new GameSyncManager();
