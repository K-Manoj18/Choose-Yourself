<template>
  <div
    v-if="visible"
    class="cyber-notification"
    :class="`cyber-notification--${type}`"
    role="status"
    aria-live="polite"
  >
    <span class="cyber-notification__dot" aria-hidden="true" />
    <span class="flex-1">{{ message }}</span>
    <button
      v-if="closable"
      type="button"
      class="rounded-md px-1 text-lg leading-none text-cyber-muted transition-colors hover:text-cyber-ink"
      aria-label="Close notification"
      @click="emitClose"
    >
      ×
    </button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  type: 'success' | 'info' | 'warning' | 'error'
  message: string
  closable?: boolean
  duration?: number
}>()

const emit = defineEmits<{ close: [] }>()
const visible = ref(true)
let timer: ReturnType<typeof setTimeout> | null = null

function startTimer(ms?: number) {
  if (timer) clearTimeout(timer)
  if (!ms) return
  timer = setTimeout(() => {
    visible.value = false
  }, ms)
}

watch(() => props.duration, (v) => startTimer(v), { immediate: true })

function emitClose() {
  visible.value = false
  if (timer) clearTimeout(timer)
  emit('close')
}

onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>
