<template>
  <section class="cyber-panel p-5" aria-label="Achievements">
    <div class="flex items-center justify-between gap-2">
      <span class="cyber-eyebrow">Achievements</span>
      <span class="cyber-chip cyber-chip--muted">{{ unlockedCount }}/{{ items.length }}</span>
    </div>

    <div :class="wide ? 'mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3' : 'mt-4 space-y-2.5'">
      <div
        v-for="a in items"
        :key="a.id"
        class="achievement"
        :class="a.unlocked ? 'achievement--unlocked' : 'achievement--locked'"
        :aria-label="`${a.title}: ${a.unlocked ? 'unlocked' : 'locked'}. ${a.description}`"
      >
        <span class="achievement__icon" aria-hidden="true">{{ a.icon }}</span>
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <p class="truncate font-display text-sm font-semibold text-cyber-ink">{{ a.title }}</p>
            <span class="shrink-0 font-mono-ui text-xs font-medium text-dim">{{ a.progress }}/{{ a.goal }}</span>
          </div>
          <p class="mt-0.5 text-xs leading-snug text-muted">{{ a.description }}</p>
          <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-cyber-panel-2">
            <div
              class="h-full rounded-full transition-all duration-700"
              :class="a.unlocked ? 'bg-gradient-to-r from-cyber-primary to-cyber-cyan' : 'bg-cyber-primary/45'"
              :style="{ width: `${pct(a)}%` }"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Achievement } from '~/utils/progression'

const props = withDefaults(defineProps<{ items: Achievement[]; wide?: boolean }>(), { wide: false })

const unlockedCount = computed(() => props.items.filter((a) => a.unlocked).length)

function pct(a: Achievement) {
  return a.goal > 0 ? Math.min(100, Math.round((a.progress / a.goal) * 100)) : 0
}
</script>
