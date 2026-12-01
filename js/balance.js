// Valores iniciales del nuevo bucle. Fuente única de verdad; ajustables sin tocar la lógica.
// Valor base de cada núcleo. El "peor" (estándar/rojo) paga 20 puntos antes de multiplicadores.
const CORE_VALUES = { standard: 20, crono: 40, bomb: 20, nova: 60, white: 100 };
const CLUSTER_BONUS_PER_CORE = CORE_VALUES.standard;
const VOLTAGE_MARGIN = 0.15;

export const BALANCE = {
  core: {
    ...CORE_VALUES,
    clusterPerCore: CLUSTER_BONUS_PER_CORE,
    bossHit: CORE_VALUES.standard // el núcleo del jefe paga lo mismo que uno estándar
  },
  voltage: {
    max: 100,
    start: 100,
    drainPerSec: 3.0,
    drainPerSector: 0.4,
    bossDrainMult: 0.8,
    rearmBelow: 95,
    maxTier: 5,
    tierRefill: VOLTAGE_MARGIN, // al subir de ×N, la barra se reinicia con margen
    emptyRefill: VOLTAGE_MARGIN, // al vaciarse: baja un peldaño y recarga el mismo margen
    gain: { normal: 0.5, perfect: 3, connected: 4, boss: 0, crono: 4, nova: 6, purge: 1 },
    red: { drainPerSec: 5, tapPenalty: 8, escapePenalty: 10, tapCombo: 1, tapComboLinked: 2, dragThresholdPx: 60 },
    freezeSeconds: 5,
    demoteFlashSeconds: 0.6 // la barra muestra el peldaño perdido antes de volver al 15 %
  },
  credits: { perScore: 0.1 },
  run: { maxCycles: 999, bossEvery: 5, bossKillScore: 5000 },
  boss: {
    // Rotación de 10 jefes. Cada vuelta completa sube el nivel y la dificultad.
    rotation: ['golem', 'mirror', 'prisma', 'crio', 'sobrecarga',
      'sifon', 'taquigrafo', 'enjambre', 'apagon', 'cerrojo'],
    hp: {
      golem: 300, mirror: 260, prisma: 240, crio: 220, sobrecarga: 280,
      sifon: 260, taquigrafo: 240, enjambre: 280, apagon: 260, cerrojo: 300
    },
    hitPercent: 0.05, // cada golpe quita el 5 % de la vida máxima
    levelHpStep: 0.12,
    teleportEvery: 3,
    vanishSeconds: 0.25,
    arriveSeconds: 0.4,
    env: {
      siphonDrainPerLevel: 2.5,
      tempoFactorPerLevel: 0.08,
      swarmFactorPerLevel: 0.12,
      blockSeconds: 3.2,
      blackoutTelegraph: 0.06
    }
  },
  links: {
    clusterChanceBase: 0.34,
    clusterChancePerSector: 0.03,
    maxSize: 3,
    trapWindow: 1.2,
    trappedLifeBonus: 0.6,
    comboPerExtra: 1,
    bonusPerCore: CLUSTER_BONUS_PER_CORE
  },
  nova: {
    // Nova barre la tabla en 3 ondas de 0.8 s; paga el valor de cada núcleo.
    coreValues: CORE_VALUES,
    hitStop: 0.12,
    shake: 18,
    flash: 0.55,
    // Núltima onda: si en las 3 primeras se mataron >= N núcleos, se dispara una doble.
    supernovaThreshold: 6
  },
  spawn: {
    // Aparición progresiva: de un núcleo lento a varios rápidos a lo largo de la run.
    startInterval: 2.2,
    minInterval: 0.35,
    rampSeconds: 180,
    // Tope de núcleos simultáneos en pantalla: 85 % de las celdas del tablero.
    maxActiveRatio: 0.85
  },
  greenCore: {
    // Núcleo verde: aparece en el climax y expande el tablero al ser golpeado.
    appearSeconds: 2.3,
    respawnPattern: [20, 30, 25, 45],
    climaxRatio: 0.75,
    voltageBonus: 8,
    comboBonus: 2,
    value: 40
  },
  whiteCore: {
    minCombo: 5,
    maxVoltage: 60,
    scoreBonus: CORE_VALUES.white
  },
  comboMilestones: [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500,
    600, 700, 800, 900, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000]
};

// Multiplicador por hitos de combo. El primer golpe vale ×1; los hitos son escalones.
export function comboMultiplier(combo) {
  const c = Math.max(0, Math.floor(Number(combo) || 0));
  if (c < 5) return 1;
  if (c < 10) return 1.5;
  if (c < 20) return 2;
  if (c < 30) return 3;
  if (c < 40) return 4;
  if (c < 50) return 5;
  if (c < 100) return 5 + Math.floor((c - 40) / 10) * 0.5;
  if (c < 1000) return 8 + Math.floor((c - 100) / 100) * 5;
  if (c < 10000) return 55 + Math.floor((c - 1000) / 1000) * 10;
  return 145 + Math.floor((c - 10000) / 1000) * 10;
}

// Siguiente hito para el HUD (o null si ya se alcanzó el máximo).
export function nextComboMilestone(combo) {
  return BALANCE.comboMilestones.find(m => m > combo) || null;
}

export const BOARDS = [
  { id: '3x3', cols: 3, rows: 3, unlockCost: 0, label: '3×3' },
  { id: '4x3', cols: 4, rows: 3, unlockCost: 25000, label: '4×3' },
  { id: '4x4', cols: 4, rows: 4, unlockCost: 50000, label: '4×4' },
  { id: '5x4', cols: 5, rows: 4, unlockCost: 100000, label: '5×4' },
  { id: '5x5', cols: 5, rows: 5, unlockCost: 150000, label: '5×5' },
  { id: '6x5', cols: 6, rows: 5, unlockCost: 300000, label: '6×5' },
  { id: '6x6', cols: 6, rows: 6, unlockCost: 500000, label: '6×6' },
  { id: '7x6', cols: 7, rows: 6, unlockCost: 1000000, label: '7×6' },
  { id: '8x7', cols: 8, rows: 7, unlockCost: 1500000, label: '8×7' },
  { id: '9x7', cols: 9, rows: 7, unlockCost: 3000000, label: '9×7' }
];

export function boardById(id) {
  return BOARDS.find(b => b.id === id) || BOARDS[0];
}
