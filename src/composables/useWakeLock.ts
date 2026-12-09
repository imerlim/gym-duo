import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

export function useWakeLock(enabled: Ref<boolean>) {
  const isSupported = ref<boolean>(
    typeof navigator !== 'undefined' && 'wakeLock' in navigator,
  )
  const isActive = ref<boolean>(false)

  let sentinel: WakeLockSentinel | null = null

  async function requestLock(): Promise<void> {
    if (
      !isSupported.value ||
      !enabled.value ||
      typeof document === 'undefined' ||
      document.visibilityState !== 'visible' ||
      sentinel !== null
    ) {
      return
    }

    try {
      const lock = await navigator.wakeLock.request('screen')
      sentinel = lock
      isActive.value = true
      lock.addEventListener('release', () => {
        if (sentinel === lock) {
          sentinel = null
          isActive.value = false
        }
      })
    } catch {
      sentinel = null
      isActive.value = false
    }
  }

  async function releaseLock(): Promise<void> {
    if (!sentinel) {
      isActive.value = false
      return
    }

    const current = sentinel
    sentinel = null
    isActive.value = false

    try {
      await current.release()
    } catch {
      // Ignore release errors when document is already inactive
    }
  }

  function handleVisibilityChange(): void {
    if (document.visibilityState === 'visible' && enabled.value) {
      void requestLock()
    } else if (document.visibilityState !== 'visible') {
      void releaseLock()
    }
  }

  watch(
    enabled,
    (active) => {
      if (active) {
        void requestLock()
      } else {
        void releaseLock()
      }
    },
    { immediate: true },
  )

  onMounted(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange)
    if (enabled.value) {
      void requestLock()
    }
  })

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
    void releaseLock()
  })

  return {
    isSupported,
    isActive,
  }
}
