<template>
  <section class="hero-violet-card p-5 sm:p-6" aria-label="Player status">
    <!-- Top row: Avatar + Greeting + White XP Pill (Screen 1 style) -->
    <div class="flex items-center justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3.5">
        <div class="player-avatar" aria-hidden="true">
          {{ initials }}
          <span class="player-avatar__level">{{ player.level }}</span>
        </div>
        <div class="min-w-0">
          <p class="text-xs font-medium text-white/80">Hello,</p>
          <p class="truncate font-display text-xl font-bold text-white sm:text-2xl">{{ displayName }}</p>
        </div>
      </div>

      <div class="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#1a1833] shadow-md sm:text-sm">
        {{ player.xp.toLocaleString() }} <span class="font-medium text-[#676484]">XP</span>
      </div>
    </div>

    <!-- Pill tags row (matching Screen 1 translucent pills with colored dots) -->
    <div class="mt-4 flex flex-wrap items-center gap-2">
      <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
        <span class="h-2 w-2 rounded-full bg-amber-300" aria-hidden="true" />
        {{ player.rank }}
      </span>
      <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
        <span class="h-2 w-2 rounded-full bg-sky-300" aria-hidden="true" />
        🔥 {{ currentStreak }}d streak
      </span>
      <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
        <span class="h-2 w-2 rounded-full bg-emerald-300" aria-hidden="true" />
        Best {{ longestStreak }}d
      </span>
    </div>

    <!-- Nested Focus / Progress Sub-card (Screen 1 "Reminders to Prepare" card) -->
    <div class="hero-violet-subcard relative mt-4 overflow-hidden p-4 sm:p-5">
      <div class="relative z-10 flex items-center justify-between gap-4">
        <div class="min-w-0 flex-1 space-y-2">
          <p class="font-display text-base font-bold text-white sm:text-lg">
            Today's Focus · {{ completedToday }}/{{ scheduledToday }}
          </p>
          <p class="text-xs leading-relaxed text-white/80 sm:text-sm">
            {{ player.xpToNextLevel.toLocaleString() }} XP to Level {{ player.level + 1 }} · {{ player.totalCompletions }} total completions
          </p>
          <!-- Clean white progress bar inside violet banner -->
          <div class="pt-1">
            <div class="h-2 w-full overflow-hidden rounded-full bg-white/20">
              <div
                class="h-full rounded-full bg-white transition-all duration-700"
                :style="{ width: `${Math.min(100, Math.max(4, player.progressPercent))}%` }"
              />
            </div>
            <div class="mt-1.5 flex items-center justify-between font-mono-ui text-[0.65rem] text-white/75">
              <span>LVL {{ player.level }}</span>
              <span>{{ player.xpIntoLevel }} / {{ player.xpForNextLevel }} XP</span>
            </div>
          </div>
        </div>

        <!-- Minimal friendly calendar/checklist SVG badge matching Screen 1 illustration -->
        <div class="hidden shrink-0 sm:block" aria-hidden="true">
          <svg width="84" height="84" viewBox="0 0 84 84" fill="none">
            <circle cx="42" cy="42" r="38" fill="white" fill-opacity="0.12" />
            <rect x="18" y="24" width="48" height="38" rx="9" fill="white" fill-opacity="0.94" />
            <rect x="18" y="24" width="48" height="12" rx="9" fill="#4B34C3" />
            <circle cx="30" cy="46" r="3.5" fill="#9B84FF" />
            <rect x="38" y="44" width="20" height="4" rx="2" fill="#D9D3FA" />
            <circle cx="30" cy="54" r="3.5" fill="#60A5FA" />
            <rect x="38" y="52" width="14" height="4" rx="2" fill="#D9D3FA" />
            <circle cx="62" cy="24" r="8" fill="#4ADE80" />
            <path d="M58.5 24.2 61 26.7 65.5 21.8" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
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
