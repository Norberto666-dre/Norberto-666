import { dailyCode, ascensionRuleNames, ASCENSION_RULES } from './game.js';
import { dailyKey as todayKey } from './leaderboard.js';
import { ABILITIES, abilityCost, CHIPS_EXTRA, CURSORS, chipIcon } from './content.js';
import { BALANCE, BOARDS, boardById, comboMultiplier, nextComboMilestone } from './balance.js';

// Precios heredados escalados ×10 con el resto de la tienda.
const LEGACY_PRICES = {
  chain_master: 3000, mirror_core: 5000, reflejo: 7000,
  criogenia: 9000, nucleo: 11000, pulso: 1000, tesla: 1000
};

const guideLegend = (id, name, desc) =>
  `<span class="guide-legend"><svg class="icon" aria-hidden="true"><use href="#${id}"></use></svg>` +
  `<b>${name}</b><span>${desc}</span></span>`;

// Contenido del manual: texto estático para no depender de red ni de librerías.
const GUIDE_CONTENT = {
  gameplay: [
    {
      icon: 'i-bolt', title: 'BUCLE PRINCIPAL',
      items: [
        'Toca o haz clic en el núcleo activo antes de que se apague. Cada acierto suma puntos y voltaje.',
        'El combo sube con cada acierto y multiplica la puntuación: ×1.5 desde 5, ×2 desde 10, ×3 desde 20 y hasta ×145 desde 10.000.',
        'Un fallo rompe el combo. Sincronía conserva una parte y Paso Fantasma perdona el primer fallo de cada ciclo.',
        'El voltaje es tu vida: drena con el tiempo y con los rojos. Si llega a 0 bajas de tier; en ×1 la run termina.'
      ]
    },
    {
      icon: 'i-grid', title: 'TIPOS DE NÚCLEO',
      items: [
        '<b>Estándar:</b> golpe base. Si aciertas dentro de la ventana Perfecto, paga el doble.',
        '<b>Rojo (bomba):</b> no lo toques. Arrástralo al borde para purgarlo y ganar +1 V.',
        '<b>Crono:</b> devuelve voltaje extra y suma puntos con multiplicador propio.',
        '<b>Nova:</b> detona 3 ondas separadas 0.8 s que barren toda la tabla y suman el valor de cada núcleo.',
        '<b>Blanco:</b> aparece una vez por ciclo con combo alto o voltaje bajo; activa el Falso Final.',
        '<b>Jefe:</b> núcleo móvil blindado; solo recibe daño cuando aterriza y lo golpeas.'
      ]
    },
    {
      icon: 'i-chart', title: 'TABLEROS Y DIFICULTAD',
      items: [
        'Empiezas en 3×3. El NÚCLEO VERDE luminoso expande el tablero en directo: añade columnas y, al llegar a 9, filas.',
        'El verde solo aparece en el climax, dura 2,3 s y respawnea a los 20 / 30 / 25 / 45 s.',
        'Nunca hay más del 85 % de las celdas con núcleo: el tablero respira y exige priorizar.',
        'Más grande no solo añade hoyos: reduce el tamaño de cada núcleo y exige más precisión.',
        'Los récords se guardan por tamaño alcanzado, de 3×3 a 9×7.'
      ]
    },
    {
      icon: 'i-alert', title: 'VOLTAJE Y TIERS',
      items: [
        'La barra baja sola. Los rojos activos drenan más y los jefes multiplican el drenaje.',
        'Subes de tier al llenar la barra: cada tier multiplica puntos y también la dificultad.',
        'Al quedarte sin voltaje bajas un tier y el ciclo continúa; en ×1 se cierra la run.',
        'Los núcleos normales recargan solo +0.5 V; los Perfectos +3 V y los enlazados +4 V.'
      ]
    },
    {
      icon: 'i-boss', title: 'CICLOS Y JEFES',
      items: [
        'Cada ciclo tiene 5 rondas. Al cerrarlo cobras créditos = puntuación / 10 con tus multiplicadores.',
        'Cada 5 ciclos aparece un jefe de sector; derrotarlo desbloquea su chip y abre el siguiente sector.',
        'La campaña completa son 25 ciclos (5 sectores). Al superarlos puedes ascender con reglas extra.'
      ]
    },
    {
      icon: 'i-device', title: 'CONTROLES',
      items: [
        'Ratón o táctil: toca el núcleo activo y arrastra los rojos hacia cualquier borde.',
        'Teclado: <b>Esc</b> pausa, <b>M</b> silencia el sonido y <b>F</b> alterna pantalla completa.',
        'En los carruseles de mejoras y en esta guía puedes cambiar de pestaña con <b>←</b> y <b>→</b>.',
        'Todo funciona sin conexión una vez instalado como PWA.'
      ]
    }
  ],
  features: [
    {
      icon: 'i-target', title: 'CAMPAÑA',
      items: [
        '25 ciclos repartidos en 5 sectores, con un jefe al final de cada sector.',
        'Conservas mejoras, cursores y chips entre runs; el récord y los créditos son permanentes.',
        'Cada tamaño de tablero guarda su propia mejor marca; el récord y los créditos son permanentes.'
      ]
    },
    {
      icon: 'i-globe', title: 'RUN DIARIA',
      items: [
        'Una partida al día con semilla fija para que todos jueguen el mismo tablero.',
        'Publica tu resultado en la tabla local y, si hay servicio, en la tabla mundial.',
        'Mantén la racha diaria: cada día consecutivo suma prestigio y créditos extra.'
      ]
    },
    {
      icon: 'i-ascend', title: 'ASCENSIÓN',
      items: [
        'Tras completar la campaña reinicias el sector 1 conservando tu progreso.',
        'Cada nivel de ascensión añade una regla: espejo latente, escasez de voltaje, jefes mejorados y más.',
        'Las runs ascendidas otorgan más créditos y retan a los jugadores veteranos.'
      ]
    },
    {
      icon: 'i-bolt', title: 'MEJORAS',
      items: [
        '30 habilidades repartidas en 4 ramas, 20 cursores con habilidad única y 15 chips equipables.',
        'Todo se compra con créditos ganados al cerrar ciclos; los niveles son permanentes.',
        'El inspector del árbol explica cómo se usa cada nodo, un consejo y su sinergia.'
      ]
    },
    {
      icon: 'i-save', title: 'ARCHIVO',
      items: [
        'Reúne estadísticas de campaña, récords por tamaño de tablero, progreso diario y desbloqueos.',
        'Incluye gráficas interactivas: toca una barra para ver el detalle de ese tablero o día.',
        'El informe del último ciclo se conserva hasta que cierres el siguiente.'
      ]
    },
    {
      icon: 'i-grid', title: 'AJUSTES Y ACCESIBILIDAD',
      items: [
        'Controla audio, vibración, reducción de flash, modo daltónico y escala de texto.',
        'Todos los controles tienen foco visible y etiquetas para lectores de pantalla.',
        'La interfaz se adapta a 320 px de ancho sin recortar el tablero ni el HUD.'
      ]
    },
    {
      icon: 'i-device', title: 'PWA Y ESCRITORIO',
      items: [
        'Instala la app desde el navegador o usa el ejecutable de Windows incluido.',
        'Los datos viven en tu datasave local: puedes cambiar de perfil sin perder progreso.',
        'El modo offline conserva la tabla diaria y encola los resultados para publicarlos después.'
      ]
    }
  ],
  upgrades: [
    {
      icon: 'i-bolt', title: 'ÁRBOL DE REFLEJOS',
      items: [
        '4 ramas: Precisión (cian), Voltaje (magenta), Poder/Eco (ámbar) y Control/Nova (verde).',
        'Cada nodo llega a NV 1-5. El inspector muestra cómo se usa, un consejo y su sinergia.',
        'Los niveles son permanentes entre runs y el coste crece con cada compra.'
      ]
    },
    {
      icon: 'i-target', title: 'CURSORES',
      items: [
        '20 cursores con una habilidad única (Pulso, Tesla, Aura, Vacío y más).',
        'Se compran en MEJORAS → 20 CURSORES y se equipan en la pantalla de Preparación.',
        'Cada cursor cambia el modificador de su habilidad: prueba combinaciones con tus chips.'
      ]
    },
    {
      icon: 'i-grid', title: 'CHIPS',
      items: [
        '5 chips base desbloqueables + 10 avanzados de alto rendimiento.',
        'Ocupan ranuras; Caché de Chips añade slots para combinar sinergias.',
        'Los chips compatibles con tu cursor muestran SINERGIA ACTIVA en el carrusel.'
      ]
    },
    {
      icon: 'i-chart', title: 'ECONOMÍA',
      items: [
        'Créditos = puntuación del ciclo / 10 × multiplicadores de desenlace y habilidades.',
        'Los récords por tamaño y las runs diarias dan créditos extra.',
        'Generador de Eco y Núcleo Maestro aumentan lo que cobras al cerrar cada ciclo.'
      ]
    },
    {
      icon: 'i-star', title: 'RECOMENDACIONES',
      items: [
        'Empieza por Pulso Rápido y Memoria Térmica; después Mira Láser y Núcleo Denso.',
        'Para tableros grandes prioriza Sobrecarga, Sifón de Voltaje y Aegis.',
        'Para maximizar puntuación combina Mira Láser, Sector Abierto y Núcleo Maestro.',
        'Para limpiar tableros, Nova + Escudo Nova + Resonancia Nova es la mejor combinación.'
      ]
    }
  ],
  icons: [
    {
      icon: 'i-help', title: 'HUD Y ESTADO',
      items: [
        guideLegend('i-bolt', 'VOLTAJE', 'Barra de vida, nivel de tier y ganancia por golpe.'),
        guideLegend('i-target', 'PRECISIÓN', 'Ventana de golpe Perfecto y multiplicador de acierto.'),
        guideLegend('i-combo', 'COMBO', 'Racha actual y siguiente hito de multiplicador.'),
        guideLegend('i-boss', 'JEFE', 'Núcleo móvil; indica filas bloqueadas y daño restante.'),
        guideLegend('i-snow', 'HIELO', 'Congela el drenaje o ralentiza una fila del jefe.'),
        guideLegend('i-alert', 'ROJO', 'Núcleo peligroso: púrgalo arrastrándolo al borde.'),
        guideLegend('i-star', 'NOVA / BLANCO', 'Nova barre la tabla; el blanco activa el Falso Final.'),
        guideLegend('i-clock', 'CRONO', 'Núcleo de recarga: devuelve voltaje extra.')
      ]
    },
    {
      icon: 'i-grid', title: 'NAVEGACIÓN',
      items: [
        guideLegend('i-globe', 'TABLA', 'Clasificación de la run diaria, online y local.'),
        guideLegend('i-save', 'ARCHIVO', 'Estadísticas, récords y gráficas de progreso.'),
        guideLegend('i-device', 'USUARIO', 'Cambiar de perfil o gestionar cuentas locales.'),
        guideLegend('i-ascend', 'ASCENDER', 'Reinicia la campaña con reglas adicionales.'),
        guideLegend('i-chart', 'PROGRESO', 'Gráficas por tamaño de tablero y por día en el Archivo.'),
        guideLegend('i-trophy', 'RÉCORD', 'Mejor marca personal y récords por tamaño.'),
        guideLegend('i-help', 'GUÍA', 'Este manual: reglas, funciones, mejoras e iconos.'),
        guideLegend('i-pause', 'PAUSA', 'Detiene la partida y permite guardar o salir.')
      ]
    }
  ]
};

export class UI {
  constructor({ game, audio, input, renderer, accounts, leaderboard }) {
    this.game = game;
    this.audio = audio;
    this.input = input;
    this.renderer = renderer;
    this.accounts = accounts;
    this.leaderboard = leaderboard;
    this.editingAccountId = null;
    this.removeEditorPhoto = false;
    this.deleteArmed = false;
    this.selectedProfileId = null;
    this.live = document.getElementById('a11y-live');
    this.lastAnnouncement = '';
    this.editorOpener = null;
    this.pauseOpener = null;
    this.lastTierAnnounced = null;
    this.lastBossAnnounced = false;
    this.lastBarLabel = '';
    this.lastFeedbackAnnounced = { jackpot: false, clutch: false, invert: false, nightmare: false };
    this.voltageBarRef = null; // barra de voltaje con interpolación (lerp) para animación fluida

    this.screens = {
      launcher: document.getElementById('screen-launcher'),
      menu: document.getElementById('screen-menu'),
      prep: document.getElementById('screen-prep'),
      playing: null, // no hay pantalla de juego, es el canvas
      results: document.getElementById('screen-results'),
      settings: document.getElementById('screen-settings'),
      archive: document.getElementById('screen-archive'),
      guide: document.getElementById('screen-guide'),
      upgrades: document.getElementById('screen-upgrades'),
      final: document.getElementById('screen-final'),
      leaderboard: document.getElementById('screen-leaderboard'),
      modmenu: document.getElementById('screen-modmenu')
    };

    this.hud = document.getElementById('hud');
    this.pauseOverlay = document.getElementById('overlay-pause');
    this.hudNodes = {
      score: document.getElementById('hud-score'),
      combo: document.getElementById('hud-combo'),
      comboNext: document.getElementById('hud-combo-next'),
      tier: document.getElementById('hud-tier'),
      cycle: document.getElementById('hud-cycle'),
      voltage: document.getElementById('hud-voltage-value'),
      bar: document.getElementById('voltage-bar'),
      glow: document.getElementById('voltage-glow'),
      demote: document.getElementById('voltage-demote'),
      tiers: [...document.querySelectorAll('#voltage-tiers .voltage-tier')],
      mode: document.getElementById('hud-mode'),
      sector: document.getElementById('hud-sector'),
      cursor: document.getElementById('hud-cursor'),
      boss: document.getElementById('hud-boss'),
      freeze: document.getElementById('hud-freeze'),
      rules: document.getElementById('hud-rules')
    };
    // Marcas de la barra derivadas del balance: no endurecer 15 / 95 en la UI.
    this.hud?.style.setProperty('--mark-low', `${Math.round(BALANCE.voltage.max * BALANCE.voltage.emptyRefill)}%`);
    this.hud?.style.setProperty('--mark-arm', `${BALANCE.voltage.rearmBelow}%`);

    this.selectedHammer = 'pulso';
    this.selectedChips = new Set(['volc_bomb']);
    this.currentAccount = null;
    this.runState = null; // continuidad de voltaje/ronda dentro de una run
    this.lastOptions = null;
    this.sectorCleared = 0; // último sector cuyo jefe fue derrotado
    this.upgradeTab = 'tree';
    this.guideTab = 'gameplay';
    this.archiveChart = 'boards';
    this.resultSlide = 0;
    this.selectedAbilityId = 'ab_pulso';
    this.cursorIndex = 0;
    this.chipIndex = 0;
    this.chipFilter = 'ALL';

    this.chipLabels = {
      volc_bomb: 'BOMBAS → VOLTAJE',
      chrono_x3: 'CRONO ×3',
      perfect_window: 'VENTANA ×1.5',
      chain_master: 'RAYO MAESTRO',
      mirror_core: 'ESPEJO',
      reflejo: 'REFLEJO',
      criogenia: 'CRIOGENIA',
      nucleo: 'NÚCLEO',
      combo_guard: 'GUARDIA COMBO',
      nova_surge: 'SURGE NOVA',
      shadow_step: 'PASO UMBRÍO',
      voltage_siphon: 'SIFÓN VOLTAJE',
      chrono_loop: 'BUCLE CRONO',
      chip_void_pulse: 'PULSO VACÍO',
      chip_shatter: 'FRAGMENTACIÓN'
    };

    // Cargar progreso persistente. Si ya hay una cuenta activa, se usa su save.
    this.progress = this.defaultProgress();
    if (this.accounts?.canPlay()) {
      this.applyAccount(this.accounts.current, this.accounts.currentSave);
    } else {
      this.game.credits = this.progress.credits || 0;
      this.applySettings();
    }

    this.buildPrepOptions();
    this.bindUI();
    this.showScreen(this.accounts?.canPlay() ? 'menu' : 'launcher');
  }

  defaultProgress() {
    return {
      credits: 0, bestScore: 0, bestCombo: 0, sector: 1,
      upgrades: {}, unlocked: [], bossDefeated: [],
      cycles: 0, ending: false,
      ascension: 0, endingChoice: null,
      dailyBest: {}, dailyRuns: {}, dailyStreak: 0, endingReward: null,
      abilities: {}, ownedCursors: ['pulso'],
      boardId: '3x3', bestScoreByBoard: {}, fakeEndings: 0, bossKills: 0
    };
  }

  loadProgress() {
    const data = this.sanitizeProgress(this.readLegacyProgress());
    return data;
  }

  readLegacyProgress() {
    try {
      const legacy = localStorage.getItem('overclock9_progress');
      if (legacy) return JSON.parse(legacy);
    } catch (e) { /* localStorage no disponible */ }
    return null;
  }

  sanitizeProgress(input) {
    const data = { ...this.defaultProgress(), ...(input || {}) };
    data.upgrades = data.upgrades || {};
    data.unlocked = Array.isArray(data.unlocked) ? data.unlocked : [];
    data.bossDefeated = Array.isArray(data.bossDefeated) ? data.bossDefeated : [];
    data.cycles = Number(data.cycles) || 0;
    data.ending = !!data.ending;
    data.ascension = Number(data.ascension) || 0;
    data.endingChoice = data.endingChoice === 'accept' || data.endingChoice === 'reject' ? data.endingChoice : null;
    data.dailyBest = data.dailyBest && typeof data.dailyBest === 'object' ? data.dailyBest : {};
    data.dailyRuns = data.dailyRuns && typeof data.dailyRuns === 'object' ? data.dailyRuns : {};
    data.dailyStreak = Number(data.dailyStreak) || 0;
    data.endingReward = data.endingReward && typeof data.endingReward === 'object' ? data.endingReward : null;
    data.abilities = data.abilities && typeof data.abilities === 'object' ? data.abilities : {};
    data.ownedCursors = Array.isArray(data.ownedCursors) && data.ownedCursors.length
      ? data.ownedCursors : ['pulso'];
    if (!data.ownedCursors.includes('pulso')) data.ownedCursors.unshift('pulso');
    data.bestScoreByBoard = data.bestScoreByBoard && typeof data.bestScoreByBoard === 'object'
      ? data.bestScoreByBoard : {};
    data.boardId = BOARDS.some(b => b.id === data.boardId) ? data.boardId : '3x3';
    data.fakeEndings = Number(data.fakeEndings) || 0;
    data.bossKills = Number(data.bossKills) || 0;
    return data;
  }

  saveProgress() {
    this.writeProgress(true);
  }

  writeProgress(includeScore) {
    const data = this.sanitizeProgress({
      ...this.progress,
      credits: this.game.credits
    });
    if (includeScore) {
      data.bestScore = Math.max(data.bestScore || 0, this.game.score.score);
      data.bestCombo = Math.max(data.bestCombo || 0, this.game.score.maxCombo);
      const board = this.game.boardId || '3x3';
      data.bestScoreByBoard = data.bestScoreByBoard || {};
      data.bestScoreByBoard[board] = Math.max(data.bestScoreByBoard[board] || 0, this.game.score.score);
    }
    this.progress = data;
    // Caché de la última sesión; el archivo por usuario se escribe en persist().
    try { localStorage.setItem('overclock9_progress_cache', JSON.stringify(data)); } catch (e) { /* noop */ }
    this.persist();
  }

  /** Guarda progreso + partida en marcha en el archivo del usuario activo. */
  persist() {
    if (!this.accounts?.current) return Promise.resolve(false);
    return this.accounts.saveCurrent({
      progress: this.progress,
      runState: this.runState,
      lastOptions: this.lastOptions,
      sectorCleared: this.sectorCleared
    }).catch(err => {
      this.showToast(`NO SE PUDO GUARDAR: ${err.message}`);
      return false;
    });
  }

