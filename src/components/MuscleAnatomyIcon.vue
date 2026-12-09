<script setup lang="ts">
import { computed } from 'vue'
import type { MuscleGroupName } from '../types/catalog'

const props = defineProps<{
  muscle: MuscleGroupName
  selected?: boolean
}>()

const isBackView = computed(
  () =>
    props.muscle === 'Costas' ||
    props.muscle === 'Tríceps' ||
    props.muscle === 'Glúteos' ||
    props.muscle === 'Panturrilhas',
)

const isLowerBody = computed(
  () =>
    props.muscle === 'Pernas' ||
    props.muscle === 'Glúteos' ||
    props.muscle === 'Adutor/Abdutor' ||
    props.muscle === 'Panturrilhas',
)

const highlightClass = computed(() =>
  props.selected ? 'fill-current opacity-100' : 'fill-current opacity-85',
)
</script>

<template>
  <svg
    viewBox="0 0 64 64"
    class="h-12 w-12 shrink-0"
    aria-hidden="true"
  >
    <template v-if="!isLowerBody">
      <!-- Upper body silhouette -->
      <circle cx="32" cy="10" r="5.5" class="fill-zinc-700/70" />
      <path
        d="M21 18 C21 16 43 16 43 18 L46 25 L52 44 L47 45 L42 29 L40 54 L24 54 L22 29 L17 45 L12 44 L18 25 Z"
        class="fill-zinc-800 stroke-zinc-600/80"
        stroke-width="1.2"
        stroke-linejoin="round"
      />

      <!-- Peito -->
      <g v-if="muscle === 'Peito'" :class="highlightClass">
        <path d="M23 20 Q27.5 19 31.5 21 L31.5 29 Q26 30 22.5 26.5 Z" />
        <path d="M41 20 Q36.5 19 32.5 21 L32.5 29 Q38 30 41.5 26.5 Z" />
      </g>

      <!-- Ombros -->
      <g v-else-if="muscle === 'Ombros'" :class="highlightClass">
        <ellipse cx="19.5" cy="21" rx="4.2" ry="3.8" transform="rotate(-18 19.5 21)" />
        <ellipse cx="44.5" cy="21" rx="4.2" ry="3.8" transform="rotate(18 44.5 21)" />
      </g>

      <!-- Bíceps -->
      <g v-else-if="muscle === 'Bíceps'" :class="highlightClass">
        <ellipse cx="17.5" cy="30.5" rx="2.6" ry="5.2" transform="rotate(14 17.5 30.5)" />
        <ellipse cx="46.5" cy="30.5" rx="2.6" ry="5.2" transform="rotate(-14 46.5 30.5)" />
      </g>

      <!-- Tríceps (back) -->
      <g v-else-if="muscle === 'Tríceps'" :class="highlightClass">
        <path d="M16 25 L20 26 L18 36 L14.5 34.5 Z" />
        <path d="M48 25 L44 26 L46 36 L49.5 34.5 Z" />
      </g>

      <!-- Antebraço -->
      <g v-else-if="muscle === 'Antebraço'" :class="highlightClass">
        <path d="M14.5 35.5 L18.2 36.5 L16 45 L12.5 44 Z" />
        <path d="M49.5 35.5 L45.8 36.5 L48 45 L51.5 44 Z" />
      </g>

      <!-- Abdômen -->
      <g v-else-if="muscle === 'Abdômen'" :class="highlightClass">
        <rect x="26.5" y="30" width="4.8" height="4.5" rx="1.2" />
        <rect x="32.7" y="30" width="4.8" height="4.5" rx="1.2" />
        <rect x="26.5" y="35.8" width="4.8" height="4.5" rx="1.2" />
        <rect x="32.7" y="35.8" width="4.8" height="4.5" rx="1.2" />
        <rect x="27" y="41.6" width="4.3" height="5" rx="1.2" />
        <rect x="32.7" y="41.6" width="4.3" height="5" rx="1.2" />
      </g>

      <!-- Costas (back) -->
      <g v-else-if="muscle === 'Costas' && isBackView" :class="highlightClass">
        <path d="M23 19 L32 23 L41 19 L40 34 L32 39 L24 34 Z" />
      </g>
    </template>

    <template v-else>
      <!-- Lower body silhouette -->
      <path
        d="M20 8 L44 8 L46 21 L42 38 L41 57 L35 57 L33.5 38 L32 24 L30.5 38 L29 57 L23 57 L22 38 L18 21 Z"
        class="fill-zinc-800 stroke-zinc-600/80"
        stroke-width="1.2"
        stroke-linejoin="round"
      />

      <!-- Pernas (Quadríceps / Posterior) -->
      <g v-if="muscle === 'Pernas'" :class="highlightClass">
        <path d="M20.5 18 L29.5 19 L29 36 L22.5 36 Z" />
        <path d="M43.5 18 L34.5 19 L35 36 L41.5 36 Z" />
      </g>

      <!-- Glúteos -->
      <g v-else-if="muscle === 'Glúteos'" :class="highlightClass">
        <path d="M20 11 Q26 10 31.5 13 L31.5 23 Q24 24.5 19.5 19 Z" />
        <path d="M44 11 Q38 10 32.5 13 L32.5 23 Q40 24.5 44.5 19 Z" />
      </g>

      <!-- Adutor/Abdutor -->
      <g v-else-if="muscle === 'Adutor/Abdutor'" :class="highlightClass">
        <path d="M26.5 18 L31 19 L29.5 32 L26 30 Z" />
        <path d="M37.5 18 L33 19 L34.5 32 L38 30 Z" />
        <path d="M18.5 17 L21.5 18 L22 28 L19 26 Z" />
        <path d="M45.5 17 L42.5 18 L42 28 L45 26 Z" />
      </g>

      <!-- Panturrilhas -->
      <g v-else-if="muscle === 'Panturrilhas'" :class="highlightClass">
        <ellipse cx="26" cy="46" rx="3.4" ry="7" />
        <ellipse cx="38" cy="46" rx="3.4" ry="7" />
      </g>
    </template>
  </svg>
</template>
