<template>
  <div
    v-if="streak && milestones.includes(streak)"
    class="cyber-panel cyber-panel--glow animate-pop-in p-5 text-center"
    role="status"
    aria-live="polite"
  >
    <div class="mx-auto grid h-12 w-12 place-items-center rounded-full border border-cyber-warning/40 bg-cyber-warning/10 text-2xl text-cyber-warning" aria-hidden="true">
      ✦
    </div>
    <p class="cyber-eyebrow mt-3 !text-cyber-warning">Streak milestone</p>
    <p class="mt-1 font-display text-2xl font-semibold">{{ streak }} days</p>
    <p class="mt-1 text-sm text-muted">Small actions. Lasting progress. Keep choosing yourself.</p>
    <button type="button" class="cyber-button cyber-button--secondary cyber-button--sm mt-3" @click="$emit('close')">Continue</button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ streak: number }>()
defineEmits<{ close: [] }>()
const milestones = [7, 30, 100]
</script>
