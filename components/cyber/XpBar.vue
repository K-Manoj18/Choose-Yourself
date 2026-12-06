<template>
  <div
    class="xp"
    role="progressbar"
    :aria-valuenow="clamped"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-label="label || 'Experience progress'"
  >
    <div v-if="showMeta && xp !== undefined && next !== undefined" class="xp__meta">
      <span class="cyber-eyebrow cyber-eyebrow--muted">XP</span>
      <span class="xp__numbers">{{ xp }} / {{ next }} XP</span>
    </div>
    <div class="xp__track" :class="{ 'xp__track--sm': compact }">
      <div class="xp__fill" :style="{ width: `${clamped}%` }" />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    value?: number
    xp?: number
    next?: number
    label?: string
    compact?: boolean
    showMeta?: boolean
  }>(),
  { value: 0, xp: undefined, next: undefined, label: '', compact: false, showMeta: true }
)

const clamped = computed(() => Math.min(100, Math.max(0, Math.round(props.value || 0))))
</script>
