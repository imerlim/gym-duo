import type {
  AccentTheme,
  AppState,
  Exercise,
  UserProfile,
  Workout,
  WorkoutHistoryExerciseSnapshot,
  WorkoutHistoryLog,
} from '../types/workout'

export const STORAGE_KEY = 'gymduo:app-state:v1'
export const CUSTOM_BASE_STORAGE_KEY = 'gym_duo_custom_base_v1'
export const SCHEMA_VERSION = 1

const VALID_ACCENTS: ReadonlySet<AccentTheme> = new Set([
  'emerald',
  'rose',
  'sky',
  'amber',
])

const CHEST_RULE =
  'Manter escápulas fechadas (peito estufado) e descer controlando o peso por 2s antes de empurrar.'

const SEED_GIF_MAP: Record<string, string> = {
  'supino-reto-halteres-maquina': '/gifs/peito/dumbbell-bench-press.gif',
  'crucifixo-maquina-peck-deck': '/gifs/peito/lever-seated-fly.gif',
  'puxada-alta-pegada-aberta': '/gifs/costas/cable-lat-pulldown-full-range-of-motion.gif',
  'remada-baixa-triangulo': '/gifs/costas/cable-low-seated-row.gif',
  'elevacao-lateral-halteres': '/gifs/ombros/dumbbell-lateral-raise.gif',
  'triceps-pulley': '/gifs/triceps/cable-pushdown.gif',
  'agachamento-livre-smith': '/gifs/gluteos/barbell-full-squat.gif',
  'leg-press-45': '/gifs/gluteos/sled-45-leg-press.gif',
  'mesa-flexora': '/gifs/pernas/lever-lying-leg-curl.gif',
  'cadeira-extensora': '/gifs/pernas/lever-leg-extension.gif',
  'cadeira-adutora': '/gifs/adutor-abdutor/lever-seated-hip-adduction.gif',
  'panturrilha-leg-press-45': '/gifs/panturrilhas/sled-45-calf-press.gif',
  'supino-inclinado-halteres-maquina': '/gifs/peito/dumbbell-incline-bench-press.gif',
  'crossover-polia-alta': '/gifs/peito/cable-cross-over-variation.gif',
  'remada-curvada-maquina-articulada': '/gifs/costas/barbell-bent-over-row.gif',
  'desenvolvimento-ombros-halteres': '/gifs/ombros/dumbbell-seated-shoulder-press.gif',
  'rosca-direta-barra-w-halteres': '/gifs/biceps/ez-barbell-curl.gif',
  'triceps-frances-testa': '/gifs/triceps/barbell-lying-close-grip-triceps-extension.gif',
  'stiff-halteres-barra': '/gifs/pernas/barbell-straight-leg-deadlift.gif',
  'leg-press-45-pes-largura-ombros': '/gifs/gluteos/sled-45-leg-press.gif',
  'cadeira-flexora-sentada': '/gifs/pernas/lever-seated-leg-curl.gif',
  'panturrilha-sentada': '/gifs/panturrilhas/lever-seated-calf-raise.gif',
  'abdominal-supra-prancha': '/gifs/abdomen/crunch-floor.gif',
  'puxada-alta-frente': '/gifs/costas/cable-bar-lateral-pulldown.gif',
  'supino-maquina-halteres': '/gifs/peito/lever-chest-press.gif',
  'triceps-pulley-corda': '/gifs/triceps/cable-pushdown-with-rope-attachment.gif',
  'abdominal-supra-colchonete': '/gifs/abdomen/crunch-floor.gif',
  'elevacao-pelvica': '/gifs/gluteos/barbell-glute-bridge-two-legs-on-bench-male.gif',
  'leg-press-45-pes-altos': '/gifs/gluteos/sled-45-leg-wide-press.gif',
  'cadeira-abdutora': '/gifs/adutor-abdutor/lever-seated-hip-abduction.gif',
  'remada-maquina-unilateral-halter': '/gifs/costas/dumbbell-bent-over-row.gif',
  'puxada-alta-supinada': '/gifs/costas/cable-underhand-pulldown.gif',
  'rosca-alternada-halteres': '/gifs/biceps/dumbbell-alternate-biceps-curl.gif',
  'prancha-isometrica': '/gifs/abdomen/weighted-front-plank.gif',
  'agachamento-bulgaro-halteres': '/gifs/pernas/dumbbell-single-leg-split-squat.gif',
  'gluteo-polia-coice-maquina': '/gifs/gluteos/cable-standing-hip-extension.gif',
}

