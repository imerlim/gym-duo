# GymDuo

[![Vue 3](https://img.shields.io/badge/Vue.js-3.x-4FC08D?style=flat-square&logo=vue.js&logoColor=white)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Pinia](https://img.shields.io/badge/Pinia-State_Management-FFD859?style=flat-square&logo=vue.js&logoColor=black)](https://pinia.vuejs.org/)
[![PWA Ready](https://img.shields.io/badge/PWA-Offline_First-5A0FC8?style=flat-square&logo=pwa&logoColor=white)](https://vite-pwa-org.netlify.app/)

**GymDuo** is an offline-first Progressive Web App (PWA) designed for training partners sharing a single mobile device during gym sessions. It eliminates authentication friction and network dependency—solving dead-zone connectivity issues inside weight rooms—while providing instant profile switching, real-time load tracking, and an offline visual exercise catalog.

---

## Key Features

- **Instant Multi-Profile Switching:** Fixed segmented header (`[ Igor | Amanda ]` + custom profiles) with dynamic accent theming (`emerald`, `rose`, `sky`) and isolated workout routines and history per user.
- **Offline-First Architecture:** Zero backend latency. State persists automatically in `localStorage`, while Workbox precaches the application shell and over 1,100 local exercise GIFs for full offline execution.
- **Two-Step Visual Exercise Picker:** Interactive muscle-group selector featuring custom anatomical SVG illustrations split into Upper Body (*Peito, Tríceps, Ombros, Costas, Bíceps, Abdômen, Antebraço*) and Lower Body (*Pernas, Glúteos, Adutor/Abdutor, Panturrilhas*), paired with searchable, animated GIF previews.
- **One-Handed Active Workout Flow:** Inline weight (`kg`) adjustments, completion checkboxes with live progress tracking, Screen Wake Lock API integration to prevent display sleep between sets, and session logging that resets completion states while retaining updated loads.
- **Cross-Platform JSON Portability:** Export and import the complete application state via JSON string, sharing an identical data contract with the companion native Android app (`gym_duo_app` in Flutter).

---

## Tech Stack & Architectural Decisions

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | Vue 3 (`<script setup>`) + TypeScript | Strict compile-time contracts (`workout.ts`, `catalog.ts`) and fine-grained reactivity. |
| **State Management** | Pinia | Centralized store (`useWorkoutStore`) with deep persistence watchers synced to `storageService.ts`. |
| **Styling** | Tailwind CSS v4 | Mobile-first dark UI (`#09090B` surface, `#18181B` cards) with dynamic per-profile accent tokens. |
| **Offline & Caching** | Vite PWA (`vite-plugin-pwa`) | Precache manifest covering static assets and `public/gifs/**/*.gif` for zero-network operation. |
| **Native Web APIs** | Screen Wake Lock API | Keeps the screen awake automatically while on the active workout tab, releasing on tab switch. |

---

## Project Structure

```text
gym-duo/
├── public/
│   └── gifs/                  # Local exercise animations grouped by muscle category
├── src/
│   ├── components/
│   │   ├── ExercisePickerModal.vue   # Two-step muscle & exercise catalog modal
│   │   ├── GifPreviewModal.vue       # Loop GIF modal with execution cues
│   │   └── MuscleAnatomyIcon.vue     # Vector anatomical muscle group illustrations
│   ├── data/
│   │   └── exerciseCatalog.json      # Curated offline exercise metadata & GIF paths
│   ├── services/
│   │   └── storageService.ts         # localStorage I/O, JSON import/export, and default seed
│   ├── stores/
│   │   └── useWorkoutStore.ts        # Pinia state actions and persistence watchers
│   ├── types/
│   │   ├── catalog.ts                # Catalog & muscle category interfaces
│   │   └── workout.ts                # Core AppState, UserProfile, Workout & Exercise schemas
│   └── App.vue                       # Main layout, profile switcher, tabs, and Wake Lock hook
├── vite.config.ts             # Vite & Workbox PWA precache configuration
└── package.json