<script setup lang="ts">
import { ArrowLeft, Check, Dumbbell, Plus, Search, SlidersHorizontal, X } from 'lucide-vue-next'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import rawCatalog from '../data/exerciseCatalog.json'
import type { AddExerciseInput } from '../stores/useWorkoutStore'
import type { CatalogExercise, MuscleCategoryMeta, MuscleGroupName } from '../types/catalog'
import type { AccentTheme } from '../types/workout'
import MuscleAnatomyIcon from './MuscleAnatomyIcon.vue'

const props = defineProps<{
  open: boolean
  accent: AccentTheme
  workoutName?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'add', input: AddExerciseInput): void
}>()

const UPPER_MUSCLES: MuscleCategoryMeta[] = [
  { name: 'Peito', slug: 'peito', region: 'upper' },
  { name: 'Tríceps', slug: 'triceps', region: 'upper' },
  { name: 'Ombros', slug: 'ombros', region: 'upper' },
  { name: 'Costas', slug: 'costas', region: 'upper' },
  { name: 'Bíceps', slug: 'biceps', region: 'upper' },
  { name: 'Abdômen', slug: 'abdomen', region: 'upper' },
  { name: 'Antebraço', slug: 'antebraco', region: 'upper' },
]

const LOWER_MUSCLES: MuscleCategoryMeta[] = [
  { name: 'Pernas', slug: 'pernas', region: 'lower' },
  { name: 'Glúteos', slug: 'gluteos', region: 'lower' },
  { name: 'Adutor/Abdutor', slug: 'adutor-abdutor', region: 'lower' },
  { name: 'Panturrilhas', slug: 'panturrilhas', region: 'lower' },
]

const ACCENT_CLASSES: Record<
  AccentTheme,
  {
    text: string
    buttonBg: string
    cardActive: string
    badge: string
    chip: string
  }
> = {
  emerald: {
    text: 'text-emerald-400',
    buttonBg: 'bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-zinc-950',
    cardActive: 'border-emerald-500/70 bg-emerald-500/10 text-emerald-300',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    chip: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  },
  rose: {
    text: 'text-rose-400',
    buttonBg: 'bg-rose-500 hover:bg-rose-400 active:bg-rose-600 text-zinc-950',
    cardActive: 'border-rose-500/70 bg-rose-500/10 text-rose-300',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    chip: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  },
  sky: {
    text: 'text-sky-400',
    buttonBg: 'bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-zinc-950',
    cardActive: 'border-sky-500/70 bg-sky-500/10 text-sky-300',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    chip: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  },
  amber: {
    text: 'text-amber-400',
    buttonBg: 'bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-zinc-950',
    cardActive: 'border-amber-500/70 bg-amber-500/10 text-amber-300',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    chip: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  },
}

const catalog = rawCatalog as CatalogExercise[]

const PAGE_SIZE = 30

const step = ref<'muscles' | 'exercises'>('muscles')
const selectedMuscles = ref<Set<MuscleGroupName>>(new Set())
const searchQuery = ref('')
const visibleLimit = ref(PAGE_SIZE)
const configuringId = ref<string | null>(null)
const draftSets = ref(3)
const draftReps = ref('10-12')
const draftWeightKg = ref(0)
const recentlyAddedIds = ref<Set<string>>(new Set())

const accentStyle = computed(() => ACCENT_CLASSES[props.accent])

const muscleCounts = computed(() => {
  const counts = new Map<MuscleGroupName, number>()
  for (const ex of catalog) {
    counts.set(ex.muscleGroup, (counts.get(ex.muscleGroup) ?? 0) + 1)
  }
  return counts
})

const selectedMatchCount = computed(() => {
  if (selectedMuscles.value.size === 0) return 0
  let total = 0
  for (const muscle of selectedMuscles.value) {
    total += muscleCounts.value.get(muscle) ?? 0
  }
  return total
})

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

