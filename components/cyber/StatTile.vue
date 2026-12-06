<template>
  <div class="stat-tile" :class="accentClass">
    <div class="flex items-start justify-between gap-2">
      <div>
        <p class="stat-tile__value">{{ value }}</p>
        <p class="stat-tile__label">{{ label }}</p>
      </div>
      <span v-if="icon" class="text-base opacity-70" aria-hidden="true">{{ icon }}</span>
    </div>
    <p v-if="hint" class="mt-1.5 text-[0.68rem] leading-snug text-dim">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label: string
    value: string | number
    hint?: string
    icon?: string
    accent?: 'default' | 'cyan' | 'success' | 'warning' | 'danger'
  }>(),
  { hint: '', icon: '', accent: 'default' }
)

const accentClass = computed(() => (props.accent === 'default' ? '' : `stat-tile--${props.accent}`))
</script>
