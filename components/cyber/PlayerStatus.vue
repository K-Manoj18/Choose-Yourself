<template>
  <section class="hero-studio-card p-5 sm:p-6" aria-label="Player status">
    <!-- Top row: Avatar + Greeting + Crisp XP Readout -->
    <div class="flex items-center justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3.5">
        <div class="player-avatar" aria-hidden="true">
          {{ initials }}
          <span class="player-avatar__level">{{ player.level }}</span>
        </div>
        <div class="min-w-0">
          <p class="text-xs font-medium text-cyber-muted">Welcome back</p>
          <p class="truncate font-display text-xl font-bold text-cyber-ink sm:text-2xl">{{ displayName }}</p>
        </div>
      </div>

      <div class="shrink-0 rounded-lg border border-cyber-line bg-cyber-panel-2 px-3 py-1.5 font-mono-ui text-xs font-semibold text-cyber-ink sm:text-sm">
        {{ player.xp.toLocaleString() }} <span class="text-cyber-primary">XP</span>
      </div>
    </div>

    <!-- Compact Metrics Strip -->
    <div class="mt-4 flex flex-wrap items-center gap-2">
      <span class="inline-flex items-center gap-1.5 rounded-lg border border-cyber-line bg-cyber-panel-2 px-2.5 py-1 text-xs font-medium text-cyber-ink">
        <span class="h-1.5 w-1.5 rounded-full bg-cyber-primary" aria-hidden="true" />
        {{ player.rank }}
      </span>
      <span class="inline-flex items-center gap-1.5 rounded-lg border border-[#EAB308]/45 bg-[#1F150C] px-2.5 py-1 font-mono-ui text-xs font-medium text-[#FACC15] dark:border-[#FACC15]/40 dark:bg-[#FACC15]/15">
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 22c4.4 0 8-3.4 8-7.6 0-2.4-1.2-4.4-3.2-6.1-2.3-1.9-4-4.4-4.4-7.3-.2-1.1-1.6-1.5-2.3-.6-2.3 2.7-2.9 5.2-1.6 7.9-1.5-.3-2.5-1.2-3.1-2.6-.5-1.1-2-1.2-2.6-.1A9.4 9.4 0 0 0 4 14.4C4 18.6 7.6 22 12 22Z" />
        </svg>
        {{ currentStreak }}d streak
      </span>
      <span class="inline-flex items-center gap-1.5 rounded-lg border border-cyber-line bg-cyber-panel-2 px-2.5 py-1 font-mono-ui text-xs font-medium text-cyber-muted">
        Best {{ longestStreak }}d
      </span>
    </div>

    <!-- Nested Level Progress Module -->
    <div class="hero-studio-subcard mt-4 p-4">
      <div class="flex items-center justify-between gap-4">
        <div class="min-w-0 flex-1 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <p class="font-display text-sm font-bold text-cyber-ink sm:text-base">
              Level {{ player.level }} progression
            </p>
            <span class="font-mono-ui text-xs text-cyber-ink">
              {{ completedToday }}/{{ scheduledToday }} today
            </span>
          </div>
          <div class="h-2 w-full overflow-hidden rounded-full bg-[var(--cyber-track-bg)]">
            <div
              class="h-full rounded-full bg-gradient-to-r from-cyber-primary to-cyber-cyan transition-all duration-700"
              :style="{ width: `${Math.min(100, Math.max(4, player.progressPercent))}%` }"
            />
          </div>
          <div class="flex items-center justify-between font-mono-ui text-[0.7rem] text-cyber-muted">
            <span>{{ player.xpIntoLevel }} / {{ player.xpForNextLevel }} XP</span>
            <span>{{ player.xpToNextLevel.toLocaleString() }} XP to Lv.{{ player.level + 1 }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { PlayerProgress } from '~/utils/progression'

const props = withDefaults(
  defineProps<{
    player: PlayerProgress
    currentStreak: number
    longestStreak: number
    completedToday: number
    scheduledToday: number
    email?: string | null
  }>(),
  { email: null }
)

const displayName = computed(() => {
  const email = props.email || ''
  const handle = email.split('@')[0]
  if (!handle) return 'Explorer'
  return handle
    .replace(/[._-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
})

const initials = computed(() => {
  const parts = displayName.value.split(' ').filter(Boolean)
  if (parts.length === 0) return 'CY'
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase()
})
</script>