type ExerciseSpec = readonly [
  slug: string,
  name: string,
  muscleGroup: string,
  sets: number,
  reps: string,
  rest: string,
  extra?: string,
]

function buildWorkout(
  profileId: string,
  key: string,
  name: string,
  description: string,
  specs: readonly ExerciseSpec[],
): Workout {
  const workoutId = `${profileId}-treino-${key}`
  return {
    id: workoutId,
    name,
    description,
    exercises: specs.map(
      ([slug, exName, muscleGroup, sets, reps, rest, extra]): Exercise => ({
        id: `${workoutId}-${slug}`,
        name: exName,
        muscleGroup,
        sets,
        reps,
        weightKg: 0,
        completed: false,
        gifUrl: SEED_GIF_MAP[slug] ?? `/gifs/${slug}.gif`,
        tips: extra ? `Descanso: ${rest}. ${extra}` : `Descanso: ${rest}.`,
      }),
    ),
  }
}

function buildIgorWorkouts(): Workout[] {
  const p = 'igor'
  return [
    buildWorkout(p, 'a1', 'Treino A1 - Superior', 'Foco Peito Reto e Espessura', [
      ['supino-reto-halteres-maquina', 'Supino Reto com Halteres ou Máquina', 'Peito', 4, '8-10', '2m', `Exercício principal do dia. ${CHEST_RULE}`],
      ['crucifixo-maquina-peck-deck', 'Crucifixo na Máquina (Peck Deck / Voador)', 'Peito', 3, '10-12', '90s', `Foco na contração máxima no meio. ${CHEST_RULE}`],
      ['puxada-alta-pegada-aberta', 'Puxada Alta na Polia (Pegada Aberta)', 'Costas', 3, '10-12', '90s'],
      ['remada-baixa-triangulo', 'Remada Baixa com Triângulo', 'Costas', 3, '10-12', '90s'],
      ['elevacao-lateral-halteres', 'Elevação Lateral com Halteres', 'Ombros', 3, '12-15', '60s'],
      ['triceps-pulley', 'Tríceps Pulley (Barra ou Corda)', 'Tríceps', 3, '10-12', '60s'],
    ]),
    buildWorkout(p, 'b1', 'Treino B1 - Inferior', 'Base Completa', [
      ['agachamento-livre-smith', 'Agachamento Livre ou no Smith', 'Quadríceps / Glúteos', 3, '8-10', '2m'],
      ['leg-press-45', 'Leg Press 45°', 'Quadríceps / Glúteos', 3, '10-12', '2m'],
      ['mesa-flexora', 'Mesa Flexora', 'Posterior de Coxa', 3, '10-12', '90s'],
      ['cadeira-extensora', 'Cadeira Extensora', 'Quadríceps', 3, '12-15', '90s'],
      ['cadeira-adutora', 'Cadeira Adutora', 'Adutores', 3, '12-15', '60s'],
      ['panturrilha-leg-press-45', 'Panturrilha no Leg Press 45°', 'Panturrilha', 4, '12-15', '60s'],
    ]),
    buildWorkout(p, 'a2', 'Treino A2 - Superior', 'Foco Peito Superior / Clavicular', [
      ['supino-inclinado-halteres-maquina', 'Supino Inclinado com Halteres ou Máquina (30° a 45°)', 'Peito', 4, '8-10', '2m', `Volume na parte alta do peito. ${CHEST_RULE}`],
      ['crossover-polia-alta', 'Crossover na Polia Alta (Polia de cima para baixo)', 'Peito', 3, '10-12', '90s', `Porção inferior e contorno do peitoral. ${CHEST_RULE}`],
      ['remada-curvada-maquina-articulada', 'Remada Curvada ou Máquina Articulada', 'Costas', 3, '10-12', '90s'],
      ['desenvolvimento-ombros-halteres', 'Desenvolvimento de Ombros com Halteres', 'Ombros', 3, '10-12', '90s'],
      ['rosca-direta-barra-w-halteres', 'Rosca Direta (Barra W ou Halteres)', 'Bíceps', 3, '10-12', '60s'],
      ['triceps-frances-testa', 'Tríceps Francês ou Testa', 'Tríceps', 3, '10-12', '60s'],
    ]),
    buildWorkout(p, 'b2', 'Treino B2 - Inferior', 'Posterior e Estabilidade', [
      ['stiff-halteres-barra', 'Stiff com Halteres ou Barra', 'Posterior de Coxa', 3, '8-10', '2m'],
      ['leg-press-45-pes-largura-ombros', 'Leg Press 45° (Pés na largura dos ombros)', 'Quadríceps / Glúteos', 3, '10-12', '2m'],
      ['cadeira-flexora-sentada', 'Cadeira Flexora (Sentada)', 'Posterior de Coxa', 3, '10-12', '90s'],
      ['cadeira-extensora', 'Cadeira Extensora', 'Quadríceps', 3, '12-15', '90s'],
      ['panturrilha-sentada', 'Panturrilha Sentada (Gêmeos)', 'Panturrilha', 4, '15', '60s'],
      ['abdominal-supra-prancha', 'Abdominal Supra ou Prancha', 'Abdômen', 3, '15 reps ou 40s', '60s'],
    ]),
  ]
}