const filteredExercises = computed(() => {
  const activeMuscles = selectedMuscles.value
  if (activeMuscles.size === 0) return []

  const q = normalizeText(searchQuery.value)
  return catalog.filter((ex) => {
    if (!activeMuscles.has(ex.muscleGroup)) return false
    if (!q) return true
    return (
      normalizeText(ex.name).includes(q) ||
      normalizeText(ex.equipment).includes(q) ||
      normalizeText(ex.muscleGroup).includes(q)
    )
  })
})

const visibleExercises = computed(() =>
  filteredExercises.value.slice(0, visibleLimit.value),
)

const hasMore = computed(
  () => visibleExercises.value.length < filteredExercises.value.length,
)

function toggleMuscle(muscle: MuscleGroupName): void {
  const next = new Set(selectedMuscles.value)
  if (next.has(muscle)) {
    next.delete(muscle)
  } else {
    next.add(muscle)
  }
  selectedMuscles.value = next
}

function clearMuscles(): void {
  selectedMuscles.value = new Set()
}

function applyMuscles(): void {
  if (selectedMuscles.value.size === 0) return
  visibleLimit.value = PAGE_SIZE
  configuringId.value = null
  step.value = 'exercises'
}

function backToMuscles(): void {
  step.value = 'muscles'
  configuringId.value = null
}

function toggleConfigure(exerciseId: string): void {
  if (configuringId.value === exerciseId) {
    configuringId.value = null
    return
  }
  configuringId.value = exerciseId
  draftSets.value = 3
  draftReps.value = '10-12'
  draftWeightKg.value = 0
}

function addExerciseToWorkout(item: CatalogExercise): void {
  const isConfiguring = configuringId.value === item.id
  emit('add', {
    name: item.name,
    muscleGroup: item.muscleGroup,
    sets: isConfiguring ? draftSets.value : 3,
    reps: isConfiguring ? draftReps.value : '10-12',
    weightKg: isConfiguring ? draftWeightKg.value : 0,
    gifUrl: item.gifUrl,
  })

  const nextAdded = new Set(recentlyAddedIds.value)
  nextAdded.add(item.id)
  recentlyAddedIds.value = nextAdded
  configuringId.value = null

  window.setTimeout(() => {
    const updated = new Set(recentlyAddedIds.value)
    updated.delete(item.id)
    recentlyAddedIds.value = updated
  }, 1500)
}

