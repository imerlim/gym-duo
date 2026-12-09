<script setup lang="ts">
import { Dumbbell, Film, Info, X } from 'lucide-vue-next'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { AccentTheme, Exercise } from '../types/workout'

const props = defineProps<{
  exercise: Exercise | null
  accent: AccentTheme
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const imageError = ref(false)

const ACCENT_CLASSES: Record<
  AccentTheme,
  {
    badge: string
    tipBox: string
    icon: string
  }
> = {
  emerald: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    tipBox: 'bg-emerald-950/30 border-emerald-500/30 text-emerald-100',
    icon: 'text-emerald-400',
  },
  rose: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    tipBox: 'bg-rose-950/30 border-rose-500/30 text-rose-100',
    icon: 'text-rose-400',
  },
  sky: {
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    tipBox: 'bg-sky-950/30 border-sky-500/30 text-sky-100',
    icon: 'text-sky-400',
  },
  amber: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    tipBox: 'bg-amber-950/30 border-amber-500/30 text-amber-100',
    icon: 'text-amber-400',
  },
}

const accentStyle = computed(() => ACCENT_CLASSES[props.accent])

watch(
  () => props.exercise?.id,
  () => {
    imageError.value = false
  },
)

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && props.exercise) {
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
      v-if="exercise"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      :aria-label="`Prévia de ${exercise.name}`"
      @click.self="emit('close')"
    >
      <div
        class="w-full max-w-sm overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
      >
        <div class="flex items-start justify-between gap-3 border-b border-zinc-800 p-4">
          <div class="min-w-0">
            <span
              class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
              :class="accentStyle.badge"
            >
              {{ exercise.muscleGroup }}
            </span>
            <h3 class="mt-1.5 truncate text-lg font-semibold text-zinc-100">
              {{ exercise.name }}
            </h3>
          </div>

          <button
            type="button"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
            aria-label="Fechar prévia"
            @click="emit('close')"
          >
            <X class="h-4 w-4" />
          </button>
        </div>

        <div class="space-y-4 p-4">
          <div
            class="flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950"
          >
            <img
              v-if="exercise.gifUrl && !imageError"
              :src="exercise.gifUrl"
              :alt="exercise.name"
              class="h-full w-full object-contain"
              @error="imageError = true"
            />
            <div v-else class="flex flex-col items-center justify-center px-6 text-center">
              <div
                class="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900"
              >
                <Film v-if="exercise.gifUrl" class="h-6 w-6 text-zinc-400" />
                <Dumbbell v-else class="h-6 w-6" :class="accentStyle.icon" />
              </div>
              <p class="text-sm font-medium text-zinc-300">
                {{ exercise.gifUrl ? 'Prévia GIF não encontrada' : 'Sem GIF cadastrado' }}
              </p>
              <p
                v-if="exercise.gifUrl?.startsWith('/gifs/')"
                class="mt-1 break-all text-xs text-zinc-500"
              >
                Adicione o arquivo em <code class="text-zinc-400">public{{ exercise.gifUrl }}</code>
              </p>
              <p v-else class="mt-1 text-xs text-zinc-500">
                Você pode informar um arquivo em <code class="text-zinc-400">/gifs/</code> ou URL externa.
              </p>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2">
            <div class="rounded-xl border border-zinc-800 bg-zinc-950/70 p-2.5 text-center">
              <p class="text-[11px] uppercase tracking-wider text-zinc-500">Séries</p>
              <p class="mt-0.5 text-base font-semibold text-zinc-100">{{ exercise.sets }}</p>
            </div>
            <div class="rounded-xl border border-zinc-800 bg-zinc-950/70 p-2.5 text-center">
              <p class="text-[11px] uppercase tracking-wider text-zinc-500">Reps</p>
              <p class="mt-0.5 text-base font-semibold text-zinc-100">{{ exercise.reps }}</p>
            </div>
            <div class="rounded-xl border border-zinc-800 bg-zinc-950/70 p-2.5 text-center">
              <p class="text-[11px] uppercase tracking-wider text-zinc-500">Carga</p>
              <p class="mt-0.5 text-base font-semibold text-zinc-100">{{ exercise.weightKg }} kg</p>
            </div>
          </div>

          <div
            v-if="exercise.tips"
            class="flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed"
            :class="accentStyle.tipBox"
          >
            <Info class="mt-0.5 h-4 w-4 shrink-0" :class="accentStyle.icon" />
            <p>{{ exercise.tips }}</p>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