  applyAccount(account, save) {
    this.currentAccount = account;
    const source = save?.progress || (this.accounts?.manifest?.accounts.length === 1
      ? this.readLegacyProgress() : null);
    this.progress = this.sanitizeProgress(source);
    this.game.credits = this.progress.credits || 0;
    this.runState = save?.runState || null;
    this.lastOptions = save?.lastOptions || null;
    this.sectorCleared = Number(save?.sectorCleared) || 0;
    this.selectedHammer = 'pulso';
    this.selectedChips = new Set(['volc_bomb']);
    this.applySettings();
    this.refreshMenuIdentity();
    this.persist();
  }

  async handleAuth(mode, event) {
    event.preventDefault();
    const prefix = mode === 'register' ? 'register' : 'login';
    const nickname = document.getElementById(`${prefix}-nickname`)?.value || '';
    const password = document.getElementById(`${prefix}-password`)?.value || '';
    this.setLauncherError('');
    const btn = event.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    try {
      let options = {};
      if (mode === 'register') {
        const file = document.getElementById('register-photo')?.files?.[0];
        if (file) options = { photo: await this.processAvatarFile(file) };
      }
      const result = mode === 'register'
        ? await this.accounts.register(nickname, password, options)
        : await this.accounts.login(nickname, password);
      const photoInput = document.getElementById('register-photo');
      if (photoInput) photoInput.value = '';
      this.applyAccount(result.account, result.save);
      this.showScreen('menu');
      this.showToast(mode === 'register'
        ? `CUENTA CREADA · BIENVENIDA, ${result.account.nickname.toUpperCase()}`
        : `BIENVENIDA, ${result.account.nickname.toUpperCase()}`);
    } catch (err) {
      this.setLauncherError(err?.message || 'No se pudo abrir la cuenta.');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async linkFolder() {
    this.setLauncherError('');
    const result = await this.accounts.connectFolder();
    if (!result.ok) { this.setLauncherError(result.error); return; }
    this.refreshLauncher();
    if (this.accounts.canPlay()) {
      this.applyAccount(this.accounts.current, this.accounts.currentSave);
      this.showScreen('menu');
    }
  }

  async grantFolder() {
    this.setLauncherError('');
    const result = await this.accounts.grantFolder();
    if (!result.ok) { this.setLauncherError(result.error); return; }
    this.refreshLauncher();
    if (this.accounts.canPlay()) {
      this.applyAccount(this.accounts.current, this.accounts.currentSave);
      this.showScreen('menu');
    }
  }

  async logoutToLauncher() {
    await this.persist();
    await this.accounts.logout();
    this.currentAccount = null;
    this.runState = null;
    this.lastOptions = null;
    this.sectorCleared = 0;
    this.showScreen('launcher');
  }

  /** Instantánea de la partida actual, lista para escribirse en el datasave. */
  captureRunState() {
    if (!this.game?.run) return null;
    const snapshot = this.game.getResumeState
      ? this.game.getResumeState()
      : { version: 1, run: JSON.parse(JSON.stringify(this.game.run)) };
    snapshot.options = { ...(this.lastOptions || {}), ...(snapshot.options || {}) };
    snapshot.sectorCleared = this.sectorCleared;
    this.runState = snapshot;
    return snapshot;
  }

  /** Pausa y guarda antes de mostrar el overlay: salir en pausa nunca pierde el ciclo. */
  async pauseAndSave() {
    if (this.game.screen !== 'playing' && this.game.screen !== 'paused') return false;
    this.game.pause();
    this.captureRunState();
    this.showPause(true, 'GUARDANDO…');
    const ok = await this.persist();
    this.showPause(true, ok ? 'PARTIDA GUARDADA' : 'NO SE PUDO GUARDAR');
    return ok;
  }

  resumeSavedRun() {
    const snap = this.runState;
    if (!snap) return;
    if (snap.version !== 1) {
      this.startCycle({ ...(this.lastOptions || {}), continueRun: true, run: snap });
      return;
    }
    const options = {
      ...(this.lastOptions || {}),
      ...(snap.options || {}),
      continueRun: true,
      run: snap.run,
      resumeState: snap
    };
    this.startCycle(options, snap.loadout || null);
  }

  // Una sola región viva para todo el juego: evita duplicar toasts y saturar el HUD.
  announce(message) {
    if (!this.live || !message) return;
    const text = String(message);
    if (text === this.lastAnnouncement) return;
    this.lastAnnouncement = text;
    this.live.textContent = '';
    requestAnimationFrame(() => { this.live.textContent = text; });
  }

  // ---------- Vibración de interfaz (feedback visual del UI) ----------
  // Animación de vibración (Web Animations API) sobre el contenedor raíz del juego:
  // mueve sutilmente / sacude / pulsa la interfaz para dar feedback al usuario.
  vibrate(pattern = 'soft', target = null) {
    if (typeof window !== 'undefined' && window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = target || (typeof document !== 'undefined' ? document.getElementById('app') : null);
    if (!el || typeof el.animate !== 'function') return;
    const presets = {
      soft: [
        { transform: 'translate(0, 0.35px)' }, { transform: 'translate(0, -0.35px)' },
        { transform: 'translate(0, 0.35px)' }, { transform: 'translate(0, -0.35px)' },
        { transform: 'translate(0, 0.35px)' }, { transform: 'translate(0, -0.35px)' },
        { transform: 'translate(0, 0.35px)' }, { transform: 'translate(0, -0.35px)' },
        { transform: 'translate(0, 0.35px)' }, { transform: 'translate(0, -0.35px)' },
        { transform: 'translate(0, 0.35px)' }, { transform: 'translate(0, -0.35px)' },
        { transform: 'translate(0, 0.35px)' }, { transform: 'translate(0, -0.35px)' },
        { transform: 'translate(0, 0.35px)' }, { transform: 'translate(0, -0.35px)' },
        { transform: 'translate(0, 0.35px)' }, { transform: 'translate(0, -0.35px)' },
        { transform: 'translate(0, 0.35px)' }
      ],
      impact: [
        { transform: 'translate(0, 0) rotate(0deg)' },
        { transform: 'translate(-2px, 0) rotate(-0.7deg)' },
        { transform: 'translate(2px, 0) rotate(0.7deg)' },
        { transform: 'translate(-2px, 0) rotate(-0.7deg)' },
        { transform: 'translate(2px, 0) rotate(0.7deg)' },
        { transform: 'translate(-2px, 0) rotate(-0.7deg)' },
        { transform: 'translate(0, 0) rotate(0deg)' }
      ],
      success: [
        { transform: 'scale(1.005) translate(0, -2px)' },
        { transform: 'scale(0.995) translate(0, 2px)' },
        { transform: 'scale(1.005) translate(0, -2px)' }
      ],
      critical: [
        { transform: 'translate(0, -7px) rotate(0.9deg)' },
        { transform: 'translate(4px, -5px) rotate(0.9deg)' },
        { transform: 'translate(-4px, 5px) rotate(-0.9deg)' },
        { transform: 'translate(0, -7px) rotate(0.9deg)' }
      ]
    };
    const frames = presets[pattern] || presets.soft;
    const duration = pattern === 'critical' ? 220 : pattern === 'impact' ? 180 : pattern === 'success' ? 200 : 140;
    const animation = el.animate(frames, { duration, easing: 'ease-in-out', iterations: 1, fill: 'none' });
    return animation;
  }

  feedbackVibrate(pattern = 'soft', target = null) { return this.vibrate(pattern, target); }

  vibrateElement(el, pattern = 'soft') {
    if (!el || typeof el.animate !== 'function') return;
    if (typeof window !== 'undefined' && window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const presets = {
      soft: [{ transform: 'translate(0, 0.35px)' }, { transform: 'translate(0, -0.35px)' }, { transform: 'translate(0, 0.35px)' }],
      impact: [{ transform: 'translate(0, 0) rotate(0deg)' }, { transform: 'translate(-2px, 0) rotate(-0.7deg)' }, { transform: 'translate(0, 0) rotate(0deg)' }],
      success: [{ transform: 'scale(1.005)' }, { transform: 'scale(0.995)' }, { transform: 'scale(1.005)' }],
      critical: [{ transform: 'translate(0, -7px) rotate(0.9deg)' }, { transform: 'translate(0, -7px) rotate(0.9deg)' }]
    };
    const frames = presets[pattern] || presets.soft;
    return el.animate(frames, { duration: pattern === 'critical' ? 220 : pattern === 'impact' ? 180 : pattern === 'success' ? 200 : 140, easing: 'ease-in-out', iterations: 1, fill: 'none' });
  }

  // Tab queda dentro del diálogo; Escape lo gestiona el handler global.
  trapFocus(root, e) {
    if (e.key !== 'Tab') return;
    const items = [...root.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(el => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!root.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
  }

  setLauncherError(message) {
    const el = document.getElementById('launcher-error');
    if (el) el.textContent = message || '';
    if (message) this.announce(message);
  }

  setEditorError(message) {
    const el = document.getElementById('account-editor-error');
    if (el) el.textContent = message || '';
    if (message) this.announce(message);
  }

  avatarInner(account) {
    if (account?.photo) return `<img src="${this.escapeHtml(account.photo)}" alt="" />`;
    return this.escapeHtml(
      String(account?.nickname || '??').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()
    );
  }

  avatarMarkup(account, className = 'avatar') {
    const color = /^#[0-9a-f]{6}$/i.test(String(account?.color || '')) ? account.color : '#00f3ff';
    const style = account?.photo ? '' : ` style="background:${color};box-shadow:0 0 16px ${color}66"`;
    return `<span class="${className}"${style}>${this.avatarInner(account)}</span>`;
  }

  /** Recorta la foto a 192×192 y la convierte en JPEG embebido, sin assets externos. */
  async processAvatarFile(file) {
    if (!file) return null;
    if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) {
      throw new Error('La foto debe ser PNG, JPG o WebP.');
    }
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#05050a';
    ctx.fillRect(0, 0, 192, 192);

    let source;
    let objectUrl = null;
    if (typeof createImageBitmap === 'function') {
      source = await createImageBitmap(file);
    } else {
      objectUrl = URL.createObjectURL(file);
      source = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        img.src = objectUrl;
      });
    }
    try {
      const side = Math.min(source.width, source.height);
      const sx = (source.width - side) / 2;
      const sy = (source.height - side) / 2;
      ctx.drawImage(source, sx, sy, side, side, 0, 0, 192, 192);
    } finally {
      source.close?.();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
    let quality = 0.82;
    let data = canvas.toDataURL('image/jpeg', quality);
    while (data.length > 110000 && quality > 0.5) {
      quality -= 0.1;
      data = canvas.toDataURL('image/jpeg', quality);
    }
    return data;
  }

  setAuthMode(mode) {
    const isRegister = mode === 'register';
    document.getElementById('form-login')?.classList.toggle('hidden', isRegister);
    document.getElementById('form-register')?.classList.toggle('hidden', !isRegister);
    const loginTab = document.getElementById('tab-login');
    const registerTab = document.getElementById('tab-register');
    loginTab?.classList.toggle('selected', !isRegister);
    registerTab?.classList.toggle('selected', isRegister);
    loginTab?.setAttribute('aria-selected', String(!isRegister));
    registerTab?.setAttribute('aria-selected', String(isRegister));
    this.setLauncherError('');
  }

  selectProfile(id) {
    const account = this.accounts?.manifest?.accounts.find(a => a.id === id);
    if (!account) return;
    this.selectedProfileId = id;
    this.refreshLauncher();
    const input = document.getElementById('login-nickname');
    if (input) input.value = account.nickname;
    this.setAuthMode('login');
    document.getElementById('login-password')?.focus();
  }

  refreshLauncher() {
    const list = document.getElementById('launcher-profiles');
    const empty = document.getElementById('launcher-empty');
    const accounts = this.accounts?.manifest?.accounts || [];
    if (list) {
      list.innerHTML = '';
      accounts.forEach(account => {
        const card = document.createElement('div');
        card.className = 'profile-card';
        card.dataset.account = account.id;
        card.classList.toggle('selected', account.id === this.selectedProfileId);
        const meta = account.lastPlayed
          ? new Date(account.lastPlayed).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
          : 'NUEVO';
        card.innerHTML = `
          <button type="button" class="profile-open" data-action="open" aria-label="Entrar como ${this.escapeHtml(account.nickname)}">
            ${this.avatarMarkup(account)}
            <span class="profile-name">${this.escapeHtml(account.nickname)}</span>
            <span class="profile-meta">${meta}</span>
          </button>
          <div class="profile-actions">
            <button type="button" class="profile-action" data-action="edit" aria-label="Editar ${this.escapeHtml(account.nickname)}" title="Editar">✎</button>
            <button type="button" class="profile-action delete" data-action="delete" aria-label="Eliminar ${this.escapeHtml(account.nickname)}" title="Eliminar">×</button>
          </div>`;
        list.appendChild(card);
      });
    }
    if (empty) empty.classList.toggle('hidden', accounts.length > 0);
    const storage = document.getElementById('launcher-storage');
    if (storage) storage.textContent = this.accounts?.storageLabel() || 'DATASAVE · NAVEGADOR';
    const linkFolder = document.getElementById('btn-link-folder');
    if (linkFolder) linkFolder.classList.toggle('hidden', !this.accounts?.supportsFs || !!this.accounts?.directory);
    const grant = document.getElementById('btn-folder-access');
    if (grant) grant.classList.toggle('hidden', !this.accounts?.needsPermission);
    const folderName = document.getElementById('folder-name');
    if (folderName) {
      folderName.textContent = this.accounts?.mode === 'fs' ? `Carpeta: ${this.accounts.directory?.name || 'datasave'}` : '';
      folderName.classList.toggle('hidden', this.accounts?.mode !== 'fs');
    }
  }

  avatarDataUrl(account) {
    const color = /^#[0-9a-f]{6}$/i.test(String(account?.color || '')) ? account.color : '#00f3ff';
    const initials = String(account?.nickname || '??').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" rx="32" fill="${color}"/><text x="64" y="78" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="46" font-weight="900" fill="#05050a">${this.escapeHtml(initials)}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  openAccountEditor(id) {
    const account = this.accounts?.getAccount(id);
    if (!account) return;
    this.editorOpener = document.activeElement;
    this.editingAccountId = id;
    this.removeEditorPhoto = false;
    this.deleteArmed = false;
    const set = (elementId, value) => {
      const el = document.getElementById(elementId);
      if (el) el.value = value;
    };
    set('edit-nickname', account.nickname);
    set('edit-color', /^#[0-9a-f]{6}$/i.test(String(account.color || '')) ? account.color : '#00f3ff');
    set('edit-password-new', '');
    set('edit-password-current', '');
    set('edit-photo', '');
    const preview = document.getElementById('edit-avatar-preview');
    if (preview) preview.src = account.photo || this.avatarDataUrl(account);
    const deleteBtn = document.getElementById('btn-account-delete');
    if (deleteBtn) { deleteBtn.disabled = false; deleteBtn.textContent = 'ELIMINAR CUENTA'; }
    this.setEditorError('');
    const editor = document.getElementById('account-editor');
    editor?.classList.remove('hidden');
    if (editor) editor.onkeydown = e => this.trapFocus(editor, e);
    this.announce(`Editando perfil ${account.nickname}. El diálogo requiere la contraseña actual para guardar o borrar.`);
    requestAnimationFrame(() => document.getElementById('edit-nickname')?.focus());
  }

  closeAccountEditor() {
    const editor = document.getElementById('account-editor');
    const wasOpen = editor && !editor.classList.contains('hidden');
    editor?.classList.add('hidden');
    this.editingAccountId = null;
    this.removeEditorPhoto = false;
    this.deleteArmed = false;
    this.setEditorError('');
    if (wasOpen) {
      const opener = this.editorOpener;
      this.editorOpener = null;
      requestAnimationFrame(() => {
        if (opener?.isConnected && opener.offsetParent !== null) opener.focus();
        else document.getElementById('login-nickname')?.focus();
      });
    }
  }

  async saveAccountEdit(event) {
    event?.preventDefault();
    const id = this.editingAccountId;
    if (!id) return;
    this.setEditorError('');
    const btn = document.getElementById('btn-account-save');
    if (btn) btn.disabled = true;
    try {
      const file = document.getElementById('edit-photo')?.files?.[0];
      const newPassword = document.getElementById('edit-password-new')?.value || '';
      const changes = {
        nickname: document.getElementById('edit-nickname')?.value || '',
        color: document.getElementById('edit-color')?.value || '#00f3ff',
        password: newPassword || undefined
      };
      if (file) changes.photo = await this.processAvatarFile(file);
      else if (this.removeEditorPhoto) changes.photo = null;
      const password = document.getElementById('edit-password-current')?.value || '';
      const { account } = await this.accounts.updateAccount(id, changes, password);
      if (this.currentAccount?.id === id) {
        this.currentAccount = account;
        this.refreshMenuIdentity();
      }
      this.selectedProfileId = id;
      this.refreshLauncher();
      this.closeAccountEditor();
      this.showToast('PERFIL ACTUALIZADO');
    } catch (err) {
      this.setEditorError(err?.message || 'No se pudo actualizar la cuenta.');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async deleteAccountFromEditor() {
    const id = this.editingAccountId;
    if (!id) return;
    const password = document.getElementById('edit-password-current')?.value || '';
    if (!password) {
      this.setEditorError('Escribe tu contraseña actual para eliminar la cuenta.');
      return;
    }
    const btn = document.getElementById('btn-account-delete');
    if (!this.deleteArmed) {
      this.deleteArmed = true;
      if (btn) btn.textContent = 'CONFIRMAR ELIMINACIÓN';
      this.setEditorError('Pulsa de nuevo para borrar la cuenta y su partida.');
      return;
    }
    this.setEditorError('');
    if (btn) btn.disabled = true;
    try {
      await this.accounts.deleteAccount(id, password);
      if (this.currentAccount?.id === id) {
        this.currentAccount = null;
        this.runState = null;
        this.lastOptions = null;
      }
      if (this.selectedProfileId === id) this.selectedProfileId = null;
      this.closeAccountEditor();
      this.refreshLauncher();
      this.showToast('CUENTA ELIMINADA');
    } catch (err) {
      this.setEditorError(err?.message || 'No se pudo eliminar la cuenta.');
      if (btn) { btn.disabled = false; btn.textContent = 'CONFIRMAR ELIMINACIÓN'; }
    }
  }

  refreshMenuIdentity() {
    const user = document.getElementById('menu-user');
    if (user) user.textContent = this.currentAccount?.nickname || '—';
    const avatar = document.getElementById('menu-avatar');
    if (avatar) {
      avatar.innerHTML = this.currentAccount ? this.avatarInner(this.currentAccount) : '—';
      const color = /^#[0-9a-f]{6}$/i.test(String(this.currentAccount?.color || '')) ? this.currentAccount.color : '#00f3ff';
      const tinted = !!this.currentAccount && !this.currentAccount.photo;
      avatar.style.background = tinted ? color : '';
      avatar.style.boxShadow = tinted ? `0 0 12px ${color}66` : '';
    }
    const resume = document.getElementById('btn-resume-save');
    if (resume) {
      resume.classList.toggle('hidden', !this.runState);
      if (this.runState) {
        const done = Number(this.runState.run?.cyclesDone ?? this.runState.cyclesDone) || 0;
        resume.textContent = `CONTINUAR · C${Math.min(999, done + 1)}`;
      }
    }
    const campaign = document.getElementById('btn-jugar');
    if (campaign) campaign.textContent = this.runState ? 'NUEVA CAMPAÑA' : 'CAMPAÑA';
  }

  escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }

  applySettings() {
    const s = this.progress.settings || {};
    const setChecked = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.checked = value;
    };
    setChecked('setting-audio', s.audio !== false);
    setChecked('setting-haptic', s.haptic !== false);
    setChecked('setting-reduce-flash', !!s.reduceFlash);
    setChecked('setting-colorblind', !!s.colorblind);

    window.__hapticsEnabled = s.haptic !== false;
    window.__reduceFlash = !!s.reduceFlash;
    window.__colorblind = !!s.colorblind;
    document.documentElement.classList.toggle('colorblind', !!s.colorblind);
    this.audio.setEnabled(s.audio !== false);
  }

  setSetting(key, value) {
    this.progress.settings = this.progress.settings || {};
    this.progress.settings[key] = value;
    this.writeProgress(false);
  }

  // Genera las opciones desde el catálogo único (content.js): 20 cursores y 15 chips.
  buildPrepOptions() {
    const hammers = document.getElementById('prep-hammers');
    if (hammers) {
      hammers.innerHTML = '';
      CURSORS.forEach(c => {
        const el = document.createElement('div');
        el.className = 'prep-chip';
        el.dataset.hammer = c.id;
        el.textContent = c.name;
        el.title = `${c.name}: ${c.skill}`;
        el.tabIndex = 0;
        el.setAttribute('role', 'radio');
        el.setAttribute('aria-label', `${c.name}. ${c.skill}`);
        hammers.appendChild(el);
      });
    }
    const chips = document.getElementById('prep-chips');
    if (chips) {
      chips.innerHTML = '';
      Object.entries(this.chipLabels).forEach(([id, label]) => {
        const el = document.createElement('div');
        el.className = 'prep-chip';
        el.dataset.chip = id;
        el.textContent = label;
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', label);
        el.setAttribute('aria-pressed', 'false');
        chips.appendChild(el);
      });
    }
  }

  bestScoreAll() {
    const byBoard = Object.values(this.progress.bestScoreByBoard || {}).map(n => Number(n) || 0);
    return Math.max(Number(this.progress.bestScore) || 0, 0, ...byBoard);
  }

  isCursorUnlocked(cursor) {
    if (!cursor || cursor.unlock === 'free') return true;
    if (cursor.unlock === 'shop') return (this.progress.ownedCursors || []).includes(cursor.id);
    if (cursor.unlock === 'boss2') return (this.progress.bossDefeated || []).includes(2);
    if (cursor.unlock === 'boss3') return (this.progress.bossDefeated || []).includes(3);
    if (cursor.unlock === 'boss4') return (this.progress.bossDefeated || []).includes(4);
    if (cursor.unlock === 'prestige') return (this.progress.ascension || 0) > 0;
    return false;
  }

  bindUI() {
    // Launcher
    document.getElementById('form-login')?.addEventListener('submit', e => this.handleAuth('login', e));
    document.getElementById('form-register')?.addEventListener('submit', e => this.handleAuth('register', e));
    this.onClick('tab-login', () => this.setAuthMode('login'));
    this.onClick('tab-register', () => this.setAuthMode('register'));
    this.onClick('btn-link-folder', () => this.linkFolder());
    this.onClick('btn-folder-access', () => this.grantFolder());
    const profileRoot = document.getElementById('launcher-profiles');
    profileRoot?.addEventListener('click', e => {
      const card = e.target.closest('[data-account]');
      if (!card) return;
      const action = e.target.closest('[data-action]')?.dataset.action || 'open';
      if (action === 'edit') this.openAccountEditor(card.dataset.account);
      else if (action === 'delete') this.openAccountEditor(card.dataset.account);
      else this.selectProfile(card.dataset.account);
    });

    // CRUD del launcher
    document.getElementById('form-account-edit')?.addEventListener('submit', e => this.saveAccountEdit(e));
    this.onClick('btn-account-close', () => this.closeAccountEditor());
    this.onClick('btn-account-delete', () => this.deleteAccountFromEditor());
    this.onClick('btn-remove-photo', () => {
      this.removeEditorPhoto = true;
      const preview = document.getElementById('edit-avatar-preview');
      const account = this.accounts?.getAccount(this.editingAccountId);
      if (preview && account) preview.src = this.avatarDataUrl(account);
      const file = document.getElementById('edit-photo');
      if (file) file.value = '';
    });
    document.getElementById('edit-photo')?.addEventListener('change', async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const preview = document.getElementById('edit-avatar-preview');
        if (preview) preview.src = await this.processAvatarFile(file);
        this.removeEditorPhoto = false;
        this.setEditorError('');
      } catch (err) {
        this.setEditorError(err?.message || 'No se pudo leer la imagen.');
      }
    });
    document.getElementById('edit-password-current')?.addEventListener('input', () => {
      if (this.deleteArmed) {
        this.deleteArmed = false;
        const btn = document.getElementById('btn-account-delete');
        if (btn) btn.textContent = 'ELIMINAR CUENTA';
      }
    });
    document.getElementById('register-photo')?.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      this.setLauncherError(file.size > 4 * 1024 * 1024 ? 'La foto es demasiado grande (máx. 4 MB).' : '');
    });

    // Menú
    this.onClick('btn-jugar', () => { this.runState = null; this.lastOptions = null; this.persist(); this.showScreen('prep'); });
    this.onClick('btn-resume-save', () => this.resumeSavedRun());
    this.onClick('btn-cambiar-usuario', () => this.logoutToLauncher());
    this.onClick('btn-daily', () => this.startDaily());
    this.onClick('btn-board', () => this.showScreen('leaderboard'));
    this.onClick('btn-board-back', () => this.showScreen('menu'));
    this.onClick('btn-ascend', () => this.ascend());
    this.onClick('btn-mejoras', () => this.showScreen('upgrades'));
    this.onClick('btn-guia', () => this.showScreen('guide'));
    this.onClick('btn-volver-guide', () => this.showScreen('menu'));
    this.onClick('btn-archivo', () => this.showScreen('archive'));
    this.onClick('btn-volver-archive', () => this.showScreen('menu'));
    this.onClick('btn-ajustes', () => this.showScreen('settings'));
    this.onClick('btn-modmenu', () => this.showScreen('modmenu'));
    this.onClick('btn-volver-modmenu', () => this.showScreen('menu'));
    // Modmenu QA
    this.onClick('modmenu-btn-set-cycle-1', () => this.modmenuSetCycle(1));
    this.onClick('modmenu-btn-set-cycle-999', () => this.modmenuSetCycle(999));
    this.onClick('modmenu-btn-set-sector-5', () => this.modmenuSetSector(5));
    this.onClick('modmenu-btn-force-boss', () => this.modmenuForceBoss());
    this.onClick('modmenu-btn-asc-nv1', () => this.modmenuAscension(1));
    this.onClick('modmenu-btn-asc-nv3', () => this.modmenuAscension(3));
    this.onClick('modmenu-btn-nightmare', () => this.modmenuNightmare(true));
    this.onClick('modmenu-btn-clear-nightmare', () => this.modmenuNightmare(false));
    this.onClick('modmenu-btn-start-master', () => this.modmenuStartMasterCollapse());
    this.onClick('modmenu-btn-spawn-master', () => this.modmenuSpawnMaster());
    this.onClick('modmenu-btn-give-credits', () => this.modmenuGiveCredits());
    this.onClick('modmenu-btn-unlock-all', () => this.modmenuUnlockAll());
    this.onClick('modmenu-btn-full-voltage', () => this.modmenuFullVoltage());
    this.onClick('modmenu-btn-go-menu', () => this.modmenuGoMenu());
    this.onClick('modmenu-btn-go-prep', () => this.modmenuGoPrep());

    // Preparación
    this.onClick('btn-iniciar', () => this.startCycle({ sector: this.progress.sector || 1 }));
    this.onClick('btn-volver-menu', () => this.showScreen('menu'));

    // Mejoras: pestañas y carruseles del rediseño.
    document.querySelectorAll('#screen-upgrades .up-tab').forEach(btn => {
      btn.addEventListener('click', () => this.setUpgradeTab(btn.dataset.tab));
    });
    // Guía: pestañas con ratón, Enter y flechas (patrón tablist accesible).
    const guideTabs = Array.from(document.querySelectorAll('#screen-guide .guide-tab'));
    guideTabs.forEach((btn, i) => {
      btn.addEventListener('click', () => this.renderGuide(btn.dataset.guide));
      btn.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = guideTabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + guideTabs.length) % guideTabs.length];
        next.focus();
        this.renderGuide(next.dataset.guide);
      });
    });
    this.onClick('up-hud-cursor', () => this.setUpgradeTab('cursors'));
    this.onClick('up-hud-slots-btn', () => this.setUpgradeTab('chips'));
    this.onClick('up-mute', () => this.toggleUpgradeMute());
    this.onClick('up-cursor-prev', () => this.moveCursorCarousel(-1));
    this.onClick('up-cursor-next', () => this.moveCursorCarousel(1));
    this.onClick('up-chip-prev', () => this.moveChipCarousel(-1));
    this.onClick('up-chip-next', () => this.moveChipCarousel(1));
    document.querySelectorAll('#screen-upgrades .up-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        this.chipFilter = btn.dataset.filter;
        this.chipIndex = 0;
        this.renderUpgradeChips();
      });
    });
    document.addEventListener('keydown', e => this.onUpgradeKey(e));

    // Mejoras
    this.onClick('btn-volver-upgrades', () => this.showScreen('menu'));
    this.onClick('upgrade-unlock-chain', () => this.buyChip('chain_master', LEGACY_PRICES.chain_master));
    this.onClick('upgrade-unlock-mirror', () => this.buyChip('mirror_core', LEGACY_PRICES.mirror_core));
    this.onClick('upgrade-unlock-reflejo', () => this.buyChip('reflejo', LEGACY_PRICES.reflejo));
    this.onClick('upgrade-unlock-crio', () => this.buyChip('criogenia', LEGACY_PRICES.criogenia));
    this.onClick('upgrade-unlock-nucleo', () => this.buyChip('nucleo', LEGACY_PRICES.nucleo));
    this.onClick('upgrade-pulso', () => this.buyUpgrade('pulso', LEGACY_PRICES.pulso));
    this.onClick('upgrade-tesla', () => this.buyUpgrade('tesla', LEGACY_PRICES.tesla));

    // Listas dinámicas del catálogo ampliado
    const delegate = (id, attr, cb) => {
      const root = document.getElementById(id);
      if (!root) return;
      root.addEventListener('click', e => {
        const btn = e.target.closest(`[data-${attr}]`);
        if (!btn) return;
        cb(btn.dataset[attr]);
      });
    };
    delegate('upgrade-abilities', 'ability', id => this.buyAbility(id));
    delegate('upgrade-cursors', 'cursor', id => this.buyCursorSkill(id));
    delegate('upgrade-chips-extra', 'chip', id => this.buyChipExtra(id));

    // Cursores
    document.querySelectorAll('#prep-hammers .prep-chip').forEach(el => {
      el.addEventListener('click', () => this.selectHammer(el.dataset.hammer));
    });

    // Chips
    document.querySelectorAll('#prep-chips .prep-chip').forEach(el => {
      el.addEventListener('click', () => this.toggleChip(el.dataset.chip));
    });

    // Teclado: las opciones de carga son controles, no simples texto
    document.querySelectorAll('#prep-hammers .prep-chip, #prep-chips .prep-chip').forEach(el => {
      el.setAttribute('tabindex', '0');
      if (el.dataset.hammer || el.dataset.board) el.setAttribute('role', 'radio');
      if (el.dataset.chip) {
        el.setAttribute('role', 'button');
        el.setAttribute('aria-pressed', el.classList.contains('selected') ? 'true' : 'false');
      }
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          el.click();
        }
      });
    });

    // Resultados
    this.onClick('btn-reintentar', () => {
      if (this.game.daily) { this.showScreen('leaderboard'); return; }
      this.startCycle({
        ...(this.lastOptions || {}), continueRun: true, run: this.runState
      });
    });
    this.onClick('btn-menu-results', () => this.showScreen('menu'));
    this.onClick('btn-final', () => this.showScreen('final'));
    this.onClick('btn-final-accept', () => this.chooseEnding('accept'));
    this.onClick('btn-final-reject', () => this.chooseEnding('reject'));
    this.onClick('btn-ascend-final', () => this.ascend());
    this.onClick('btn-final-menu', () => this.showScreen('menu'));
    this.onClick('btn-final-board', () => this.showScreen('leaderboard'));
    this.onClick('btn-results-board', () => this.showScreen('leaderboard'));
    this.onClick('btn-continuar', () => {
      // Avanzar según el jefe derrotado y conservar la run (tier de voltaje y rondas)
      const next = Math.min(5, (this.sectorCleared || this.progress.sector || 1) + 1);
      this.progress.sector = next;
      this.writeProgress(false);
      this.startCycle({
        ...(this.lastOptions || {}), sector: next,
        continueRun: true, run: this.runState
      });
    });

    // Ajustes
    this.onClick('btn-volver-settings', () => this.showScreen('menu'));
    document.getElementById('setting-audio').addEventListener('change', (e) => {
      this.audio.setEnabled(e.target.checked);
      this.setSetting('audio', e.target.checked);
    });
    document.getElementById('setting-haptic').addEventListener('change', (e) => {
      window.__hapticsEnabled = e.target.checked;
      this.setSetting('haptic', e.target.checked);
    });
    document.getElementById('setting-reduce-flash').addEventListener('change', (e) => {
      window.__reduceFlash = e.target.checked;
      this.setSetting('reduceFlash', e.target.checked);
    });
    document.getElementById('setting-colorblind').addEventListener('change', (e) => {
      window.__colorblind = e.target.checked;
      document.documentElement.classList.toggle('colorblind', e.target.checked);
      this.setSetting('colorblind', e.target.checked);
    });

    // Pausa: botón del HUD, guardado explícito y salida sin perder la partida.
    this.onClick('btn-pause', () => this.pauseAndSave());
    this.onClick('btn-resume', () => { this.game.resume(); this.showPause(false); });
    this.onClick('btn-save-pause', () => this.pauseAndSave());
    this.onClick('btn-exit-pause', async () => {
      await this.pauseAndSave();
      this.game.startMenu();
      this.showScreen('menu');
    });

    // Tecla ESC para pausa
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const editor = document.getElementById('account-editor');
      if (editor && !editor.classList.contains('hidden')) {
        e.preventDefault();
        this.closeAccountEditor();
        return;
      }
      if (this.game.screen === 'playing') this.pauseAndSave();
      else if (this.game.screen === 'paused') { this.game.resume(); this.showPause(false); }
    });
  }

  onClick(id, cb) {
    // Botones nativos: `click` cubre puntero, Enter y Espacio sin impedir el foco.
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', cb);
  }

  // ---------- Ciclo Diario / Ascensión / Desenlace ----------

  dailyKey() {
    return todayKey();
  }

  dailySeed() {
    const key = this.dailyKey();
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /** Una sola run oficial por día; una partida pausada de hoy se reanuda. */
  startDaily() {
    const key = this.dailyKey();
    const saved = this.runState;
    if (saved?.options?.daily && saved.options.date === key) {
      this.resumeSavedRun();
      return;
    }
    if (this.progress.dailyRuns?.[key]) {
      this.showToast('YA JUGASTE LA RUN DIARIA · CONSULTA LA TABLA');
      this.showScreen('leaderboard');
      return;
    }
    this.startCycle({ daily: true, seed: this.dailySeed(), date: key, sector: 1, board: '3x3' });
  }

  dateShift(key, days) {
    const [y, m, d] = String(key).split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    dt.setDate(dt.getDate() + days);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  computeDailyStreak() {
    const runs = this.progress.dailyRuns || {};
    let cursor = this.dailyKey();
    if (!runs[cursor]) {
      cursor = this.dateShift(cursor, -1);
      if (!runs[cursor]) return 0;
    }
    let streak = 0;
    while (runs[cursor]) {
      streak++;
      cursor = this.dateShift(cursor, -1);
    }
    return streak;
  }

  recordDailyRun() {
    const g = this.game;
    if (!g.daily || !g.dailyDate) return null;
    const runs = this.progress.dailyRuns || (this.progress.dailyRuns = {});
    const seed = g.dailySeedValue != null ? g.dailySeedValue : this.dailySeed();
    const prev = runs[g.dailyDate];
    const run = {
      score: g.score.score,
      seed,
      nickname: this.currentAccount?.nickname || null,
      loadout: { hammer: g.loadout.hammer, chips: Array.from(g.loadout.chips || []) },
      code: dailyCode(seed, g.score.score, g.dailyDate),
      ts: Date.now(),
      published: false
    };
    if (prev && (prev.score || 0) >= run.score) return prev;
    runs[g.dailyDate] = run;
    const best = this.progress.dailyBest || (this.progress.dailyBest = {});
    best[g.dailyDate] = Math.max(best[g.dailyDate] || 0, run.score);
    this.progress.dailyStreak = this.computeDailyStreak();
    return run;
  }

  /** Publica la mejor run diaria; sin backend queda encolada para la tabla offline. */
  async publishDailyRun(run) {
    if (!run || run.published || !this.leaderboard) return;
    try {
      const result = await this.leaderboard.submit({
        ...run,
        date: this.game.dailyDate,
        nickname: run.nickname || this.currentAccount?.nickname
      });
      run.published = true;
      run.publishState = result.ok ? 'sent' : (result.reason || 'queued');
      this.writeProgress(false);
    } catch (e) {
      run.published = true;
      run.publishState = 'error';
      this.writeProgress(false);
    }
  }

  ascend() {
    this.progress.ascension = (this.progress.ascension || 0) + 1;
    this.progress.sector = 1;
    this.progress.ending = false;
    this.progress.endingChoice = null;
    this.writeProgress(false);
    const unlockedRule = ascensionRuleNames(this.progress.ascension).pop();
    this.showToast(`ASCENSIÓN NV ${this.progress.ascension} · ${unlockedRule || 'REGLA NUEVA'} · SECTOR 1 REINICIADO`);
    this.showScreen('prep');
  }

  chooseEnding(choice) {
    this.progress.ending = true;
    this.progress.endingChoice = choice;
    this.progress.endingReward = choice === 'accept'
      ? { type: 'credit', value: 0.1, consumed: false }
      : { type: 'chip', chip: 'perfect_window', consumed: false };
    this.writeProgress(false);
    this.renderFinal();
    this.showToast(choice === 'accept'
      ? 'EL SISTEMA TE ACEPTA · +10% CRÉDITOS EN TU PRÓXIMO CICLO'
      : 'EL SISTEMA TE DEJA IR · VENTANA ×1.5 EN TU PRÓXIMO CICLO');
  }

  renderFinal() {
    const content = document.getElementById('final-content');
    if (!content) return;
    const choice = this.progress.endingChoice;
    const common = `
      <p><strong>EL SISTEMA:</strong> "Cinco sectores. Cinco núcleos. Y todavía vuelves."</p>
      <p>El Gólem calla. El Espejo ya no miente. El Prisma deja de reflejar. El Crio se derrite. La Sobrecarga se apaga.</p>`;
    if (choice === 'accept') {
      content.innerHTML = common + `
        <p><strong>ACEPTASTE EL SISTEMA:</strong> la cabina te reconoce como operador. Los núcleos vuelven a girar, ahora a tu ritmo.</p>
        <p><strong>RECOMPENSA:</strong> +10% de créditos en tu próximo ciclo.</p>
        <p><em>REGISTRO SELLADO · ASCENSIÓN DISPONIBLE</em></p>`;
    } else if (choice === 'reject') {
      content.innerHTML = common + `
        <p><strong>RECHAZASTE EL SISTEMA:</strong> apagas la cabina. Antes de cerrarla, el último núcleo guarda tu récord para quien llegue después.</p>
        <p><strong>RECOMPENSA:</strong> VENTANA ×1.5 (temporal) en tu próximo ciclo.</p>
        <p><em>REGISTRO ABIERTO · EL SISTEMA SIGUE APRENDIENDO</em></p>`;
    } else {
      content.innerHTML = common + `
        <p>La cabina espera una respuesta. Aceptar la convierte en tu herramienta; rechazarla la deja atrás.</p>
        <p><em>DECISIÓN PENDIENTE</em></p>`;
    }
    const accept = document.getElementById('btn-final-accept');
    const reject = document.getElementById('btn-final-reject');
    const ascendFinal = document.getElementById('btn-ascend-final');
    if (accept) accept.classList.toggle('hidden', !!choice);
    if (reject) reject.classList.toggle('hidden', !!choice);
    if (ascendFinal) ascendFinal.classList.toggle('hidden', !choice);
  }

  // ---------- Navegación ----------

  showScreen(name) {
    this.closeAccountEditor();
    if (name !== 'launcher' && !this.accounts?.canPlay()) {
      name = 'launcher';
    }
    Object.values(this.screens).forEach(s => {
      if (s) { s.classList.remove('active'); s.classList.add('hidden'); }
    });
    this.pauseOverlay.classList.add('hidden');
    this.hud.classList.add('hidden');

    if (name === 'launcher') {
      this.refreshLauncher();
      this.setAuthMode('login');
      this.screens.launcher?.classList.remove('hidden');
      this.screens.launcher?.classList.add('active');
      this.audio.stopMusic();
      requestAnimationFrame(() => document.getElementById('login-nickname')?.focus());
    } else if (name === 'menu') {
      this.refreshMenuIdentity();
      this.screens.menu.classList.remove('hidden');
      this.screens.menu.classList.add('active');
      this.audio.stopMusic();
      const mc = document.getElementById('menu-credits');
      if (mc) mc.textContent = this.game.credits;
      const ms = document.getElementById('menu-sector');
      const asc = this.progress.ascension || 0;
      if (ms) ms.textContent = `Cabina de Reflejos · Sector ${this.progress.sector || 1}${asc ? ` · ASCENSIÓN ${asc}` : ''}`;
      const ascendBtn = document.getElementById('btn-ascend');
      if (ascendBtn) {
        ascendBtn.classList.toggle('hidden', !(asc > 0 || this.progress.ending));
        ascendBtn.textContent = `ASCENDER${asc ? ` · NV ${asc + 1}` : ''}`;
      }
      const dailyBtn = document.getElementById('btn-daily');
      const streak = this.computeDailyStreak();
      const played = !!this.progress.dailyRuns?.[this.dailyKey()];
      if (dailyBtn) {
        dailyBtn.textContent = played
          ? `RUN DIARIA · YA JUGADA${streak ? ` · RACHA ${streak}` : ''}`
          : `RUN DIARIA${streak ? ` · RACHA ${streak}` : ''}`;
      }
      this.refreshMenuRecords();
    } else if (name === 'prep') {
      this.renderPrep();
      this.screens.prep.classList.remove('hidden');
      this.screens.prep.classList.add('active');
    } else if (name === 'results') {
      this.renderResults();
      this.screens.results.classList.remove('hidden');
      this.screens.results.classList.add('active');
      this.hud.classList.add('hidden');
    } else if (name === 'archive') {
      this.renderArchive();
      this.screens.archive.classList.remove('hidden');
      this.screens.archive.classList.add('active');
    } else if (name === 'guide') {
      this.renderGuide();
      this.screens.guide.classList.remove('hidden');
      this.screens.guide.classList.add('active');
    } else if (name === 'upgrades') {
      this.renderUpgrades();
      this.screens.upgrades.classList.remove('hidden');
      this.screens.upgrades.classList.add('active');
    } else if (name === 'final') {
      this.renderFinal();
      this.screens.final.classList.remove('hidden');
      this.screens.final.classList.add('active');
    } else if (name === 'settings') {
      this.screens.settings.classList.remove('hidden');
      this.screens.settings.classList.add('active');
    } else if (name === 'leaderboard') {
      this.screens.leaderboard.classList.remove('hidden');
      this.screens.leaderboard.classList.add('active');
      this.renderLeaderboard();
      this.leaderboard?.syncPending?.();
    } else if (name === 'modmenu') {
      this.screens.modmenu.classList.remove('hidden');
      this.screens.modmenu.classList.add('active');
    }
    if (name !== 'launcher') {
      // El botón que abrió la pantalla desaparece: devolvemos un foco válido.
      const focusIds = {
        menu: 'btn-jugar', prep: 'btn-iniciar', results: 'btn-reintentar',
        archive: 'btn-volver-archive', upgrades: 'btn-volver-upgrades',
        guide: 'btn-volver-guide',
        final: 'btn-final-accept', settings: 'btn-volver-settings',
        leaderboard: 'btn-board-back', modmenu: 'btn-volver-modmenu'
      };
      requestAnimationFrame(() => {
        const screen = this.screens[name];
        let target = document.getElementById(focusIds[name]);
        if (!target || target.offsetParent === null) {
          target = screen?.querySelector('button:not([disabled]):not(.hidden)');
        }
        // Las pantallas largas (guía, archivo, ajustes) no deben abrirse
        // desplazadas hasta el pie solo porque el foco cae en VOLVER.
        if (screen && screen.scrollHeight > screen.clientHeight) screen.scrollTop = 0;
        target?.focus({ preventScroll: true });
      });
    }
  }

  showPause(show, status) {
    if (show && !this.pauseOpener) this.pauseOpener = document.activeElement;
    this.pauseOverlay.classList.toggle('hidden', !show);
    if (show) {
      const overlay = this.pauseOverlay;
      if (overlay) overlay.onkeydown = e => this.trapFocus(overlay, e);
      this.announce('Partida en pausa. Reanuda, guarda o guarda y sal.');
      requestAnimationFrame(() => document.getElementById('btn-resume')?.focus());
    } else {
      if (this.pauseOverlay) this.pauseOverlay.onkeydown = null;
      this.announce('Partida reanudada.');
      const opener = this.pauseOpener;
      this.pauseOpener = null;
      requestAnimationFrame(() => {
        if (opener?.isConnected && opener.offsetParent !== null) opener.focus();
        else document.getElementById('btn-pause')?.focus();
      });
    }
    if (show && status) {
      const el = document.getElementById('pause-save-status');
      if (el) {
        el.textContent = status;
        el.classList.toggle('saved', status === 'PARTIDA GUARDADA');
        this.announce(status);
      }
    }
  }

  refreshMenuRecords() {
    const root = document.getElementById('menu-records');
    if (!root) return;
    const p = this.progress;
    const best = p.bestScore || 0;
    const combo = p.bestCombo || 0;
    const today = p.dailyBest?.[this.dailyKey()] || 0;
    root.innerHTML = `
      <span class="menu-record"><svg class="icon" aria-hidden="true"><use href="#i-trophy"></use></svg>MEJOR <strong>${best.toLocaleString('es-ES')}</strong></span>
      <span class="menu-record"><svg class="icon" aria-hidden="true"><use href="#i-combo"></use></svg>COMBO <strong>×${combo}</strong></span>
      <span class="menu-record"><svg class="icon" aria-hidden="true"><use href="#i-globe"></use></svg>DIARIO <strong>${today.toLocaleString('es-ES')}</strong></span>
    `;
  }

  // ---------- Modmenu QA ----------

  modmenuSetCycle(cycle) {
    this.game.run.cyclesDone = Math.max(0, cycle - 1);
    this.game.run.nextBoss = false;
    this.showToast(`CICLO FORZADO A ${cycle}`);
  }

  modmenuSetSector(sector) {
    this.progress.sector = Math.max(1, sector);
    this.showToast(`SECTOR FORZADO A ${sector}`);
  }

  modmenuForceBoss() {
    this.game.run.nextBoss = true;
    this.showToast('JEFE FORZADO EN EL SIGUIENTE CICLO');
  }

  modmenuAscension(nv) {
    this.progress.ascension = Math.max(0, nv);
    this.showToast(`ASCENSIÓN FORZADA NV ${nv}`);
  }

  modmenuNightmare(on) {
    this.game.nightmare = !!on;
    this.showToast(`PESADILLA ${on ? 'ON' : 'OFF'}`);
  }

  modmenuStartMasterCollapse() {
    // Fuerza ciclo 999, sector 5, ascensión NV3 y lanza el colapso del Núcleo Maestro.
    this.game.run.cyclesDone = 998;
    this.progress.sector = 5;
    this.game.ascension = 3;
    this.game.run.nextBoss = true;
    this.startCycle({ sector: 5, bossMode: true, ascension: 3 });
    this.game.startMasterCoreCollapse();
  }

  modmenuSpawnMaster() {
    this.game.startMasterCoreCollapse();
  }

  modmenuGiveCredits() {
    this.game.credits = (this.game.credits || 0) + 10000000;
    this.progress.credits = this.game.credits;
    this.writeProgress(false);
    this.showToast('+10 000 000 CRÉDITOS');
  }

  modmenuUnlockAll() {
    const allChips = CHIPS_EXTRA.map(c => c.id);
    const allCursors = CURSORS.map(c => c.id);
    this.progress.unlocked = [...new Set([...(this.progress.unlocked || []), ...allChips, ...allCursors])];
    this.progress.ownedCursors = [...new Set([...(this.progress.ownedCursors || ['pulso']), ...allCursors])];
    this.writeProgress(false);
    this.showToast('TODO DESBLOQUEADO');
  }

  modmenuFullVoltage() {
    this.game.voltage = BALANCE.voltage.max;
    this.game.voltageTier = 5;
    this.showToast('VOLTAJE MÁXIMO');
  }

  modmenuGoMenu() { this.showScreen('menu'); }
  modmenuGoPrep() { this.showScreen('prep'); }

  // ---------- Ciclo ----------

  startCycle(options = {}, loadoutOverride = null) {
    if (options.daily && !options.resumeState) {
      const key = options.date || this.dailyKey();
      if (this.progress.dailyRuns?.[key]) {
        this.showToast('YA JUGASTE LA RUN DIARIA · CONSULTA LA TABLA');
        this.showScreen('leaderboard');
        return false;
      }
    }
    this.audio.init();
    this.sectorCleared = 0;
    this.progress.cycles = (this.progress.cycles || 0) + 1;
    this.writeProgress(false);
    // Cada jefe (uno cada 5 ciclos) desbloquea su chip al caer.
    this.game.onBossDefeatedCb = (info) => {
      const sector = info && info.sector ? info.sector : 1;
      this.sectorCleared = sector;
      this.progress.bossKills = (this.progress.bossKills || 0) + 1;
      this.progress.bossDefeated = this.progress.bossDefeated || [];
      if (!this.progress.bossDefeated.includes(sector)) this.progress.bossDefeated.push(sector);
      if (sector === 1) this.unlockChip('chain_master', 'JEFE DERROTADO · RAYO MAESTRO DESBLOQUEADO');
      if (sector === 2) this.unlockChip('mirror_core', 'ESPEJO DERROTADO · CHIP ESPEJO DESBLOQUEADO');
      if (sector === 3) this.unlockChip('reflejo', 'PRISMA DERROTADO · REFLEJO DESBLOQUEADO');
      if (sector === 4) this.unlockChip('criogenia', 'CRIO DERROTADO · CRIOGENIA DESBLOQUEADA');
      if (sector === 5) {
        this.unlockChip('nucleo', 'SOBRECARGA DERROTADA · NÚCLEO DESBLOQUEADO');
        this.progress.ending = true;
      }
      this.writeProgress(false);
    };
    this.game.onMasterDefeatedCb = (info) => {
      // ×5 créditos del ciclo (ya aplicado en triggerSupernovaFinal).
      this.showToast('OVERDRIVE COMPLETADO · ×5 CRÉDITOS DEL CICLO', 'success');
      // Fragmento de Núcleo permanente (prestigio).
      this.progress.fragments = (this.progress.fragments || 0) + 1;
      // Desbloqueo del cursor nucleo si no lo tiene.
      if (!this.progress.ownedCursors.includes('nucleo')) {
        this.progress.ownedCursors.push('nucleo');
        this.showToast('CURSOR NÚCLEO DESBLOQUEADO', 'success');
      }
      this.writeProgress(false);
    };
    const board = options.board || '3x3';
    const runOptions = { ...options, board, ascension: this.progress.ascension || 0 };
    if (options.continueRun) {
      runOptions.continueRun = true;
      runOptions.run = options.run || this.runState?.run || this.runState;
    }
    let hammer = this.selectedHammer;
    let chips = Array.from(this.selectedChips);
    let upgrades = this.progress.upgrades || {};
    let abilities = { ...(this.progress.abilities || {}) };
    // Diario: carga fija para que la semilla sea comparable entre jugadores
    if (options.daily) {
      hammer = 'pulso';
      chips = [];
      upgrades = {};
      abilities = {};
      this.showToast('RETO DIARIO · 3×3 · PULSO / SIN CHIPS / SIN HABILIDADES / SIN JEFE');
    }
    // Consecuencia del desenlace: se consume en el siguiente ciclo
    const reward = this.progress.endingReward;
    const gameOptions = { ...runOptions };
    if (reward && !reward.consumed) {
      if (reward.type === 'credit') {
        gameOptions.creditMultiplier = 1.1;
        this.showToast('ACEPTASTE EL SISTEMA · +10% CRÉDITOS ESTE CICLO');
      } else if (reward.type === 'chip' && reward.chip) {
        if (!chips.includes(reward.chip)) chips.push(reward.chip);
        this.showToast(`RECHAZASTE EL SISTEMA · ${this.chipLabels[reward.chip] || reward.chip} TEMPORAL`);
      }
      reward.consumed = true;
      this.writeProgress(false);
    }
    const { resumeState, run, ...storedOptions } = runOptions;
    this.lastOptions = { ...storedOptions, creditMultiplier: 1 };
    const loadout = loadoutOverride || options.resumeState?.loadout || { hammer, chips, upgrades, abilities };
    this.game.startCycle(loadout, gameOptions);
    // El HUD debe estar visible antes de medir: el tablero se aparta de su borde real.
    this.hud.classList.remove('hidden');
    this.renderer.resize();
    this.game.setCanvasSize(this.renderer.drawW, this.renderer.drawH, this.renderer.board);
    // Ocultar todas las pantallas de menú; el juego se dibuja en el canvas
    Object.values(this.screens).forEach(s => { if (s) { s.classList.add('hidden'); s.classList.remove('active'); } });
    this.pauseOverlay.classList.add('hidden');
    const cycle = (this.game.run?.cyclesDone || 0) + 1;
    const bossActive = !!this.game.boss && !this.game.boss.defeated;
    this.lastTierAnnounced = this.game.voltageTier;
    this.lastBossAnnounced = bossActive;
    this.announce(`Ciclo ${cycle}. Tablero ${board.toUpperCase()}.` +
      (bossActive ? ` Jefe: ${this.game.boss.name}.` : '') + ' Tablero listo.');
    requestAnimationFrame(() => this.hud?.focus?.());
    return true;
  }

  // ---------- Preparación ----------

  cursorRequirement(cursor) {
    if (cursor.unlock === 'shop') return `${cursor.cost} CR en Mejoras`;
    if (cursor.unlock === 'boss2') return 'derrota al Núcleo Espejo (S2)';
    if (cursor.unlock === 'boss3') return 'derrota al Prisma Óptico (S3)';
    if (cursor.unlock === 'boss4') return 'derrota al Criogenerador (S4)';
    if (cursor.unlock === 'prestige') return 'una Ascensión o Reinicio de Núcleo';
    return 'disponible desde el inicio';
  }

  selectHammer(id, silent = false) {
    const def = CURSORS.find(c => c.id === id);
    if (def && !this.isCursorUnlocked(def)) {
      if (!silent) this.showToast(`${def.name} BLOQUEADO · ${this.cursorRequirement(def)}`);
      id = 'pulso';
    }
    this.selectedHammer = id;
    document.querySelectorAll('#prep-hammers .prep-chip').forEach(el => {
      const selected = el.dataset.hammer === id;
      el.classList.toggle('selected', selected);
      el.setAttribute('aria-checked', selected ? 'true' : 'false');
      const c = CURSORS.find(x => x.id === el.dataset.hammer);
      const locked = c ? !this.isCursorUnlocked(c) : false;
      el.classList.toggle('locked', locked);
      el.setAttribute('aria-disabled', locked ? 'true' : 'false');
      if (c) el.setAttribute('aria-label', `${c.name}. ${c.skill}${locked ? `. ${this.cursorRequirement(c)}` : ''}`);
    });
  }

  toggleChip(id) {
    const el = document.querySelector(`#prep-chips .prep-chip[data-chip="${id}"]`);
    if (el && el.classList.contains('locked')) {
      const requirements = {
        chain_master: `Sector 1 o ${LEGACY_PRICES.chain_master} créditos`,
        mirror_core: `Sector 2 o ${LEGACY_PRICES.mirror_core} créditos`,
        reflejo: `Sector 3 o ${LEGACY_PRICES.reflejo} créditos`,
        criogenia: `Sector 4 o ${LEGACY_PRICES.criogenia} créditos`,
        nucleo: `Sector 5 o ${LEGACY_PRICES.nucleo} créditos`,
        combo_guard: `${CHIPS_EXTRA.find(c => c.id === 'combo_guard').cost} créditos en Mejoras`,
        nova_surge: `${CHIPS_EXTRA.find(c => c.id === 'nova_surge').cost} créditos en Mejoras`,
        shadow_step: `${CHIPS_EXTRA.find(c => c.id === 'shadow_step').cost} créditos en Mejoras`,
        voltage_siphon: `${CHIPS_EXTRA.find(c => c.id === 'voltage_siphon').cost} créditos en Mejoras`,
        chrono_loop: `${CHIPS_EXTRA.find(c => c.id === 'chrono_loop').cost} créditos en Mejoras`
      };
      const requirement = requirements[id] || 'derrota a su jefe o cómpralo en Mejoras';
      this.showToast(`Desbloquea ${this.chipLabels[id] || id}: ${requirement}`);
      return;
    }
    if (this.selectedChips.has(id)) {
      if (this.selectedChips.size > 1) this.selectedChips.delete(id);
    } else {
      const slots = 2 + (this.progress.abilities?.ab_cache || 0);
      if (this.selectedChips.size >= slots) {
        this.showToast(`Máximo ${slots} chips por ciclo · mejora Caché de Chips`);
        return;
      }
      this.selectedChips.add(id);
    }
    document.querySelectorAll('#prep-chips .prep-chip').forEach(el => {
      const selected = this.selectedChips.has(el.dataset.chip);
      el.classList.toggle('selected', selected);
      el.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  }

  showToast(msg, pattern = 'soft') {
    const app = document.getElementById('app');
    this.announce(msg);
    this.vibrate(pattern);
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    t.setAttribute('aria-hidden', 'true');
    app.appendChild(t);
    setTimeout(() => t.remove(), 2000);
  }

  renderPrep() {
    // El tablero ya no se elige manualmente: arranca en 3×3 y el NÚCLEO VERDE lo expande.
    const sector = this.progress.sector || 1;
    const asc = this.progress.ascension || 0;
    document.getElementById('prep-sector').textContent = `SECTOR ${sector}${asc ? ` · ASCENSIÓN ${asc}` : ''}`;
    const rulesEl = document.getElementById('prep-rules');
    if (rulesEl) {
      const rules = ascensionRuleNames(asc);
      rulesEl.textContent = rules.length ? `REGLAS ACTIVAS: ${rules.join(' · ')}` : '';
      rulesEl.classList.toggle('hidden', rules.length === 0);
    }
    const slots = 2 + (this.progress.abilities?.ab_cache || 0);
    const label = document.getElementById('prep-chip-label');
    if (label) label.textContent = `CHIPS (${slots})`;
    this.refreshChipLocks();
    this.selectHammer(this.selectedHammer, true);
    document.querySelectorAll('#prep-chips .prep-chip').forEach(el => {
      el.classList.toggle('selected', this.selectedChips.has(el.dataset.chip));
    });
  }

  refreshChipLocks() {
    const unlocked = this.progress.unlocked || [];
    const baseChips = ['volc_bomb', 'chrono_x3', 'perfect_window'];
    Object.entries(this.chipLabels).forEach(([id, label]) => {
      const el = document.querySelector(`#prep-chips .prep-chip[data-chip="${id}"]`);
      if (!el) return;
      const isUnlocked = baseChips.includes(id) || unlocked.includes(id);
      el.classList.toggle('locked', !isUnlocked);
      el.setAttribute('aria-disabled', isUnlocked ? 'false' : 'true');
      el.textContent = isUnlocked ? label : `🔒 ${label}`;
    });
  }

  // ---------- Mejoras ----------

  renderUpgrades() {
    const credits = this.game.credits;
    const up = this.progress.upgrades || {};
    const unlocked = this.progress.unlocked || [];

    this.renderUpgradeHud();
    this.renderUpgradeBadges();
    this.renderAbilityTree();
    this.renderCalibrations();
    this.renderLoadout();
    this.renderUpgradeChips();
    this.renderCursorCarousel();

    document.getElementById('upgrade-credits').textContent = credits;
    const labelBuy = (btn, name, state) => {
      if (btn) btn.setAttribute('aria-label', `${name}. ${state}`);
    };

    const chainBtn = document.getElementById('upgrade-unlock-chain');
    const hasChain = unlocked.includes('chain_master');
    chainBtn.textContent = hasChain ? 'DESBLOQUEADO' : String(LEGACY_PRICES.chain_master);
    chainBtn.disabled = hasChain || credits < LEGACY_PRICES.chain_master;
    labelBuy(chainBtn, 'Rayo Maestro', hasChain ? 'desbloqueado' : `coste ${LEGACY_PRICES.chain_master} créditos`);

    const mirrorBtn = document.getElementById('upgrade-unlock-mirror');
    const hasMirror = unlocked.includes('mirror_core');
    if (mirrorBtn) {
      mirrorBtn.textContent = hasMirror ? 'DESBLOQUEADO' : String(LEGACY_PRICES.mirror_core);
      mirrorBtn.disabled = hasMirror || credits < LEGACY_PRICES.mirror_core;
      labelBuy(mirrorBtn, 'Chip Espejo', hasMirror ? 'desbloqueado' : `coste ${LEGACY_PRICES.mirror_core} créditos`);
    }

    const reflejoBtn = document.getElementById('upgrade-unlock-reflejo');
    const hasReflejo = unlocked.includes('reflejo');
    if (reflejoBtn) {
      reflejoBtn.textContent = hasReflejo ? 'DESBLOQUEADO' : String(LEGACY_PRICES.reflejo);
      reflejoBtn.disabled = hasReflejo || credits < LEGACY_PRICES.reflejo;
      labelBuy(reflejoBtn, 'Reflejo', hasReflejo ? 'desbloqueado' : `coste ${LEGACY_PRICES.reflejo} créditos`);
    }

    const chipButtons = [
      ['upgrade-unlock-crio', 'criogenia', 'Criogenia', LEGACY_PRICES.criogenia],
      ['upgrade-unlock-nucleo', 'nucleo', 'Núcleo', LEGACY_PRICES.nucleo]
    ];
    chipButtons.forEach(([id, chip, name, cost]) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const owned = unlocked.includes(chip);
      btn.textContent = owned ? 'DESBLOQUEADO' : String(cost);
      btn.disabled = owned || credits < cost;
      labelBuy(btn, name, owned ? 'desbloqueado' : `coste ${cost} créditos`);
    });

    const pulsoLvl = up.pulso || 0;
    const pulsoCost = LEGACY_PRICES.pulso * (pulsoLvl + 1);
    const pulsoBtn = document.getElementById('upgrade-pulso');
    pulsoBtn.textContent = `NV ${pulsoLvl} · ${pulsoCost}`;
    pulsoBtn.disabled = credits < pulsoCost;
    labelBuy(pulsoBtn, 'Mejorar Pulso', `nivel ${pulsoLvl}, coste ${pulsoCost} créditos`);

    const teslaLvl = up.tesla || 0;
    const teslaCost = LEGACY_PRICES.tesla * (teslaLvl + 1);
    const teslaBtn = document.getElementById('upgrade-tesla');
    teslaBtn.textContent = `NV ${teslaLvl} · ${teslaCost}`;
    teslaBtn.disabled = credits < teslaCost;
    labelBuy(teslaBtn, 'Mejorar Tesla', `nivel ${teslaLvl}, coste ${teslaCost} créditos`);
    this.renderCatalogUpgrades(credits);
  }

  // ---------- Catálogo ampliado: 30 habilidades, 20 cursores, 15 chips ----------

  // ===== Rediseño cyber-tech de MEJORAS =====

  upgradeBranch(def) {
    const id = def.id;
    if (['ab_pulso', 'ab_doble', 'ab_sincronia', 'ab_umbral', 'ab_fantasma'].includes(id)) return 'north';
    if (['ab_memoria', 'ab_cadena', 'ab_sobrecarga', 'ab_sifon', 'ab_cache'].includes(id)) return 'east';
    if (['ab_denso', 'ab_eco', 'ab_mira', 'ab_rompe', 'ab_sector', 'ab_maestro'].includes(id)) return 'south';
    return 'west';
  }

  setUpgradeTab(tab) {
    if (!['tree', 'cursors', 'chips'].includes(tab)) return;
    if (tab !== this.upgradeTab) this.cursorIndex = 0;
    this.upgradeTab = tab;
    document.querySelectorAll('#screen-upgrades .up-tab').forEach(btn => {
      const active = btn.dataset.tab === tab;
      btn.classList.toggle('selected', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    ['tree', 'cursors', 'chips'].forEach(name => {
      const view = document.getElementById(`up-view-${name}`);
      if (view) view.hidden = name !== tab;
    });
    this.renderUpgrades();
  }

  toggleUpgradeMute() {
    const btn = document.getElementById('up-mute');
    if (!btn || !this.audio) return;
    this.audio.setEnabled(!this.audio.enabled);
    btn.textContent = this.audio.enabled ? '♪' : '×';
    btn.setAttribute('aria-pressed', this.audio.enabled ? 'true' : 'false');
    btn.setAttribute('aria-label', this.audio.enabled ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido');
  }

  onUpgradeKey(e) {
    if (document.getElementById('screen-upgrades')?.classList.contains('hidden')) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === '1' || e.key === '2' || e.key === '3') {
      this.setUpgradeTab(['tree', 'cursors', 'chips'][Number(e.key) - 1]);
      return;
    }
    if (this.upgradeTab === 'cursors' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      this.moveCursorCarousel(e.key === 'ArrowLeft' ? -1 : 1);
    } else if (this.upgradeTab === 'chips' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      this.moveChipCarousel(e.key === 'ArrowLeft' ? -1 : 1);
    }
  }


  upgradeCreditsText() {
    return Math.round(this.game.credits).toLocaleString('es-ES');
  }

  renderUpgradeBadges() {
    const credits = this.game.credits;
    const abilities = this.progress.abilities || {};
    const canAbility = ABILITIES.some(def => {
      const lv = abilities[def.id] || 0;
      return lv < def.max && credits >= abilityCost(def, lv);
    });
    const canCursor = CURSORS.some(c => c.unlock === 'shop' &&
      !(this.progress.ownedCursors || []).includes(c.id) && credits >= c.cost);
    const canChip = CHIPS_EXTRA.some(chip => !(this.progress.unlocked || []).includes(chip.id) && credits >= chip.cost);
    const up = this.progress.upgrades || {};
    const canCal = ['pulso', 'tesla'].some(key => credits >= LEGACY_PRICES[key] * ((up[key] || 0) + 1));
    [['up-dot-tree', canAbility], ['up-dot-cursors', canCursor], ['up-dot-chips', canChip || canCal]].forEach(([id, show]) => {
      const el = document.getElementById(id);
      if (el) el.hidden = !show;
    });
  }

  renderUpgradeHud() {
    const creditsEl = document.getElementById('upgrade-credits');
    if (creditsEl) creditsEl.textContent = this.upgradeCreditsText();
    const legacyEl = document.getElementById('upgrade-credits-legacy');
    if (legacyEl) legacyEl.textContent = this.game.credits;
    const cursor = CURSORS.find(c => c.id === this.selectedHammer) || CURSORS[0];
    const cursorName = document.getElementById('up-hud-cursor-name');
    if (cursorName) {
      cursorName.textContent = cursor.name;
      cursorName.style.color = cursor.color;
    }
    const slotsRoot = document.getElementById('up-hud-slots');
    if (slotsRoot) {
      slotsRoot.innerHTML = '';
      const slots = 2 + (this.progress.abilities?.ab_cache || 0);
      const chips = Array.from(this.selectedChips);
      for (let i = 0; i < slots; i += 1) {
        const dot = document.createElement('span');
        dot.className = i < chips.length ? 'up-slot filled' : 'up-slot';
        slotsRoot.appendChild(dot);
      }
    }
    const mute = document.getElementById('up-mute');
    if (mute && this.audio) {
      mute.textContent = this.audio.enabled ? '♪' : '×';
      mute.setAttribute('aria-pressed', this.audio.enabled ? 'true' : 'false');
    }
  }

  renderAbilityTree() {
    const stage = document.getElementById('up-tree-stage');
    if (!stage) return;
    const defs = ABILITIES;
    const coords = {
      north: [[360, 180], [286, 120], [434, 120], [222, 54], [498, 54]],
      east: [[470, 260], [560, 190], [560, 330], [650, 190], [650, 330]],
      south: [[330, 350], [410, 350], [270, 420], [470, 420], [330, 490], [410, 490]],
      west: [[270, 260], [180, 190], [180, 330], [90, 260], [90, 390]]
    };
    const parents = {
      ab_pulso: null, ab_doble: 'ab_pulso', ab_umbral: 'ab_pulso', ab_sincronia: 'ab_doble', ab_fantasma: 'ab_umbral',
      ab_memoria: null, ab_cadena: 'ab_memoria', ab_sobrecarga: 'ab_memoria', ab_sifon: 'ab_cadena', ab_cache: 'ab_sobrecarga',
      ab_denso: null, ab_eco: null, ab_mira: 'ab_denso', ab_rompe: 'ab_eco', ab_sector: 'ab_mira', ab_maestro: 'ab_rompe',
      ab_aegis: null, ab_cronometro: 'ab_aegis', ab_escudo_nv: 'ab_aegis', ab_resonancia: 'ab_escudo_nv'
    };
    const byBranch = {};
    defs.forEach(def => {
      const branch = this.upgradeBranch(def);
      (byBranch[branch] || (byBranch[branch] = [])).push(def);
    });
    const pos = {};
    Object.entries(byBranch).forEach(([branch, list]) => {
      list.forEach((def, i) => {
        pos[def.id] = {
          x: coords[branch][Math.min(i, coords[branch].length - 1)][0],
          y: coords[branch][Math.min(i, coords[branch].length - 1)][1],
          branch
        };
      });
    });

    const svg = document.getElementById('up-tree-conduits');
    if (svg) {
      svg.innerHTML = '';
      Object.entries(byBranch).forEach(([branch, list]) => {
        const color = branch === 'north' ? '#00f3ff' : branch === 'east' ? '#ff00ff'
          : branch === 'south' ? '#ffcc00' : '#10b981';
        list.forEach((def, i) => {
          const parentId = parents[def.id];
          const from = parentId && pos[parentId] ? pos[parentId] : { x: 360, y: 260 };
          const to = pos[def.id];
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', from.x);
          line.setAttribute('y1', from.y);
          line.setAttribute('x2', to.x);
          line.setAttribute('y2', to.y);
          line.setAttribute('stroke', color);
          line.setAttribute('stroke-width', '2');
          line.setAttribute('stroke-opacity', '0.45');
          svg.appendChild(line);
        });
      });
    }

    const nodesRoot = document.getElementById('up-tree-nodes');
    if (nodesRoot) {
      nodesRoot.innerHTML = '';
      defs.forEach(def => {
        const p = pos[def.id];
        const lv = this.progress.abilities?.[def.id] || 0;
        const maxed = lv >= def.max;
        const selected = this.selectedAbilityId === def.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `up-node branch-${p.branch}${maxed ? ' maxed' : ''}${selected ? ' selected' : ''}`;
        btn.style.left = `${p.x}px`;
        btn.style.top = `${p.y}px`;
        btn.dataset.ability = def.id;
        btn.setAttribute('aria-label', `${def.name}. Nivel ${lv} de ${def.max}. ${def.desc}`);
        btn.innerHTML = `<span class="up-node-icon">${maxed ? '✦' : this.upgradeIcon(p.branch)}</span><span class="up-node-lv">${lv}/${def.max}</span>`;
        btn.addEventListener('click', () => {
          this.selectedAbilityId = def.id;
          this.renderAbilityTree();
          this.renderAbilityInspector();
        });
        nodesRoot.appendChild(btn);
      });
    }

    const total = defs.reduce((sum, def) => sum + (this.progress.abilities?.[def.id] || 0), 0);
    const totalMax = defs.reduce((sum, def) => sum + def.max, 0);
    const progress = document.getElementById('up-tree-progress');
    if (progress) progress.textContent = `NIVELES: ${total} / ${totalMax}`;
    this.renderAbilityInspector();
  }

  upgradeIcon(branch) {
    return branch === 'north' ? '◎' : branch === 'east' ? '⚡' : branch === 'south' ? '◈' : '✴';
  }

  renderAbilityInspector() {
    const root = document.getElementById('up-inspector');
    if (!root) return;
    const def = ABILITIES.find(a => a.id === this.selectedAbilityId) || ABILITIES[0];
    const lv = this.progress.abilities?.[def.id] || 0;
    const cost = abilityCost(def, lv);
    const maxed = lv >= def.max;
    const branch = this.upgradeBranch(def);
    const branchLabel = { north: 'PRECISIÓN Y FLUJO', east: 'VOLTAJE Y SOBRECARGA', south: 'PODER Y ECONOMÍA', west: 'CONTROL Y NOVA' }[branch];
    const canBuy = !maxed && this.game.credits >= cost;
    let bars = '';
    for (let i = 0; i < def.max; i += 1) {
      bars += `<span class="up-seg${i < lv ? ' filled' : ''} branch-${branch}"></span>`;
    }
    root.innerHTML = `
      <div class="up-inspector-top">
        <span class="up-badge branch-${branch}">RAMA: ${branchLabel}</span>
        <span class="up-node-id">NODO #${String(ABILITIES.indexOf(def) + 1).padStart(2, '0')}</span>
      </div>
      <div class="up-inspector-title">
        <span class="up-inspector-icon branch-${branch}">${this.upgradeIcon(branch)}</span>
        <div><h3>${def.name}</h3><p class="${maxed ? 'maxed' : ''}">NIVEL ${lv} / ${def.max}${maxed ? ' · MÁXIMO' : ''}</p></div>
      </div>
      <div class="up-segments">${bars}</div>
      <p class="up-desc">${def.desc}</p>
      <div class="up-guide">
        <div class="up-guide-row"><span>CÓMO SE USA</span><p>${def.how}</p></div>
        <div class="up-guide-row"><span>CONSEJO</span><p>${def.tip}</p></div>
        <div class="up-guide-row synergy"><span>SINERGIA</span><p>${def.synergy}</p></div>
      </div>
      <div class="up-stat-box">
        <div><span>EFECTO POR NIVEL</span><strong>${def.desc.replace(' / NV', '')}</strong></div>
        ${maxed ? '' : `<div><span>PRÓXIMO NIVEL</span><strong class="up-next">NV ${lv + 1} · ◈ ${cost.toLocaleString('es-ES')}</strong></div>`}
      </div>
      <button type="button" class="btn btn-primary up-buy" data-ability="${def.id}" ${canBuy ? '' : 'disabled'}>
        <span>${maxed ? 'NIVEL MÁXIMO' : `MEJORAR A NV ${lv + 1}`}</span>
        ${maxed ? '' : `<span class="up-price">◈ ${cost.toLocaleString('es-ES')}</span>`}
      </button>
    `;
    const buy = root.querySelector('.up-buy');
    if (buy && !maxed) buy.addEventListener('click', () => this.buyAbility(def.id));
  }

  filteredChips() {
    const unlocked = this.progress.unlocked || [];
    const base = [
      { id: 'chain_master', label: 'RAYO MAESTRO', desc: 'Desbloquea el chip Rayo Maestro', cost: LEGACY_PRICES.chain_master, category: 'BASE', synergy: 'tesla' },
      { id: 'mirror_core', label: 'ESPEJO', desc: 'Anula la inversión de núcleos', cost: LEGACY_PRICES.mirror_core, category: 'BASE', synergy: 'prisma' },
      { id: 'reflejo', label: 'REFLEJO', desc: 'Réplica horizontal', cost: LEGACY_PRICES.reflejo, category: 'BASE', synergy: 'prisma' },
      { id: 'criogenia', label: 'CRIOGENIA', desc: 'Hielo ≤ 1 s', cost: LEGACY_PRICES.criogenia, category: 'BASE', synergy: 'criogenico' },
      { id: 'nucleo', label: 'NÚCLEO', desc: '+20% puntos al golpear jefes', cost: LEGACY_PRICES.nucleo, category: 'BASE', synergy: 'nucleo' }
    ];
    const advanced = CHIPS_EXTRA.map(chip => ({
      ...chip, label: chip.label, category: 'NEW', synergy: {
        combo_guard: 'fantasma', nova_surge: 'nova', shadow_step: 'pulso',
        voltage_siphon: 'tesla', chrono_loop: 'cronos'
      }[chip.id]
    }));
    const all = [...base, ...advanced].map(chip => ({
      ...chip, owned: unlocked.includes(chip.id),
      active: this.selectedChips.has(chip.id)
    }));
    if (this.chipFilter === 'BASE') return all.filter(chip => chip.category === 'BASE');
    if (this.chipFilter === 'NEW') return all.filter(chip => chip.category === 'NEW');
    if (this.chipFilter === 'EQUIPPED') return all.filter(chip => chip.active);
    return all;
  }

  renderUpgradeChips() {
    document.querySelectorAll('#screen-upgrades .up-filter').forEach(btn => {
      btn.classList.toggle('selected', btn.dataset.filter === this.chipFilter);
    });
    const list = this.filteredChips();
    const track = document.getElementById('up-chip-track');
    const dots = document.getElementById('up-chip-dots');
    if (!track || !dots) return;
    track.innerHTML = '';
    dots.innerHTML = '';
    if (!list.length) {
      track.innerHTML = '<p class="up-empty">NINGÚN CHIP EN ESTA CATEGORÍA · desbloquea y equipa chips para verlos aquí.</p>';
      return;
    }
    if (this.chipIndex >= list.length) this.chipIndex = 0;
    list.forEach((chip, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `up-dot-btn${idx === this.chipIndex ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Ver chip ${chip.label}`);
      dot.addEventListener('click', () => { this.chipIndex = idx; this.renderUpgradeChips(); });
      dots.appendChild(dot);

      let offset = idx - this.chipIndex;
      if (list.length > 2) {
        if (offset > list.length / 2) offset -= list.length;
        if (offset < -list.length / 2) offset += list.length;
      }
      if (Math.abs(offset) > 1) return;
      const center = offset === 0;
      const synergy = chip.synergy === this.selectedHammer;
      const canBuy = !chip.owned && this.game.credits >= chip.cost;
      const card = document.createElement('div');
      card.className = `up-chip-card${center ? ' center' : ''}${synergy ? ' synergy' : ''}`;
      card.style.transform = `translateX(${offset * 48}%) scale(${center ? 1 : 0.86})`;
      card.style.opacity = center ? '1' : '0.5';
      card.style.zIndex = center ? '3' : '2';
      if (!center) card.addEventListener('click', () => { this.chipIndex = idx; this.renderUpgradeChips(); });
      let action = '';
      if (!chip.owned) {
        action = `<button type="button" class="btn btn-secondary up-chip-action" data-chip="${chip.id}" ${canBuy ? '' : 'disabled'}><span>DESBLOQUEAR</span><span>◈ ${chip.cost.toLocaleString('es-ES')}</span></button>`;
      } else if (chip.active) {
        action = `<button type="button" class="btn btn-secondary up-chip-action" data-chip="${chip.id}"><span>✓ EQUIPADO · QUITAR</span></button>`;
      } else {
        action = `<button type="button" class="btn btn-secondary up-chip-action" data-chip="${chip.id}"><span>EQUIPAR CHIP</span></button>`;
      }
      card.innerHTML = `
        <div class="up-chip-top">
          <span class="up-mini-badge">${chip.category === 'BASE' ? 'CHIP BASE' : 'CHIP AVANZADO'}</span>
          ${synergy ? '<span class="up-synergy">✦ SINERGIA ACTIVA</span>' : ''}
        </div>
        <div class="up-chip-graphic">${chipIcon(chip.id)}</div>
        <h3>${chip.label}</h3>
        <p class="up-chip-effect">${chip.desc}</p>
        ${action}
      `;
      const btn = card.querySelector('.up-chip-action');
      if (btn) btn.addEventListener('click', () => this.handleUpgradeChip(chip));
      track.appendChild(card);
    });
  }

  handleUpgradeChip(chip) {
    if (!chip.owned) {
      const cost = chip.category === 'BASE' ? LEGACY_PRICES[chip.id] : chip.cost;
      if (chip.category === 'BASE') this.buyChip(chip.id, cost);
      else this.buyChipExtra(chip.id);
      return;
    }
    if (chip.active) {
      if (this.selectedChips.size > 1) this.selectedChips.delete(chip.id);
      else { this.showToast('Debe quedar al menos 1 chip equipado'); return; }
      this.showToast(`${chip.label} DESEQUIPADO`);
    } else {
      const slots = 2 + (this.progress.abilities?.ab_cache || 0);
      if (this.selectedChips.size >= slots) {
        this.showToast(`Sin ranuras libres (${slots}/${slots}). Mejora Caché de Chips.`);
        return;
      }
      this.selectedChips.add(chip.id);
      this.showToast(`${chip.label} EQUIPADO`);
    }
    if (this.game.loadout?.chips) this.game.loadout.chips = Array.from(this.selectedChips);
    this.syncPrepChips();
    this.writeProgress(false);
    this.renderUpgrades();
  }

  /** Mantiene PREPARACIÓN y MEJORAS apuntando a la misma selección de chips. */
  syncPrepChips() {
    document.querySelectorAll('#prep-chips .prep-chip').forEach(el => {
      const selected = this.selectedChips.has(el.dataset.chip);
      el.classList.toggle('selected', selected);
      el.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  }

  renderCalibrations() {
    const root = document.getElementById('up-calibrations');
    if (!root) return;
    const up = this.progress.upgrades || {};
    root.innerHTML = '';
    [['pulso', 'Mejorar Pulso', '+5% ventana / NV'], ['tesla', 'Mejorar Tesla', '+5% voltaje / NV']].forEach(([key, name, effect]) => {
      const lv = up[key] || 0;
      const cost = LEGACY_PRICES[key] * (lv + 1);
      const canBuy = this.game.credits >= cost;
      const bars = Array.from({ length: 10 }, (_, i) => `<span class="up-seg${i < lv ? ' filled' : ''} ${key}"></span>`).join('');
      const item = document.createElement('div');
      item.className = 'up-cal-item';
      item.innerHTML = `
        <div class="up-cal-head"><strong>${name}</strong><span>NV ${lv}/10</span></div>
        <p>${effect} · total +${lv * 5}%</p>
        <div class="up-segments">${bars}</div>
        <button type="button" class="btn btn-secondary up-cal-btn" data-upgrade="${key}" ${canBuy ? '' : 'disabled'}>
          <span>MEJORAR NV ${lv + 1}</span><span>◈ ${cost.toLocaleString('es-ES')}</span>
        </button>
      `;
      item.querySelector('.up-cal-btn').addEventListener('click', () => this.buyUpgrade(key, LEGACY_PRICES[key]));
      root.appendChild(item);
    });
  }

  renderLoadout() {
    const root = document.getElementById('up-loadout');
    if (!root) return;
    const slots = 2 + (this.progress.abilities?.ab_cache || 0);
    const chips = Array.from(this.selectedChips);
    const count = document.getElementById('up-loadout-count');
    if (count) count.textContent = `${chips.length} / ${slots}`;
    root.innerHTML = '';
    for (let i = 0; i < slots; i += 1) {
      const id = chips[i];
      const slot = document.createElement('div');
      if (id) {
        const chip = this.filteredChipsForLabel(id);
        slot.className = 'up-slot-row filled';
        slot.innerHTML = `<span class="up-slot-led"></span><div><strong>${chip?.label || id}</strong><small>${chip?.desc || ''}</small></div><button type="button" class="up-slot-remove" data-chip="${id}" aria-label="Quitar ${id}">✕</button>`;
        slot.querySelector('.up-slot-remove').addEventListener('click', () => this.handleUpgradeChip({ id, owned: true, active: true, label: chip?.label || id }));
      } else {
        slot.className = 'up-slot-row empty';
        slot.textContent = `[ RANURA ${i + 1} VACÍA ]`;
      }
      root.appendChild(slot);
    }
  }

  filteredChipsForLabel(id) {
    const all = [
      { id: 'chain_master', label: 'RAYO MAESTRO', desc: 'Desbloquea el chip Rayo Maestro' },
      { id: 'mirror_core', label: 'ESPEJO', desc: 'Anula la inversión de núcleos' },
      { id: 'reflejo', label: 'REFLEJO', desc: 'Réplica horizontal' },
      { id: 'criogenia', label: 'CRIOGENIA', desc: 'Hielo ≤ 1 s' },
      { id: 'nucleo', label: 'NÚCLEO', desc: '+20% puntos al golpear jefes' },
      ...CHIPS_EXTRA.map(chip => ({ id: chip.id, label: chip.label, desc: chip.desc }))
    ];
    return all.find(chip => chip.id === id);
  }

  moveCursorCarousel(dir) {
    if (!CURSORS.length) return;
    this.cursorIndex = (this.cursorIndex + dir + CURSORS.length) % CURSORS.length;
    this.renderCursorCarousel();
  }

  moveChipCarousel(dir) {
    const list = this.filteredChips();
    if (!list.length) return;
    this.chipIndex = (this.chipIndex + dir + list.length) % list.length;
    this.renderUpgradeChips();
  }

  renderCursorCarousel() {
    const track = document.getElementById('up-cursor-track');
    const dots = document.getElementById('up-cursor-dots');
    if (!track || !dots) return;
    track.innerHTML = '';
    dots.innerHTML = '';
    CURSORS.forEach((cursor, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `up-dot-btn${idx === this.cursorIndex ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Ver cursor ${cursor.name}`);
      dot.addEventListener('click', () => { this.cursorIndex = idx; this.renderCursorCarousel(); });
      dots.appendChild(dot);

      let offset = idx - this.cursorIndex;
      if (offset > CURSORS.length / 2) offset -= CURSORS.length;
      if (offset < -CURSORS.length / 2) offset += CURSORS.length;
      if (Math.abs(offset) > 2) return;
      const center = offset === 0;
      const owned = this.isCursorUnlocked(cursor);
      const equipped = this.selectedHammer === cursor.id;
      const canBuy = !owned && cursor.unlock === 'shop' && this.game.credits >= cursor.cost;
      const card = document.createElement('div');
      card.className = `up-cursor-card${center ? ' center' : ''}`;
      card.style.transform = `translateX(${offset * 55}%) scale(${center ? 1 : Math.abs(offset) === 1 ? 0.84 : 0.7})`;
      card.style.opacity = center ? '1' : Math.abs(offset) === 1 ? '0.62' : '0.28';
      card.style.zIndex = String(20 - Math.abs(offset));
      card.style.setProperty('--cursor-color', cursor.color);
      if (!center) card.addEventListener('click', () => { this.cursorIndex = idx; this.renderCursorCarousel(); });
      const action = equipped
        ? '<button type="button" class="btn btn-secondary up-cursor-action" disabled><span>✓ EQUIPADO</span></button>'
        : owned
          ? `<button type="button" class="btn btn-secondary up-cursor-action" data-cursor="${cursor.id}"><span>EQUIPAR CURSOR</span></button>`
          : cursor.unlock === 'shop'
            ? `<button type="button" class="btn btn-secondary up-cursor-action" data-cursor="${cursor.id}" ${canBuy ? '' : 'disabled'}><span>DESBLOQUEAR</span><span>◈ ${cursor.cost.toLocaleString('es-ES')}</span></button>`
            : `<button type="button" class="btn btn-secondary up-cursor-action" disabled><span>🔒 ${this.cursorRequirement(cursor).toUpperCase()}</span></button>`;
      card.innerHTML = `
        <span class="up-mini-badge">${cursor.unlock === 'free' ? 'INICIAL · GRATIS' : cursor.unlock === 'shop' ? `TIENDA · ${cursor.cost.toLocaleString('es-ES')}` : cursor.unlock === 'prestige' ? 'PRESTIGIO' : `RECOMPENSA JEFE ${cursor.unlock.slice(-1)}`}</span>
        <div class="up-cursor-preview"><canvas width="260" height="110" aria-hidden="true"></canvas><span>VISTA INTERACTIVA</span></div>
        <h3>${cursor.name}</h3>
        <div class="up-cursor-ability"><small>HABILIDAD ÚNICA</small><strong>${cursor.skill}</strong></div>
        ${action}
      `;
      const btn = card.querySelector('.up-cursor-action');
      if (btn && !btn.disabled) btn.addEventListener('click', () => this.buyCursorSkill(cursor.id));
      if (center) this.drawCursorPreview(card.querySelector('canvas'), cursor);
      track.appendChild(card);
    });
  }

  drawCursorPreview(canvas, cursor) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    let tick = 0;
    const color = cursor.color;
    const skin = this.constructor.cursorSkin(cursor.id);
    const draw = () => {
      const screen = document.getElementById('screen-upgrades');
      if (!screen || screen.classList.contains('hidden') || this.upgradeTab !== 'cursors' || !canvas.isConnected) return;
      tick += 0.05;
      // Fondo opaco de cabina
      ctx.fillStyle = '#07080f';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Brillo ambiental suave que pulsa
      const pulse = 0.5 + Math.sin(tick * 0.8) * 0.3;
      ctx.fillStyle = `rgba(${parseInt(color.slice(1,3),16)},${parseInt(color.slice(3,5),16)},${parseInt(color.slice(5,7),16)},${0.12 * pulse})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(cx, cy);
      // Efecto de piel/skin del cursor
      skin(ctx, tick, color);
      ctx.restore();
      ctx.shadowBlur = 0;
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  static cursorSkin(id) {
    const skins = {
      pulso: (c, t, col) => {
        // Anillo pulsante con estela circular corta
        const r = 20 + Math.sin(t * 3) * 6;
        c.strokeStyle = col;
        c.lineWidth = 3;
        c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill();
        c.lineWidth = 1; c.strokeStyle = col;
        c.beginPath(); c.arc(0, 0, r + 10, 0, Math.PI * 2); c.stroke();
      },
      tesla: (c, t, col) => {
        // Arco violeta con chispas zigzag
        c.lineWidth = 3;
        c.strokeStyle = col;
        c.beginPath();
        for (let i = 0; i <= 8; i++) {
          const a = (Math.PI / 4) * i;
          const x = Math.cos(a) * (24 + Math.sin(t * 5 + i) * 4);
          const y = Math.sin(a) * (24 + Math.cos(t * 5 + i) * 4);
          if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.stroke();
        // Chispas
        c.fillStyle = col;
        for (let i = 0; i < 5; i++) {
          const sx = Math.cos(t * 7 + i) * 30;
          const sy = Math.sin(t * 7 + i) * 20;
          c.fillRect(sx, sy, 3, 3);
        }
      },
      aegis: (c, t, col) => {
        // Escudo dorado con anillo al impactar
        c.lineWidth = 4;
        c.strokeStyle = col;
        c.beginPath();
        c.moveTo(0, -20); c.lineTo(14, -6); c.lineTo(10, 16); c.lineTo(-10, 16); c.lineTo(-14, -6); c.closePath();
        c.stroke();
        c.lineWidth = 2;
        c.beginPath(); c.arc(0, 0, 14 + Math.sin(t * 4) * 3, 0, Math.PI * 2); c.stroke();
      },
      cronos: (c, t, col) => {
        // Reloj morado con manecillas
        c.lineWidth = 3;
        c.strokeStyle = col;
        c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); c.stroke();
        const a1 = t * 2;
        const a2 = t * 0.7 + Math.PI / 2;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a1) * 18, Math.sin(a1) * 18); c.stroke();
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a2) * 12, Math.sin(a2) * 12); c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, 4, 0, Math.PI * 2); c.fill();
      },
      nova: (c, t, col) => {
        // Estrella dorada con cola de chispas cálidas
        c.lineWidth = 2;
        c.strokeStyle = col;
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = (Math.PI / 5) * i - Math.PI / 2;
          const r = i % 2 === 0 ? 22 : 10;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.closePath();
        c.stroke();
        c.fillStyle = col;
        // Cola de chispas
        for (let i = 0; i < 6; i++) {
          const sx = Math.cos(t * 6 + i) * (14 + i * 4);
          const sy = Math.sin(t * 6 + i) * (10 + i * 3);
          c.fillRect(sx, sy, 4, 4);
        }
      },
      prisma: (c, t, col) => {
        // Rombo magenta con reflejo especular
        c.lineWidth = 3;
        c.strokeStyle = col;
        c.beginPath();
        c.moveTo(0, -24); c.lineTo(20, 0); c.lineTo(0, 24); c.lineTo(-20, 0); c.closePath();
        c.stroke();
        // Reflejo interno que se mueve
        const rx = Math.sin(t * 3) * 12;
        c.fillStyle = `rgba(${parseInt(col.slice(1,3),16)},${parseInt(col.slice(3,5),16)},${parseInt(col.slice(5,7),16)},0.4)`;
        c.beginPath();
        c.moveTo(rx - 6, -18); c.lineTo(rx + 6, -6); c.lineTo(rx + 2, 6); c.lineTo(rx - 10, -6); c.closePath();
        c.fill();
      },
      criogenico: (c, t, col) => {
        // Copo azul con escarcha al toque
        c.lineWidth = 3;
        c.strokeStyle = col;
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          c.moveTo(0, 0);
          c.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
        }
        c.stroke();
        c.beginPath(); c.arc(0, 0, 16, 0, Math.PI * 2); c.stroke();
        c.fillStyle = col;
        c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill();
        // Escarcha
        c.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI / 4) * i + t;
          c.beginPath();
          c.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
          c.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
          c.stroke();
        }
      },
      nucleo: (c, t, col) => {
        // Core blanco/dorado con halo pulsante
        const glow = 10 + Math.sin(t * 4) * 6;
        c.fillStyle = `rgba(255,255,255,0.9)`;
        c.beginPath(); c.arc(0, 0, 6 + Math.sin(t * 5) * 2, 0, Math.PI * 2); c.fill();
        c.lineWidth = 2; c.strokeStyle = col;
        c.beginPath(); c.arc(0, 0, glow, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(0, 0, glow + 8, 0, Math.PI * 2); c.stroke();
      },
      fantasma: (c, t, col) => {
        // Silueta fantasmal con estela difuminada
        const alpha = 0.4 + Math.sin(t * 3) * 0.3;
        c.fillStyle = `rgba(${parseInt(col.slice(1,3),16)},${parseInt(col.slice(3,5),16)},${parseInt(col.slice(5,7),16)},${alpha})`;
        c.beginPath();
        c.moveTo(0, -18); c.lineTo(12, 6); c.lineTo(6, 18); c.lineTo(-6, 18); c.lineTo(-12, 6); c.closePath();
        c.fill();
        c.strokeStyle = col; c.lineWidth = 2;
        c.beginPath(); c.arc(0, -6, 8, 0, Math.PI * 2); c.stroke();
      },
      overclock: (c, t, col) => {
        // Estela arcoíris con rotación rápida
        c.lineWidth = 4;
        for (let i = 0; i < 6; i++) {
          const a = t * 2 + (Math.PI / 3) * i;
          const hue = (t * 60 + i * 60) % 360;
          c.strokeStyle = `hsl(${hue},100%,60%)`;
          c.beginPath();
          c.arc(0, 0, 18 + i * 3, a, a + Math.PI / 3);
          c.stroke();
        }
        c.fillStyle = '#fff';
        c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill();
      },
      // Cursores adicionales
      cursor_overdrive: (c, t, col) => {
        c.lineWidth = 4; c.strokeStyle = col;
        c.beginPath(); c.arc(0, 0, 20 + Math.sin(t * 5) * 4, 0, Math.PI * 2); c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fill();
        c.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const a = t * 3 + (Math.PI / 2) * i;
          c.beginPath(); c.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); c.lineTo(Math.cos(a) * 22, Math.sin(a) * 22); c.stroke();
        }
      },
      cursor_echo: (c, t, col) => {
        c.lineWidth = 3; c.strokeStyle = col;
        c.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = (Math.PI * 2 / 3) * i;
          c.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
          c.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
        }
        c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fill();
      },
      cursor_foco: (c, t, col) => {
        c.lineWidth = 3; c.strokeStyle = col;
        c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, 4, 0, Math.PI * 2); c.fill();
        const a = t * 4;
        c.lineWidth = 2;
        c.beginPath(); c.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); c.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); c.stroke();
      },
      cursor_estasis: (c, t, col) => {
        c.lineWidth = 3; c.strokeStyle = col;
        c.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = (Math.PI / 6) * i + t;
          c.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
          c.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
        }
        c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill();
      },
      cursor_aura: (c, t, col) => {
        const glow = 14 + Math.sin(t * 3) * 5;
        c.fillStyle = col;
        c.beginPath(); c.arc(0, 0, 7 + Math.sin(t * 4) * 2, 0, Math.PI * 2); c.fill();
        c.lineWidth = 2; c.strokeStyle = col;
        c.beginPath(); c.arc(0, 0, glow, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(0, 0, glow + 10, 0, Math.PI * 2); c.stroke();
      },
      cursor_rifle: (c, t, col) => {
        c.lineWidth = 4; c.strokeStyle = col;
        c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.stroke();
        c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 12); c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fill();
        c.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
          const a = (Math.PI / 2) * i;
          c.beginPath(); c.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); c.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); c.stroke();
        }
      },
      cursor_orbit: (c, t, col) => {
        c.lineWidth = 3; c.strokeStyle = col;
        c.beginPath(); c.arc(0, 0, 16, 0, Math.PI * 2); c.stroke();
        const a = t * 2;
        c.beginPath(); c.arc(Math.cos(a) * 14, Math.sin(a) * 14, 5, 0, Math.PI * 2); c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(Math.cos(a) * 14, Math.sin(a) * 14, 2, 0, Math.PI * 2); c.fill();
      },
      cursor_furia: (c, t, col) => {
        c.lineWidth = 4; c.strokeStyle = col;
        c.beginPath();
        c.moveTo(0, -18); c.lineTo(10, 6); c.lineTo(6, 14); c.lineTo(-6, 14); c.lineTo(-10, 6); c.closePath();
        c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fill();
        c.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          const a = t * 5 + (Math.PI * 2 / 5) * i;
          c.beginPath(); c.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); c.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); c.stroke();
        }
      },
      cursor_void: (c, t, col) => {
        c.fillStyle = '#04040a';
        c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); c.fill();
        c.lineWidth = 4; c.strokeStyle = col;
        c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(0, 0, 3, 0, Math.PI * 2); c.fill();
      },
      cursor_prisma: (c, t, col) => {
        c.lineWidth = 3; c.strokeStyle = col;
        c.beginPath();
        c.moveTo(0, -20); c.lineTo(16, 0); c.lineTo(0, 20); c.lineTo(-16, 0); c.closePath();
        c.stroke();
        const rx = Math.sin(t * 3) * 10;
        c.fillStyle = `rgba(${parseInt(col.slice(1,3),16)},${parseInt(col.slice(3,5),16)},${parseInt(col.slice(5,7),16)},0.3)`;
        c.beginPath();
        c.moveTo(rx - 5, -14); c.lineTo(rx + 5, -4); c.lineTo(rx, 4); c.lineTo(rx - 10, -4); c.closePath();
        c.fill();
      }
    };
    const fn = skins[id];
    if (fn) return fn;
    return (c, t, col) => {
      // Fallback genérico animado
      c.lineWidth = 3; c.strokeStyle = col;
      c.beginPath(); c.arc(0, 0, 16 + Math.sin(t * 3) * 3, 0, Math.PI * 2); c.stroke();
      c.fillStyle = col; c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fill();
    };
  }

  addUpgradeRow(root, text, btnText, attrs, disabled) {
    if (!root) return;
    const row = document.createElement('div');
    row.className = 'upgrade-row';
    const span = document.createElement('span');
    span.textContent = text;
    span.title = text;
    const btn = document.createElement('button');
    btn.className = 'btn btn-secondary';
    btn.textContent = btnText;
    btn.setAttribute('aria-label', `${text}. ${btnText}`);
    btn.disabled = !!disabled;
    Object.entries(attrs).forEach(([k, v]) => btn.setAttribute(k, v));
    row.append(span, btn);
    root.appendChild(row);
  }

  renderCatalogUpgrades(credits) {
    const abilities = this.progress.abilities || {};
    const abRoot = document.getElementById('upgrade-abilities');
    if (abRoot) {
      abRoot.innerHTML = '';
      ABILITIES.forEach(def => {
        const lvl = abilities[def.id] || 0;
        const cost = abilityCost(def, lvl);
        this.addUpgradeRow(abRoot, `${def.name} · ${def.desc}`,
          lvl >= def.max ? 'MAX' : `NV ${lvl} · ${cost}`,
          { 'data-ability': def.id }, lvl >= def.max || credits < cost);
      });
    }

    const curRoot = document.getElementById('upgrade-cursors');
    if (curRoot) {
      curRoot.innerHTML = '';
      CURSORS.forEach(c => {
        const owned = this.isCursorUnlocked(c);
        const active = this.selectedHammer === c.id;
        const cost = c.unlock === 'shop' ? c.cost : 0;
        const label = owned ? (active ? 'ACTIVO' : 'EQUIPAR')
          : c.unlock === 'shop' ? String(cost)
            : c.unlock === 'free' ? 'INICIAL' : this.cursorRequirement(c).slice(0, 22).toUpperCase();
        this.addUpgradeRow(curRoot, `${c.name} · ${c.skill}`, label,
          { 'data-cursor': c.id }, active || (!owned && (c.unlock !== 'shop' || credits < cost)));
      });
    }

    const chipRoot = document.getElementById('upgrade-chips-extra');
    if (chipRoot) {
      chipRoot.innerHTML = '';
      const unlocked = this.progress.unlocked || [];
      CHIPS_EXTRA.forEach(chip => {
        const owned = unlocked.includes(chip.id);
        this.addUpgradeRow(chipRoot, `${chip.label} · ${chip.desc}`,
          owned ? 'DESBLOQUEADO' : String(chip.cost),
          { 'data-chip': chip.id }, owned || credits < chip.cost);
      });
    }
  }

  buyAbility(id) {
    const def = ABILITIES.find(a => a.id === id);
    if (!def) return;
    const abilities = this.progress.abilities || (this.progress.abilities = {});
    const lvl = abilities[id] || 0;
    if (lvl >= def.max) { this.showToast('Habilidad al nivel máximo', 'impact'); return; }
    const cost = abilityCost(def, lvl);
    if (this.game.credits < cost) { this.showToast('Créditos insuficientes', 'impact'); return; }
    this.game.credits -= cost;
    abilities[id] = lvl + 1;
    this.writeProgress(false);
    this.renderUpgrades();
    this.showToast(`${def.name.toUpperCase()} · NV ${lvl + 1}`, 'success');
  }

  buyCursorSkill(id) {
    const cursor = CURSORS.find(c => c.id === id);
    if (!cursor) return;
    const owned = this.progress.ownedCursors || (this.progress.ownedCursors = ['pulso']);
    if (owned.includes(id)) {
      this.selectHammer(id);
      this.renderUpgrades();
      return;
    }
    if (cursor.unlock !== 'shop') {
      this.showToast(`${cursor.name} BLOQUEADO · ${this.cursorRequirement(cursor)}`, 'impact');
      return;
    }
    if (this.game.credits < cursor.cost) { this.showToast('Créditos insuficientes', 'impact'); return; }
    this.game.credits -= cursor.cost;
    owned.push(id);
    this.selectHammer(id);
    this.writeProgress(false);
    this.renderUpgrades();
    this.showToast(`${cursor.name} ADQUIRIDO · ${cursor.skill}`, 'success');
  }

  buyChipExtra(id) {
    const chip = CHIPS_EXTRA.find(c => c.id === id);
    if (chip) this.buyChip(id, chip.cost);
  }

  buyUpgrade(key, baseCost) {
    const up = this.progress.upgrades || (this.progress.upgrades = {});
    const lvl = up[key] || 0;
    const cost = baseCost * (lvl + 1);
    if (this.game.credits < cost) { this.showToast('Créditos insuficientes', 'impact'); return; }
    this.game.credits -= cost;
    up[key] = lvl + 1;
    this.writeProgress(false);
    this.renderUpgrades();
    this.showToast(`${key.toUpperCase()} MEJORADO · NV ${lvl + 1}`, 'success');
  }

  buyChip(id, cost) {
    if ((this.progress.unlocked || []).includes(id)) {
      this.showToast('Ya está desbloqueado', 'impact');
      return;
    }
    if (this.game.credits < cost) { this.showToast('Créditos insuficientes', 'impact'); return; }
    this.game.credits -= cost;
    this.unlockChip(id, `${this.chipLabels[id] || id} DESBLOQUEADO`);
    this.renderUpgrades();
  }

  unlockChip(id, message) {
    this.progress.unlocked = this.progress.unlocked || [];
    if (!this.progress.unlocked.includes(id)) this.progress.unlocked.push(id);
    this.writeProgress(false);
    this.refreshChipLocks();
    if (message) this.showToast(message, 'success');
  }

  // ---------- Resultados ----------

  renderResults() {
    if (this.game.fakeEndings > 0) {
      this.progress.fakeEndings = (this.progress.fakeEndings || 0) + this.game.fakeEndings;
    }
    if (this.game.run && this.game.run.bossesKilled > (this.progress.bossKills || 0)) {
      this.progress.bossKills = this.game.run.bossesKilled;
    }
    const dailyRun = this.recordDailyRun();
    if (dailyRun) this.publishDailyRun(dailyRun);
    if (this.game.daily) {
      this.runState = null; // la run diaria es única: no se puede reanudar tras el desenlace
      this.persist();
    } else {
      this.captureRunState();
    }
    const prevBest = this.progress.bestScore || 0;
    const isRecord = this.game.score.score > prevBest;
    this.saveProgress();
    document.getElementById('res-record').style.display = isRecord ? 'block' : 'none';
    document.getElementById('res-score').textContent = this.game.score.score.toLocaleString('es-ES');
    document.getElementById('res-combo').textContent = this.game.score.maxCombo;
    document.getElementById('res-perfect').textContent = this.game.score.perfects;
    document.getElementById('res-credits').textContent = this.game.credits;
    const bestEl = document.getElementById('res-best');
    if (bestEl) {
      bestEl.textContent = Math.max(Number(this.progress.bestScore) || 0, Number(this.game.score.score) || 0)
        .toLocaleString('es-ES');
    }

    const up = this.progress.upgrades || {};
    const chips = Array.from(this.game.loadout.chips || []).join(', ') || 'SIN CHIPS';
    const cursorName = (CURSORS.find(c => c.id === this.game.loadout.hammer) || {}).name || 'PULSO';
    const abilityCount = Object.values(this.game.abilities || {}).filter(l => l > 0).length;
    const build = `PULSO NV ${up.pulso || 0} · TESLA NV ${up.tesla || 0} · ${cursorName} · ${abilityCount} HAB · ${chips}`;
    const dailyTag = dailyRun
      ? ` · DIARIO ${this.game.dailyDate} · RACHA ${this.progress.dailyStreak || 0} · ${dailyRun.code}`
      : '';
    const ascTag = this.game.ascension
      ? ` · ASCENSIÓN ${this.game.ascension}${ascensionRuleNames(this.game.ascension).length
          ? ` [${ascensionRuleNames(this.game.ascension).join(' + ')}]` : ''}`
      : '';
    const runTag = this.game.run
      ? ` · RUN ${this.game.run.cyclesDone}/${BALANCE.run.maxCycles} · V×${this.game.voltageTier}` +
        (this.game.run.bossesKilled ? ` · ${this.game.run.bossesKilled} JEFES` : '')
      : '';
    const nextBoss = !this.game.daily && !!this.game.run?.nextBoss && !this.game.runComplete;
    document.getElementById('res-meta').textContent =
      `SECTOR ${this.game.sector} · ${this.game.boardId.toUpperCase()} · ${build}` +
      dailyTag + ascTag + runTag +
      (this.sectorCleared ? ` · JEFE ${this.sectorCleared} VENCIDO` : '') +
      (nextBoss ? ' · PRÓXIMO CICLO: JEFE' : '') +
      (this.game.creditsGained ? ` · +${this.game.creditsGained} CR` : '') +
      (this.game.runComplete ? ' · RUN COMPLETADA' : '');

    const retry = document.getElementById('btn-reintentar');
    const boardBtn = document.getElementById('btn-results-board');
    if (retry) {
      retry.classList.toggle('hidden', !!this.game.daily);
      retry.textContent = this.game.daily ? 'VER TABLA DIARIA' : 'REINTENTAR';
      if (!this.game.daily) retry.classList.remove('hidden');
    }
    if (boardBtn) boardBtn.classList.toggle('hidden', !this.game.daily);

    const continuar = document.getElementById('btn-continuar');
    if (continuar) {
      const canAdvance = !this.game.daily && this.sectorCleared > 0 && this.sectorCleared < 5;
      continuar.style.display = canAdvance ? 'inline-block' : 'none';
      continuar.textContent = canAdvance ? `CONTINUAR A SECTOR ${this.sectorCleared + 1}` : 'CAMPAÑA COMPLETA';
    }
    const finalBtn = document.getElementById('btn-final');
    if (finalBtn) finalBtn.style.display = !this.game.daily && this.sectorCleared === 5 ? 'inline-block' : 'none';

    this.renderRunCard();
    this.announce(`Resultados: ${this.game.score.score.toLocaleString('es-ES')} puntos, ` +
      `combo máximo ${this.game.score.maxCombo}` +
      (isRecord ? ', nuevo récord' : '') +
      (nextBoss ? '. Próximo ciclo: jefe' : '') + '.');
  }

  /** Tarjeta de resultados con todos los datos disponibles de la run. */
  renderRunCard() {
    const card = document.getElementById('res-run-card');
    if (!card) return;
    const r = this.game.getRunReport ? this.game.getRunReport() : {};
    const n = value => Number(value || 0).toLocaleString('es-ES');
    const secs = value => `${Math.round(value || 0)} s`;
    const dailyCode = this.game.dailyDate
      ? (this.progress.dailyRuns?.[this.game.dailyDate]?.code || '—') : null;
    const mode = r.daily
      ? `DIARIO${r.dailyDate ? ` · ${r.dailyDate}` : ''}${dailyCode ? ` · ${dailyCode}` : ''}${r.dailySeed != null ? ` · SEMILLA ${r.dailySeed}` : ''}`
      : 'CAMPAÑA · RÉCORDS LOCALES';
    const up = this.progress.upgrades || {};
    const chips = Array.from(this.game.loadout?.chips || []).join(' · ') || 'NINGUNO';
    const cursorName = (CURSORS.find(c => c.id === this.game.loadout?.hammer) || {}).name || 'PULSO';
    const abilityCount = Object.values(this.game.abilities || {}).filter(level => level > 0).length;
    const attempts = (r.hits || 0) + (r.misses || 0);
    const accuracy = attempts ? Math.round((r.hits / attempts) * 100) : 0;
    const perfectRate = r.hits ? Math.round((r.perfects / r.hits) * 100) : 0;
    const rate = r.runSeconds ? Math.round((r.runScore || 0) / r.runSeconds) : 0;

    const groups = [
      ['RUN', [
        ['Modo', mode],
        ['Ciclos', `${n(r.cyclesDone)} / ${n(r.maxCycles)}`],
        ['Puntos del ciclo', n(r.score)],
        ['Puntos de la run', n(r.runScore)],
        ['Tiempo del ciclo', secs(r.cycleSeconds)],
        ['Tiempo de la run', secs(r.runSeconds)],
        ['Puntos / segundo', n(rate)],
        ['Tablero', `${String(r.board || '3x3').toUpperCase()} · ${r.boardSize || '3×3'}`],
        ['Sector', n(r.sector)],
        ['Tier de voltaje', `×${n(r.tier)}`],
        ['Voltaje final', n(r.voltage)],
        ['Run completada', r.runComplete ? 'SÍ' : 'NO']
      ]],
      ['COMBATE', [
        ['Golpes', n(r.hits)],
        ['Perfectos', `${n(r.perfects)} (${perfectRate} %)`],
        ['Fallos', n(r.misses)],
        ['Precisión', `${accuracy} %`],
        ['Combo final / máx.', `${n(r.combo)} / ${n(r.maxCombo)}`],
        ['Multiplicador', `×${n(r.multiplier)}`],
        ['Último hito', n(r.lastMilestone)],
        ['Bombas tocadas', n(r.bombs)],
        ['Jefes eliminados', n(r.bossesKilled)],
        ['Falsos Finales', n(r.fakeEndings)]
      ]],
      ['NOVA', [
        ['Detonaciones', n(r.novaDetonations)],
        ['Núcleos eliminados', n(r.novaCoresCleared)],
        ['Puntos obtenidos', n(r.novaPoints)]
      ]],
      ['ROJOS Y CLÚSTERES', [
        ['Rojos tocados', n(r.redTapped)],
        ['Rojos purgados', n(r.redPurged)],
        ['Rojos escapados', n(r.redEscaped)],
        ['Clústers completados', n(r.clustersCleared)]
      ]],
      ['ECONOMÍA', [
        ['Créditos ganados', n(r.creditsGained)],
        ['Créditos totales', n(r.creditsTotal)],
        ['Ascensión', `NV ${n(r.ascension)}`]
      ]],
      ['CARGA', [
        ['Pulso NV', n(up.pulso || 0)],
        ['Tesla NV', n(up.tesla || 0)],
        ['Cursor', cursorName],
        ['Habilidades', n(abilityCount)],
        ['Chips', chips]
      ]]
    ];

    const slides = groups.map(([title, rows], i) => `
      <article class="res-slide" role="group" aria-roledescription="tarjeta" aria-label="${title}">
        <div class="res-slide-head">
          <span class="res-slide-index">${String(i + 1).padStart(2, '0')}</span>
          <h3>${title}</h3>
        </div>
        <div class="res-slide-rows">${rows.map(([key, value]) =>
          `<div class="run-row"><span class="run-key">${key}</span><span class="run-val">${value}</span></div>`
        ).join('')}</div>
      </article>`).join('');

    card.innerHTML = `
      <div class="res-carousel-head">
        <span class="res-carousel-title">INFORME DE LA RUN</span>
        <span class="res-carousel-count" id="res-slide-count">1 / ${groups.length}</span>
      </div>
      <div class="res-carousel-viewport" id="res-viewport">
        <div class="res-track" id="res-track">${slides}</div>
      </div>
      <div class="res-carousel-foot">
        <button type="button" class="res-nav" id="res-prev" aria-label="Tarjeta anterior">‹</button>
        <div class="res-dots" id="res-dots">
          ${groups.map(([title], i) => `
            <button type="button" class="res-dot${i === 0 ? ' selected' : ''}" data-slide="${i}"
              aria-label="Ver ${title}" aria-pressed="${i === 0}"></button>`).join('')}
        </div>
        <button type="button" class="res-nav" id="res-next" aria-label="Siguiente tarjeta">›</button>
      </div>
      <div class="res-carousel-note">Los contadores son acumulativos durante toda la run.</div>`;
    this.resultSlide = 0;
    this.bindResultCarousel(groups.length);
    this.showResultSlide(0);
  }

  bindResultCarousel(total) {
    const card = document.getElementById('res-run-card');
    if (!card) return;
    this.resultTotal = total;
    const prev = document.getElementById('res-prev');
    const next = document.getElementById('res-next');
    if (prev) prev.addEventListener('click', () => this.moveResultSlide(-1));
    if (next) next.addEventListener('click', () => this.moveResultSlide(1));
    card.querySelectorAll('.res-dot').forEach(dot => {
      dot.addEventListener('click', () => this.showResultSlide(Number(dot.dataset.slide)));
    });
    card.onkeydown = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      this.moveResultSlide(e.key === 'ArrowRight' ? 1 : -1);
    };
    // Deslizamiento táctil: un gesto horizontal cambia de tarjeta.
    const viewport = document.getElementById('res-viewport');
    if (viewport) {
      let startX = null;
      viewport.addEventListener('pointerdown', e => { startX = e.clientX; });
      viewport.addEventListener('pointerup', e => {
        if (startX == null) return;
        const dx = e.clientX - startX;
        startX = null;
        if (Math.abs(dx) > 40) this.moveResultSlide(dx < 0 ? 1 : -1);
      });
      viewport.addEventListener('pointercancel', () => { startX = null; });
    }
  }

  moveResultSlide(dir) {
    const total = this.resultTotal || 1;
    this.showResultSlide(((this.resultSlide || 0) + dir + total) % total);
  }

  showResultSlide(index) {
    const card = document.getElementById('res-run-card');
    if (!card) return;
    const total = this.resultTotal || card.querySelectorAll('.res-slide').length || 1;
    this.resultSlide = Math.max(0, Math.min(total - 1, index));
    const track = document.getElementById('res-track');
    if (track) track.style.transform = `translateX(-${this.resultSlide * 100}%)`;
    card.querySelectorAll('.res-slide').forEach((slide, i) => {
      slide.setAttribute('aria-hidden', i === this.resultSlide ? 'false' : 'true');
    });
    card.querySelectorAll('.res-dot').forEach((dot, i) => {
      dot.classList.toggle('selected', i === this.resultSlide);
      dot.setAttribute('aria-pressed', i === this.resultSlide ? 'true' : 'false');
    });
    const count = document.getElementById('res-slide-count');
    if (count) count.textContent = `${this.resultSlide + 1} / ${total}`;
  }

  renderGuide(tab = this.guideTab || 'gameplay') {
    this.guideTab = tab;
    const body = document.getElementById('guide-body');
    if (!body) return;
    document.querySelectorAll('#screen-guide .guide-tab').forEach(btn => {
      const on = btn.dataset.guide === tab;
      btn.classList.toggle('selected', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.tabIndex = on ? 0 : -1;
    });
    const active = document.getElementById(`guide-tab-${tab}`);
    if (active) body.setAttribute('aria-labelledby', active.id);
    const sections = GUIDE_CONTENT[tab] || [];
    body.innerHTML = sections.map(section => `
      <section class="guide-card">
        <div class="guide-card-head">
          <span class="guide-card-icon"><svg class="icon" aria-hidden="true"><use href="#${section.icon || 'i-help'}"></use></svg></span>
          <h2>${section.title}</h2>
        </div>
        <ul>${section.items.map(item => `<li>${item}</li>`).join('')}</ul>
      </section>`).join('');
    body.scrollTop = 0;
  }

  archiveChartData() {
    const p = this.progress;
    if (this.archiveChart === 'daily') {
      return Object.entries(p.dailyRuns || {})
        .sort(([a], [b]) => String(a).localeCompare(String(b)))
        .slice(-10)
        .map(([date, run]) => ({
          label: String(date).slice(5),
          title: String(date),
          value: Number(run?.score) || 0,
          sub: run?.code ? `código ${run.code}` : 'sin código'
        }));
    }
    const best = p.bestScoreByBoard || {};
    return BOARDS.map(b => ({
      label: b.label,
      title: `Tablero ${b.label}`,
      value: Number(best[b.id]) || 0,
      sub: b.id === '3x3' ? 'inicio de toda run' : 'se alcanza con el núcleo verde'
    }));
  }

  renderArchiveChart(data) {
    const max = Math.max(1, ...data.map(d => d.value));
    return `<div class="arch-chart" role="group" aria-label="Gráfica de progreso">` +
      data.map((d, i) => `
        <button type="button" class="arch-bar" data-arch-index="${i}"
          aria-label="${this.escapeHtml(d.title)}: ${d.value.toLocaleString('es-ES')} puntos">
          <span class="arch-bar-track"><span class="arch-bar-fill" style="height:${d.value ? Math.max(4, Math.round((d.value / max) * 100)) : 1}%"></span></span>
          <span class="arch-bar-label">${this.escapeHtml(d.label)}</span>
        </button>`).join('') + '</div>';
  }

  bindArchiveChart(data) {
    const content = document.getElementById('archive-content');
    const bars = Array.from(content?.querySelectorAll('.arch-bar') || []);
    const readout = document.getElementById('arch-readout');
    if (!bars.length) return;
    const bestIndex = data.reduce((best, d, i) => d.value > data[best].value ? i : best, 0);
    const paint = (index, focus = false) => {
      bars.forEach((bar, i) => bar.classList.toggle('selected', i === index));
      const d = data[index];
      if (readout && d) {
        readout.innerHTML = `<strong>${this.escapeHtml(d.title)}</strong> · ` +
          `${d.value.toLocaleString('es-ES')} pts <span>${this.escapeHtml(d.sub)}</span>`;
      }
      if (focus && bars[index]) bars[index].focus();
    };
    bars.forEach((bar, i) => {
      bar.addEventListener('click', () => paint(i));
      bar.addEventListener('focus', () => paint(i));
    });
    paint(Math.max(0, bestIndex));
  }

  renderArchive() {
    const content = document.getElementById('archive-content');
    if (!content) return;
    const p = this.progress;
    const n = value => Number(value || 0).toLocaleString('es-ES');
    const runs = Object.entries(p.dailyRuns || {}).sort(([a], [b]) => String(a).localeCompare(String(b)));
    const hasData = (p.cycles || 0) > 0 || this.game.credits > 0 ||
      (p.bossDefeated || []).length > 0 || runs.length > 0;
    if (!hasData) {
      content.innerHTML = `
        <div class="arch-empty-card">
          <span class="arch-eyebrow">SIN REGISTROS</span>
          <h2>La cabina aún no tiene memoria.</h2>
          <p>Juega un ciclo para generar logs, récords y gráficas de progreso.</p>
          <p class="arch-quote">EL SISTEMA: "No fue un fallo, fue una decisión creativa."</p>
        </div>`;
      return;
    }

    const mode = this.archiveChart === 'daily' ? 'daily' : 'boards';
    const data = this.archiveChartData();
    const chips = (p.unlocked || []).map(id => this.chipLabels[id] || id);
    const bosses = (p.bossDefeated || []).slice().sort((a, b) => a - b);
    const abilities = p.abilities || {};
    const abilityLevels = Object.values(abilities).reduce((sum, lv) => sum + (Number(lv) || 0), 0);
    const ownedCursors = (p.ownedCursors || []).map(id =>
      (CURSORS.find(c => c.id === id) || {}).name || id);
    const ending = !p.ending ? 'Pendiente'
      : p.endingChoice === 'accept' ? 'Sistema aceptado'
      : p.endingChoice === 'reject' ? 'Sistema rechazado'
      : 'Sin decisión';
    const lastCycle = this.game.score || { score: 0, maxCombo: 0, perfects: 0, misses: 0 };
    const lastDaily = runs.length ? runs[runs.length - 1] : null;
    const equippedChips = Array.from(this.game.loadout?.chips || []).map(id => this.chipLabels[id] || id);
    const cursorName = (CURSORS.find(c => c.id === this.game.loadout?.hammer) || {}).name || 'Pulso';

    const kpis = [
      ['MEJOR PUNTUACIÓN', n(this.bestScoreAll ? this.bestScoreAll() : p.bestScore), 'campaña'],
      ['COMBO MÁXIMO', `×${n(p.bestCombo)}`, 'mejor racha'],
      ['CICLOS JUGADOS', n(p.cycles), `ascensión ${n(p.ascension)}`],
      ['JEFES VENCIDOS', n(p.bossKills), `${bosses.length} tipos`],
      ['RACHA DIARIA', `${n(p.dailyStreak)} d`, `${runs.length} runs`],
      ['SALDO', n(this.game.credits), 'créditos']
    ];
    const card = (title, rows, icon = 'i-chart') => `
      <section class="arch-card">
        <div class="arch-card-head">
          <h2><svg class="icon" aria-hidden="true"><use href="#${icon}"></use></svg>${title}</h2>
        </div>
        <div class="arch-rows">${rows.map(([key, value]) => `
          <div class="arch-row"><span>${key}</span><strong>${value}</strong></div>`).join('')}
        </div>
      </section>`;

    content.innerHTML = `
      <div class="arch-kpis">${kpis.map(([label, value, sub]) => `
        <div class="arch-kpi"><span>${label}</span><strong>${value}</strong><small>${sub}</small></div>`).join('')}
      </div>
      <section class="arch-card arch-chart-card">
        <div class="arch-card-head">
          <div>
            <span class="arch-eyebrow">PROGRESO INTERACTIVO</span>
            <h2>${mode === 'daily' ? 'ÚLTIMAS RUNS DIARIAS' : 'MEJOR PUNTUACIÓN POR TAMAÑO'}</h2>
          </div>
          <div class="arch-chart-tabs" role="group" aria-label="Datos de la gráfica">
            <button type="button" class="arch-tab${mode === 'boards' ? ' selected' : ''}" data-arch-mode="boards" aria-pressed="${mode === 'boards'}">TAMAÑOS</button>
            <button type="button" class="arch-tab${mode === 'daily' ? ' selected' : ''}" data-arch-mode="daily" aria-pressed="${mode === 'daily'}">DIARIAS</button>
          </div>
        </div>
        ${data.length ? this.renderArchiveChart(data)
          : '<p class="arch-empty">Aún no hay runs diarias registradas.</p>'}
        <p class="arch-readout" id="arch-readout" aria-live="polite"></p>
      </section>
      <div class="arch-grid">
        ${card('CAMPAÑA', [
          ['Sector alcanzado', n(p.sector || 1)],
          ['Ascensión', `NV ${n(p.ascension)}`],
          ['Mejor puntuación', n(p.bestScore)],
          ['Mejor combo', `×${n(p.bestCombo)}`],
          ['Falsos Finales', n(p.fakeEndings)],
          ['Desenlace', ending]
        ], 'i-target')}
        ${card('ÚLTIMO CICLO', [
          ['Puntuación', n(lastCycle.score)],
          ['Combo máximo', `×${n(lastCycle.maxCombo)}`],
          ['Perfectos', n(lastCycle.perfects)],
          ['Fallos', n(lastCycle.misses)],
          ['Tablero', boardById(this.game.boardId || '3x3').label]
        ], 'i-bolt')}
        ${card('DESBLOQUEOS', [
          ['Chips', chips.length ? chips.join(' · ') : 'Ninguno'],
          ['Jefes', bosses.length ? bosses.map(b => `S${b}`).join(' · ') : 'Ninguno'],
          ['Cursores', `${ownedCursors.length} / ${CURSORS.length}`],
          ['Equipados', equippedChips.length ? equippedChips.join(' · ') : 'Sin chips']
        ], 'i-star')}
        ${card('RUN DIARIA', [
          ['Racha', `${n(p.dailyStreak)} día${Number(p.dailyStreak) === 1 ? '' : 's'}`],
          ['Runs jugadas', n(runs.length)],
          ['Última fecha', lastDaily ? this.escapeHtml(lastDaily[0]) : '—'],
          ['Última puntuación', lastDaily ? n(lastDaily[1]?.score) : '—'],
          ['Código', lastDaily && lastDaily[1]?.code ? this.escapeHtml(lastDaily[1].code) : '—']
        ], 'i-globe')}
        ${card('ÁRBOL Y EQUIPO', [
          ['Niveles de habilidad', n(abilityLevels)],
          ['Cursor equipado', this.escapeHtml(cursorName)],
          ['Chips equipados', equippedChips.length ? equippedChips.join(' · ') : 'Ninguno'],
          ['Pulso / Tesla', `NV ${n(p.upgrades?.pulso)} / NV ${n(p.upgrades?.tesla)}`]
        ], 'i-grid')}
        ${card('RÉCORDS POR TAMAÑO', BOARDS.map(b => [
          b.label, n((p.bestScoreByBoard || {})[b.id])
        ]), 'i-trophy')}
      </div>
      <p class="arch-quote">EL SISTEMA: "No fue un fallo, fue una decisión creativa."</p>
    `;

    content.querySelectorAll('[data-arch-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.archiveChart = btn.dataset.archMode;
        this.renderArchive();
        requestAnimationFrame(() => {
          document.querySelector(`#archive-content [data-arch-mode="${this.archiveChart}"]`)?.focus();
        });
      });
    });
    this.bindArchiveChart(data);
  }

  // ---------- Tabla de la run diaria ----------

  async renderLeaderboard() {
    const date = this.dailyKey();
    const dateEl = document.getElementById('board-date');
    const onlineEl = document.getElementById('board-online');
    const offlineEl = document.getElementById('board-offline');
    const stateEl = document.getElementById('board-online-state');
    const summaryEl = document.getElementById('board-summary');
    if (dateEl) dateEl.textContent = date;
    const mine = this.progress.dailyBest?.[date] || 0;
    if (summaryEl) {
      summaryEl.innerHTML = `TU MEJOR RUN DE HOY · <strong>${mine.toLocaleString('es-ES')}</strong> PUNTOS`;
    }
    if (!this.leaderboard) {
      if (stateEl) stateEl.textContent = 'SIN SERVICIO';
      if (onlineEl) onlineEl.innerHTML = '<div class="board-empty">Tabla no disponible.</div>';
      if (offlineEl) offlineEl.innerHTML = '<div class="board-empty">Tabla no disponible.</div>';
      return;
    }
    try {
      const data = await this.leaderboard.load(date);
      if (stateEl) stateEl.textContent = data.onlineState || '—';
      const rows = entries => entries.length
        ? entries.slice(0, 20).map((entry, i) => `
            <div class="board-row${i === 0 ? ' top' : ''}">
              <span class="board-rank">${i + 1}</span>
              <span class="board-who">
                <span class="board-name">${this.escapeHtml(entry.nickname)}</span>
                <span class="board-code">${this.escapeHtml(entry.code || '—')}</span>
              </span>
              <span class="board-score">${entry.score.toLocaleString('es-ES')}</span>
            </div>`).join('')
        : '<div class="board-empty">Sin registros para hoy.</div>';
      if (onlineEl) onlineEl.innerHTML = rows(data.online || []);
      if (offlineEl) offlineEl.innerHTML = rows(data.offline || []);
    } catch (e) {
      if (stateEl) stateEl.textContent = 'SIN CONEXIÓN';
      if (onlineEl) onlineEl.innerHTML = '<div class="board-empty">No se pudo cargar la tabla mundial.</div>';
      if (offlineEl) offlineEl.innerHTML = '<div class="board-empty">No se pudo leer el datasave.</div>';
    }
  }

  // ---------- HUD ----------

  updateHUD(dt) {
    if (this.game.screen !== 'playing') return;
    const g = this.game;
    const n = this.hudNodes;
    const cycle = (g.run?.cyclesDone || 0) + 1;
    const runTotal = (g.run?.scoreTotal || 0) + g.score.score;
    const runTotalText = runTotal.toLocaleString('es-ES');

    if (n.score) {
      n.score.textContent = g.score.score.toLocaleString('es-ES');
      const label = `Puntos del ciclo: ${g.score.score.toLocaleString('es-ES')}. Puntos de la run: ${runTotalText}`;
      if (n.score.title !== label) n.score.title = label;
      if (n.score.getAttribute('aria-label') !== label) n.score.setAttribute('aria-label', label);
    }
    if (n.combo) n.combo.textContent = `×${comboMultiplier(g.score.combo)}`;
    if (n.comboNext) {
      const next = nextComboMilestone(g.score.combo);
      n.comboNext.textContent = next ? `SIG. ${next}` : '';
    }
    if (n.tier) n.tier.textContent = `×${g.voltageTier}`;
    if (n.cycle) n.cycle.textContent = `C${cycle}/${BALANCE.run.maxCycles} · RUN ${runTotalText}`;
    if (n.voltage) n.voltage.textContent = `${Math.round(g.voltage)} %`;

    const bar = n.bar;
    const glow = n.glow;
    if (bar) {
      const rounded = Math.max(0, Math.min(100, Math.round(g.voltage)));
      const low = Math.round(BALANCE.voltage.max * BALANCE.voltage.emptyRefill);
      // La barra de voltaje se interpola (lerp) para que el descenso/llenado sea fluido.
      const barTarget = Math.max(0, Math.min(100, g.voltage));
      if (this.voltageBarRef == null) this.voltageBarRef = barTarget;
      this.voltageBarRef += (barTarget - this.voltageBarRef) * Math.min(1, Math.max(0, dt || 0) * 12);
      bar.style.width = `${Math.max(0, Math.min(100, this.voltageBarRef))}%`;
      bar.classList.toggle('overdrive', !!g.nightmare);
      bar.classList.toggle('voltage-high', g.voltage >= 80);
      bar.classList.toggle('voltage-frozen', g.voltageFrozen > 0);
      bar.classList.toggle('armed', !!g.voltageArmed);
      const label = `Voltaje ${rounded} %. Margen ${low} %. Rearmado por debajo de ${BALANCE.voltage.rearmBelow} %. ` +
        (g.voltageArmed ? 'Listo para subir de peldaño.' : 'Pendiente de rearmar.');
      if (label !== this.lastBarLabel) {
        this.lastBarLabel = label;
        bar.setAttribute('aria-label', label);
        bar.setAttribute('aria-valuenow', String(rounded));
      }
    }
    if (glow) glow.classList.toggle('active', !!g.nightmare || g.voltageFrozen > 0);

    const showDemote = g.demoteFlash > 0 && g.demoteFromTier > 0;
    if (n.demote) {
      n.demote.classList.toggle('show', showDemote);
      if (showDemote) {
        const label = n.demote.querySelector('span');
        if (label) {
          const low = Math.round(BALANCE.voltage.max * BALANCE.voltage.emptyRefill);
          label.textContent = `×${g.demoteFromTier} → ×${g.voltageTier} · MARGEN ${low} %`;
        }
      }
    }
    n.tiers?.forEach((el, i) => {
      const tier = i + 1;
      el.classList.toggle('active', tier === g.voltageTier);
      el.classList.toggle('done', tier < g.voltageTier);
    });

    const tokenText = (node, text) => {
      if (!node) return;
      const span = node.querySelector('span');
      if (span) span.textContent = text;
    };
    const daily = !!g.daily;
    if (n.mode) {
      n.mode.querySelector('use')?.setAttribute('href', daily ? '#i-globe' : '#i-trophy');
      tokenText(n.mode, daily ? `DIARIO${g.dailyDate ? ` ${g.dailyDate}` : ''}` : 'CAMPAÑA');
    }
    tokenText(n.sector, `S${g.sector} · ${g.cols}×${g.rows}`);
    const cursorName = (CURSORS.find(c => c.id === g.loadout?.hammer) || {}).name || 'PULSO';
    tokenText(n.cursor, cursorName.toUpperCase());

    const bossActive = !!g.boss && !g.boss.defeated;
    n.boss?.classList.toggle('hidden', !bossActive);
    if (bossActive) {
      const hp = Math.max(0, Math.ceil((g.boss.hp / g.boss.maxHp) * 100));
      tokenText(n.boss, `${g.boss.name} ${hp} %`);
    }
    const frozen = g.voltageFrozen > 0;
    n.freeze?.classList.toggle('hidden', !frozen);
    if (frozen) tokenText(n.freeze, `CONGELADO ${g.voltageFrozen.toFixed(1)}s`);

    const ruleShorts = ASCENSION_RULES.slice(1, Math.min(g.ascension || 0, ASCENSION_RULES.length - 1) + 1)
      .filter(Boolean).map(r => r.short);
    const rulesText = daily ? 'CARGA FIJA'
      : (g.ascension ? `A${g.ascension}${ruleShorts.length ? ` ${ruleShorts.join('/')}` : ''}` : '');
    n.rules?.classList.toggle('hidden', !rulesText);
    if (rulesText) tokenText(n.rules, rulesText);

    // Solo hitos: nunca se lee el marcador frame a frame.
    if (this.lastTierAnnounced != null && g.voltageTier !== this.lastTierAnnounced) {
      const sube = g.voltageTier > this.lastTierAnnounced;
      this.announce(`Voltaje ×${g.voltageTier} · ${sube ? 'ascendido' : 'degradado'}`);
      this.vibrate(sube ? 'success' : 'impact');
    }
    this.lastTierAnnounced = g.voltageTier;
    if (bossActive !== this.lastBossAnnounced) {
      this.announce(bossActive ? `Jefe: ${g.boss.name}` : 'Jefe derrotado');
      this.vibrate(bossActive ? 'critical' : 'success');
    }
    this.lastBossAnnounced = bossActive;

    // Solo transiciones de estado: los popups siguen siendo visuales para no saturar al lector.
    const feedback = {
      jackpot: !!g.jackpotActive,
      clutch: !!g.clutchActive,
      invert: g.globalInvertRemaining > 0,
      nightmare: !!g.nightmare
    };
    const feedbackNames = {
      jackpot: 'Frenesí',
      clutch: 'Cámara lenta',
      invert: 'Lectura invertida',
      nightmare: 'Pesadilla'
    };
    Object.keys(feedback).forEach((key) => {
      if (feedback[key] === this.lastFeedbackAnnounced[key]) return;
      this.announce(`${feedbackNames[key]} ${feedback[key] ? 'activado' : 'finalizado'}`);
      this.vibrate(feedback[key] ? 'critical' : 'impact');
      this.lastFeedbackAnnounced[key] = feedback[key];
    });
  }
}