watch(searchQuery, () => {
  visibleLimit.value = PAGE_SIZE
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      step.value = selectedMuscles.value.size > 0 ? 'exercises' : 'muscles'
      visibleLimit.value = PAGE_SIZE
      configuringId.value = null
    }
  },
)

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && props.open) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Selecionar exercício"
      @click.self="emit('close')"
    >
      <div
        class="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-zinc-800 bg-zinc-900 shadow-2xl sm:rounded-2xl"
      >
        <!-- Header -->
        <header class="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3.5">
          <div class="flex min-w-0 items-center gap-2.5">
            <button
              v-if="step === 'exercises'"
              type="button"
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100"
              aria-label="Voltar para músculos"
              @click="backToMuscles"
            >
              <ArrowLeft class="h-4 w-4" />
            </button>
            <div class="min-w-0">
              <h2 class="truncate text-base font-bold text-zinc-100">
                {{ step === 'muscles' ? 'Selecionar músculos' : 'Catálogo de exercícios' }}
              </h2>
              <p v-if="workoutName" class="truncate text-[11px] text-zinc-400">
                Adicionar em {{ workoutName }}
              </p>
            </div>
          </div>

          <button
            type="button"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
            aria-label="Fechar seletor"
            @click="emit('close')"
          >
            <X class="h-4 w-4" />
          </button>
        </header>

        <!-- STEP 1: Muscle Selection -->
        <template v-if="step === 'muscles'">
          <div class="flex-1 space-y-5 overflow-y-auto p-4">
            <div class="flex items-center justify-between">
              <p class="text-xs text-zinc-400">
                Toque em um ou mais grupos musculares.
              </p>
              <button
                v-if="selectedMuscles.size > 0"
                type="button"
                class="text-xs font-medium text-zinc-400 underline-offset-2 hover:text-zinc-200 hover:underline"
                @click="clearMuscles"
              >
                Limpar ({{ selectedMuscles.size }})
              </button>
            </div>

            <!-- Superiores -->
            <section class="space-y-2.5">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Superiores
              </h3>
              <div class="grid grid-cols-3 gap-2">
                <button
                  v-for="item in UPPER_MUSCLES"
                  :key="item.slug"
                  type="button"
                  class="relative flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center transition active:scale-[0.98]"
                  :class="
                    selectedMuscles.has(item.name)
                      ? accentStyle.cardActive
                      : 'border-zinc-800 bg-zinc-950/70 text-zinc-300 hover:border-zinc-700'
                  "
                  @click="toggleMuscle(item.name)"
                >
                  <span
                    v-if="selectedMuscles.has(item.name)"
                    class="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-950/80"
                  >
                    <Check class="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                  <MuscleAnatomyIcon
                    :muscle="item.name"
                    :selected="selectedMuscles.has(item.name)"
                  />
                  <span class="text-xs font-semibold leading-tight">{{ item.name }}</span>
                  <span class="text-[10px] text-zinc-500">
                    {{ muscleCounts.get(item.name) ?? 0 }}
                  </span>
                </button>
              </div>
            </section>

            <!-- Inferiores -->
            <section class="space-y-2.5">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Inferiores
              </h3>
              <div class="grid grid-cols-2 gap-2">
                <button
                  v-for="item in LOWER_MUSCLES"
                  :key="item.slug"
                  type="button"
                  class="relative flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition active:scale-[0.98]"
                  :class="
                    selectedMuscles.has(item.name)
                      ? accentStyle.cardActive
                      : 'border-zinc-800 bg-zinc-950/70 text-zinc-300 hover:border-zinc-700'
                  "
                  @click="toggleMuscle(item.name)"
                >
                  <span
                    v-if="selectedMuscles.has(item.name)"
                    class="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-950/80"
                  >
                    <Check class="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                  <MuscleAnatomyIcon
                    :muscle="item.name"
                    :selected="selectedMuscles.has(item.name)"
                  />
                  <span class="text-xs font-semibold leading-tight">{{ item.name }}</span>
                  <span class="text-[10px] text-zinc-500">
                    {{ muscleCounts.get(item.name) ?? 0 }} exercícios
                  </span>
                </button>
              </div>
            </section>
          </div>

          <footer class="border-t border-zinc-800 bg-zinc-900/95 p-4">
            <button
              type="button"
              :disabled="selectedMuscles.size === 0"
              class="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
              :class="selectedMuscles.size > 0 ? accentStyle.buttonBg : ''"
              @click="applyMuscles"
            >
              <span>
                {{
                  selectedMuscles.size > 0
                    ? `Aplicar (${selectedMatchCount} exercícios)`
                    : 'Selecione ao menos 1 músculo'
                }}
              </span>
            </button>
          </footer>
        </template>

        <!-- STEP 2: Filtered Exercise List -->
        <template v-else>
          <div class="space-y-2.5 border-b border-zinc-800 bg-zinc-900/95 px-4 py-3">
            <div class="flex items-center gap-2">
              <div class="relative min-w-0 flex-1">
                <Search
                  class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500"
                />
                <input
                  v-model="searchQuery"
                  type="search"
                  placeholder="Buscar exercício ou equipamento..."
                  class="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none"
                />
              </div>

              <button
                type="button"
                class="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:border-zinc-600"
                @click="backToMuscles"
              >
                <SlidersHorizontal class="h-3.5 w-3.5" :class="accentStyle.text" />
                <span>Editar músculos</span>
              </button>
            </div>

            <div class="flex flex-wrap items-center gap-1.5">
              <span
                v-for="muscle in selectedMuscles"
                :key="muscle"
                class="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                :class="accentStyle.chip"
              >
                {{ muscle }}
              </span>
              <span class="ml-auto text-[11px] text-zinc-500">
                {{ filteredExercises.length }} encontrado(s)
              </span>
            </div>
          </div>

          <div class="flex-1 space-y-2.5 overflow-y-auto p-4">
            <div
              v-if="filteredExercises.length === 0"
              class="rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/40 p-8 text-center"
            >
              <Dumbbell class="mx-auto h-7 w-7 text-zinc-600" />
              <p class="mt-2 text-sm font-medium text-zinc-300">Nenhum exercício encontrado</p>
              <p class="mt-1 text-xs text-zinc-500">
                Tente limpar a busca ou selecionar outros músculos.
              </p>
            </div>

            <article
              v-for="item in visibleExercises"
              :key="item.id"
              class="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-2.5"
            >
              <div class="flex items-center gap-3">
                <div
                  class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-white p-1"
                >
                  <img
                    :src="item.gifUrl"
                    :alt="item.name"
                    loading="lazy"
                    class="h-full w-full object-contain"
                  />
                </div>

                <div class="min-w-0 flex-1">
                  <h3 class="line-clamp-2 text-sm font-semibold leading-snug text-zinc-100">
                    {{ item.name }}
                  </h3>
                  <div class="mt-1 flex flex-wrap items-center gap-1.5">
                    <span
                      class="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium"
                      :class="accentStyle.badge"
                    >
                      {{ item.muscleGroup }}
                    </span>
                    <span class="text-[11px] text-zinc-500">{{ item.equipment }}</span>
                  </div>
                </div>

                <div class="flex shrink-0 flex-col gap-1.5">
                  <button
                    type="button"
                    class="inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition active:scale-95"
                    :class="
                      recentlyAddedIds.has(item.id)
                        ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                        : accentStyle.buttonBg
                    "
                    @click="addExerciseToWorkout(item)"
                  >
                    <Check v-if="recentlyAddedIds.has(item.id)" class="h-3.5 w-3.5" />
                    <Plus v-else class="h-3.5 w-3.5" />
                    <span>{{ recentlyAddedIds.has(item.id) ? 'Adicionado' : 'Adicionar' }}</span>
                  </button>

                  <button
                    type="button"
                    class="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-[10px] font-medium text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
                    @click="toggleConfigure(item.id)"
                  >
                    {{ configuringId === item.id ? 'Fechar ajuste' : 'Ajustar' }}
                  </button>
                </div>
              </div>

              <!-- Optional Inline Sets/Reps/Weight Config -->
              <div
                v-if="configuringId === item.id"
                class="mt-2.5 grid grid-cols-3 gap-2 border-t border-zinc-800/80 pt-2.5"
              >
                <div>
                  <label class="mb-1 block text-[10px] text-zinc-400">Séries</label>
                  <input
                    v-model.number="draftSets"
                    type="number"
                    min="1"
                    max="20"
                    class="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-100 focus:border-zinc-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label class="mb-1 block text-[10px] text-zinc-400">Reps</label>
                  <input
                    v-model="draftReps"
                    type="text"
                    placeholder="10-12"
                    class="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-100 focus:border-zinc-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label class="mb-1 block text-[10px] text-zinc-400">Carga (kg)</label>
                  <input
                    v-model.number="draftWeightKg"
                    type="number"
                    inputmode="decimal"
                    min="0"
                    step="0.5"
                    class="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-100 focus:border-zinc-600 focus:outline-none"
                  />
                </div>
              </div>
            </article>

            <button
              v-if="hasMore"
              type="button"
              class="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100"
              @click="visibleLimit += PAGE_SIZE"
            >
              Carregar mais ({{ filteredExercises.length - visibleExercises.length }} restantes)
            </button>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>