function buildAmandaWorkouts(): Workout[] {
  const p = 'amanda'
  return [
    buildWorkout(p, 'a1', 'Treino A1 - Superior', 'Postura, Costas e Braços', [
      ['puxada-alta-frente', 'Puxada Alta na Polia (Frente)', 'Costas', 3, '10-12', '90s'],
      ['supino-maquina-halteres', 'Supino Máquina ou com Halteres', 'Peito', 3, '10-12', '90s'],
      ['remada-baixa-triangulo', 'Remada Baixa com Triângulo', 'Costas', 3, '10-12', '90s'],
      ['elevacao-lateral-halteres', 'Elevação Lateral com Halteres', 'Ombros', 3, '12-15', '60s'],
      ['triceps-pulley-corda', 'Tríceps Pulley (Corda)', 'Tríceps', 3, '12-15', '60s'],
      ['abdominal-supra-colchonete', 'Abdominal Supra no Colchonete', 'Abdômen', 3, '15', '60s'],
    ]),
    buildWorkout(p, 'b1', 'Treino B1 - Inferior', 'Foco Glúteo Máximo e Empinar', [
      ['elevacao-pelvica', 'Elevação Pélvica (Máquina ou Barra)', 'Glúteos', 4, '8-12', '2m', 'Segure 1 segundo contraindo no topo.'],
      ['leg-press-45-pes-altos', 'Leg Press 45° (Pés mais altos na plataforma)', 'Glúteos / Posterior de Coxa', 3, '10-12', '2m', 'Pés altos recrutam mais glúteo e posterior.'],
      ['mesa-flexora', 'Mesa Flexora', 'Posterior de Coxa', 3, '10-12', '90s'],
      ['cadeira-abdutora', 'Cadeira Abdutora', 'Glúteos', 3, '15', '60s', 'Tronco levemente inclinado para frente.'],
      ['cadeira-extensora', 'Cadeira Extensora', 'Quadríceps', 3, '12-15', '90s'],
      ['panturrilha-leg-press-45', 'Panturrilha no Leg Press 45°', 'Panturrilha', 3, '15', '60s'],
    ]),
    buildWorkout(p, 'a2', 'Treino A2 - Superior', 'Ombros, Costas e Core', [
      ['remada-maquina-unilateral-halter', 'Remada Máquina ou Unilateral com Halter', 'Costas', 3, '10-12', '90s'],
      ['desenvolvimento-ombros-halteres', 'Desenvolvimento de Ombros com Halteres', 'Ombros', 3, '10-12', '90s'],
      ['puxada-alta-supinada', 'Puxada Alta Supinada (Palmas para você)', 'Costas', 3, '10-12', '90s'],
      ['crucifixo-maquina-peck-deck', 'Crucifixo na Máquina (Peck Deck)', 'Peito', 3, '12-15', '60s'],
      ['rosca-alternada-halteres', 'Rosca Alternada com Halteres', 'Bíceps', 3, '12', '60s'],
      ['prancha-isometrica', 'Prancha Isométrica', 'Abdômen', 3, '30-45s', '60s'],
    ]),
    buildWorkout(p, 'b2', 'Treino B2 - Inferior', 'Foco Glúteo Unilateral e Lateral', [
      ['agachamento-bulgaro-halteres', 'Agachamento Búlgaro com Halteres (ou Afundo no Smith)', 'Glúteos / Quadríceps', 3, '8-10 cada perna', '90s', 'Passo ligeiramente longo para focar no glúteo.'],
      ['elevacao-pelvica', 'Elevação Pélvica (Máquina ou Barra)', 'Glúteos', 3, '10-12', '2m'],
      ['cadeira-flexora-sentada', 'Cadeira Flexora (Sentada)', 'Posterior de Coxa', 3, '10-12', '90s'],
      ['gluteo-polia-coice-maquina', 'Glúteo na Polia (Coice no Cabo) ou Máquina de Glúteo', 'Glúteos', 3, '12-15 cada perna', '60s'],
      ['cadeira-abdutora', 'Cadeira Abdutora', 'Glúteos', 3, '15', '60s'],
      ['panturrilha-sentada', 'Panturrilha Sentada (Gêmeos)', 'Panturrilha', 3, '15', '60s'],
    ]),
  ]
}

export function createSeedState(): AppState {
  const igorWorkouts: Workout[] = buildIgorWorkouts()

  const amandaWorkouts: Workout[] = buildAmandaWorkouts()

  return {
    schemaVersion: SCHEMA_VERSION,
    activeProfileId: 'igor',
    updatedAt: new Date().toISOString(),
    profiles: [
      {
        id: 'igor',
        name: 'Igor',
        accent: 'emerald',
        activeWorkoutId: 'igor-treino-a1',
        workouts: igorWorkouts,
        history: [],
      },
      {
        id: 'amanda',
        name: 'Amanda',
        accent: 'rose',
        activeWorkoutId: 'amanda-treino-a1',
        workouts: amandaWorkouts,
        history: [],
      },
    ],
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeExercise(raw: unknown): Exercise | null {
  if (!isRecord(raw)) return null
  if (
    typeof raw.id !== 'string' ||
    typeof raw.name !== 'string' ||
    typeof raw.muscleGroup !== 'string' ||
    typeof raw.sets !== 'number' ||
    !Number.isFinite(raw.sets) ||
    typeof raw.reps !== 'string' ||
    typeof raw.weightKg !== 'number' ||
    !Number.isFinite(raw.weightKg) ||
    typeof raw.completed !== 'boolean'
  ) {
    return null
  }

  const exercise: Exercise = {
    id: raw.id,
    name: raw.name,
    muscleGroup: raw.muscleGroup,
    sets: Math.max(1, Math.round(raw.sets)),
    reps: raw.reps,
    weightKg: Math.max(0, raw.weightKg),
    completed: raw.completed,
  }

  if (typeof raw.gifUrl === 'string' && raw.gifUrl.trim().length > 0) {
    exercise.gifUrl = raw.gifUrl.trim()
  }
  if (typeof raw.tips === 'string' && raw.tips.trim().length > 0) {
    exercise.tips = raw.tips.trim()
  }

  return exercise
}

function normalizeWorkout(raw: unknown): Workout | null {
  if (!isRecord(raw)) return null
  if (
    typeof raw.id !== 'string' ||
    typeof raw.name !== 'string' ||
    !Array.isArray(raw.exercises)
  ) {
    return null
  }

  const exercises: Exercise[] = []
  for (const item of raw.exercises) {
    const normalized = normalizeExercise(item)
    if (!normalized) return null
    exercises.push(normalized)
  }

  const workout: Workout = {
    id: raw.id,
    name: raw.name,
    exercises,
  }

  if (typeof raw.description === 'string' && raw.description.trim().length > 0) {
    workout.description = raw.description.trim()
  }

  return workout
}

function normalizeSnapshot(raw: unknown): WorkoutHistoryExerciseSnapshot | null {
  if (!isRecord(raw)) return null
  if (
    typeof raw.name !== 'string' ||
    typeof raw.muscleGroup !== 'string' ||
    typeof raw.sets !== 'number' ||
    !Number.isFinite(raw.sets) ||
    typeof raw.reps !== 'string' ||
    typeof raw.weightKg !== 'number' ||
    !Number.isFinite(raw.weightKg) ||
    typeof raw.completed !== 'boolean'
  ) {
    return null
  }

  return {
    name: raw.name,
    muscleGroup: raw.muscleGroup,
    sets: raw.sets,
    reps: raw.reps,
    weightKg: raw.weightKg,
    completed: raw.completed,
  }
}

function normalizeHistoryLog(raw: unknown): WorkoutHistoryLog | null {
  if (!isRecord(raw)) return null
  if (
    typeof raw.id !== 'string' ||
    typeof raw.workoutId !== 'string' ||
    typeof raw.workoutName !== 'string' ||
    typeof raw.completedAt !== 'string' ||
    typeof raw.completedExercises !== 'number' ||
    typeof raw.totalExercises !== 'number' ||
    typeof raw.totalVolumeLoadKg !== 'number' ||
    !Array.isArray(raw.exercisesSnapshot)
  ) {
    return null
  }

  const exercisesSnapshot: WorkoutHistoryExerciseSnapshot[] = []
  for (const snap of raw.exercisesSnapshot) {
    const normalized = normalizeSnapshot(snap)
    if (!normalized) return null
    exercisesSnapshot.push(normalized)
  }

  return {
    id: raw.id,
    workoutId: raw.workoutId,
    workoutName: raw.workoutName,
    completedAt: raw.completedAt,
    completedExercises: raw.completedExercises,
    totalExercises: raw.totalExercises,
    totalVolumeLoadKg: raw.totalVolumeLoadKg,
    exercisesSnapshot,
  }
}

function normalizeProfile(raw: unknown): UserProfile | null {
  if (!isRecord(raw)) return null
  if (
    typeof raw.id !== 'string' ||
    typeof raw.name !== 'string' ||
    typeof raw.accent !== 'string' ||
    !VALID_ACCENTS.has(raw.accent as AccentTheme) ||
    !Array.isArray(raw.workouts) ||
    !Array.isArray(raw.history)
  ) {
    return null
  }

  const workouts: Workout[] = []
  for (const w of raw.workouts) {
    const normalized = normalizeWorkout(w)
    if (!normalized) return null
    workouts.push(normalized)
  }

  const history: WorkoutHistoryLog[] = []
  for (const h of raw.history) {
    const normalized = normalizeHistoryLog(h)
    if (!normalized) return null
    history.push(normalized)
  }

  const rawActiveWorkoutId =
    typeof raw.activeWorkoutId === 'string' ? raw.activeWorkoutId : null
  const hasActiveWorkout =
    rawActiveWorkoutId !== null &&
    workouts.some((w) => w.id === rawActiveWorkoutId)

  return {
    id: raw.id,
    name: raw.name,
    accent: raw.accent as AccentTheme,
    activeWorkoutId: hasActiveWorkout
      ? rawActiveWorkoutId
      : (workouts[0]?.id ?? null),
    workouts,
    history,
  }
}

function validateAndNormalizeState(raw: unknown): AppState | null {
  if (!isRecord(raw)) return null
  if (!Array.isArray(raw.profiles) || raw.profiles.length === 0) return null

  const profiles: UserProfile[] = []
  for (const p of raw.profiles) {
    const normalized = normalizeProfile(p)
    if (!normalized) return null
    profiles.push(normalized)
  }

  const requestedActiveProfileId =
    typeof raw.activeProfileId === 'string' ? raw.activeProfileId : ''
  const activeProfile =
    profiles.find((p) => p.id === requestedActiveProfileId) ?? profiles[0]!

  return {
    schemaVersion: SCHEMA_VERSION,
    activeProfileId: activeProfile.id,
    updatedAt:
      typeof raw.updatedAt === 'string'
        ? raw.updatedAt
        : new Date().toISOString(),
    profiles,
  }
}

export function loadCustomBase(): AppState | null {
  if (typeof localStorage === 'undefined') {
    return null
  }

  try {
    const raw = localStorage.getItem(CUSTOM_BASE_STORAGE_KEY)
    if (!raw) return null

    const parsed: unknown = JSON.parse(raw)
    return validateAndNormalizeState(parsed)
  } catch {
    return null
  }
}

export function hasCustomBase(): boolean {
  return loadCustomBase() !== null
}

export function saveCustomBase(state: AppState): boolean {
  if (typeof localStorage === 'undefined') return false

  try {
    const payload: AppState = {
      ...state,
      schemaVersion: SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    }
    localStorage.setItem(CUSTOM_BASE_STORAGE_KEY, JSON.stringify(payload))
    return true
  } catch {
    return false
  }
}

export function clearCustomBase(): void {
  if (typeof localStorage === 'undefined') return

  try {
    localStorage.removeItem(CUSTOM_BASE_STORAGE_KEY)
  } catch {
    // Ignore storage unavailability errors gracefully
  }
}

export function loadState(): AppState {
  if (typeof localStorage === 'undefined') {
    return createSeedState()
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const initial = loadCustomBase() ?? createSeedState()
      saveState(initial)
      return initial
    }

    const parsed: unknown = JSON.parse(raw)
    const normalized = validateAndNormalizeState(parsed)
    if (!normalized) {
      const fallback = loadCustomBase() ?? createSeedState()
      saveState(fallback)
      return fallback
    }

    return normalized
  } catch {
    const fallback = loadCustomBase() ?? createSeedState()
    saveState(fallback)
    return fallback
  }
}

export function saveState(state: AppState): void {
  if (typeof localStorage === 'undefined') return

  try {
    const payload: AppState = {
      ...state,
      schemaVersion: SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore quota or storage unavailability errors gracefully
  }
}

export function exportStateJson(state: AppState): string {
  const payload: AppState = {
    ...state,
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
  }
  return JSON.stringify(payload, null, 2)
}

export function importStateJson(
  raw: string,
): { ok: true; state: AppState } | { ok: false; error: string } {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { ok: false, error: 'Cole um JSON válido antes de importar.' }
  }

  try {
    const parsed: unknown = JSON.parse(trimmed)
    const normalized = validateAndNormalizeState(parsed)
    if (!normalized) {
      return {
        ok: false,
        error:
          'Estrutura JSON inválida. Verifique perfis, treinos e exercícios.',
      }
    }
    return { ok: true, state: normalized }
  } catch {
    return { ok: false, error: 'JSON malformado. Não foi possível ler.' }
  }
}

export function resetStorage(): AppState {
  const next = loadCustomBase() ?? createSeedState()
  saveState(next)
  return next
}

export function resetToFactorySeed(): AppState {
  clearCustomBase()
  const seed = createSeedState()
  saveState(seed)
  return seed
}
