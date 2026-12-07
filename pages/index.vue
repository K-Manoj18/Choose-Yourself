<template>
  <div class="space-y-20 pb-12">
    <!-- Hero: Asymmetric Architectural Split + Live Daily Ledger -->
    <section class="grid items-center gap-12 pt-4 lg:grid-cols-[1.05fr_0.95fr] lg:pt-12">
      <div class="max-w-[52ch] space-y-6">
        <div class="inline-flex items-center gap-2 rounded-md border border-cyber-line bg-cyber-panel px-3 py-1 text-xs font-medium text-cyber-muted">
          <span class="h-2 w-2 rounded-full bg-cyber-success" aria-hidden="true" />
          Personal momentum & streak ledger
        </div>
        <h1 class="font-display text-4xl font-extrabold leading-[0.98] tracking-[-0.04em] text-cyber-ink sm:text-5xl lg:text-[3.75rem]">
          Your life.<br />
          Your choices.
        </h1>
        <p class="text-base leading-relaxed text-muted sm:text-lg">
          Choose Yourself turns anything you choose into measurable daily progress: exercise, reading, movies, games, study, cooking, or rest days, backed by schedule-aware streaks and real completion history.
        </p>
        <div class="flex flex-wrap items-center gap-3 pt-1">
          <NuxtLink to="/signup" class="cyber-button cyber-button--primary !px-5 !py-3">Start choosing yourself</NuxtLink>
          <NuxtLink to="/dashboard" class="cyber-button cyber-button--secondary !px-5 !py-3">Open dashboard</NuxtLink>
        </div>
      </div>

      <!-- Architectural Daily Ledger Centerpiece -->
      <div class="overflow-hidden rounded-2xl border border-cyber-line bg-cyber-panel shadow-panel" aria-label="Interactive daily ledger">
        <!-- Carbon Ledger Header -->
        <div class="border-b border-[#363636] bg-[#171717] p-5 text-white">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-xs font-medium text-[#A3A3A3]">Daily ledger</p>
              <p class="mt-0.5 font-display text-lg font-bold tracking-tight text-white">Today's schedule</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="inline-flex items-center gap-1.5 rounded-lg border border-[#FF6B35]/35 bg-[#FF6B35]/15 px-2.5 py-1 font-mono-ui text-xs font-semibold text-[#FF6B35]">
                <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 22c4.4 0 8-3.4 8-7.6 0-2.4-1.2-4.4-3.2-6.1-2.3-1.9-4-4.4-4.4-7.3-.2-1.1-1.6-1.5-2.3-.6-2.3 2.7-2.9 5.2-1.6 7.9-1.5-.3-2.5-1.2-3.1-2.6-.5-1.1-2-1.2-2.6-.1A9.4 9.4 0 0 0 4 14.4C4 18.6 7.6 22 12 22Z" />
                </svg>
                12d
              </span>
              <span class="rounded-lg border border-white/15 bg-[#262626] px-2.5 py-1 font-mono-ui text-xs font-semibold text-white">
                {{ previewXp.toLocaleString() }} XP
              </span>
            </div>
          </div>

          <!-- Progress meter -->
          <div class="mt-4 space-y-1.5">
            <div class="flex items-center justify-between text-xs text-[#A3A3A3]">
              <span>{{ completedCount }} of {{ preview.length }} completed</span>
              <span class="font-mono-ui text-white">{{ previewPct }}%</span>
            </div>
            <div class="h-1.5 overflow-hidden rounded-full bg-[#262626]">
              <div
                class="h-full rounded-full bg-[#FF6B35] transition-all duration-300"
                :style="{ width: `${previewPct}%` }"
              />
            </div>
          </div>
        </div>

        <!-- Tactile Ledger Rows -->
        <div class="divide-y divide-cyber-line">
          <button
            v-for="p in preview"
            :key="p.name"
            type="button"
            class="flex w-full items-center gap-3.5 px-5 py-3.5 text-left transition-colors hover:bg-cyber-panel-2/60"
            :aria-pressed="p.done"
            @click="p.done = !p.done"
          >
            <span
              class="grid h-6 w-6 shrink-0 place-items-center rounded-md border transition-colors"
              :class="p.done ? 'border-cyber-success bg-cyber-success text-white' : 'border-cyber-line-strong/45 bg-cyber-bg text-transparent'"
              aria-hidden="true"
            >
              <svg class="h-3.5 w-3.5" viewBox="0 0 14 14" fill="none">
                <path d="M2.5 7.2L5.5 10.2L11.5 3.5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>

            <span
              class="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
              :style="{ backgroundColor: p.badgeBg, color: p.accent }"
              aria-hidden="true"
            >
              <svg v-if="p.icon === 'run'" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="13" cy="5" r="2" />
                <path d="m7 21 3-6 2 2v4M10 15l2-5 4 2 3-2M7 11l3-3 2 1" />
              </svg>
              <svg v-else-if="p.icon === 'book'" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              </svg>
              <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m10 9 5 3-5 3V9Z" />
              </svg>
            </span>

            <div class="min-w-0 flex-1">
              <p class="truncate font-display text-sm font-bold text-cyber-ink" :class="{ 'line-through opacity-55': p.done }">{{ p.name }}</p>
              <p class="text-xs text-cyber-muted">{{ p.label }}</p>
            </div>

            <span class="inline-flex shrink-0 items-center gap-1 rounded-md border border-cyber-line bg-cyber-panel-2 px-2 py-0.5 font-mono-ui text-xs font-semibold text-cyber-warning">
              <svg class="h-3 w-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 22c4.4 0 8-3.4 8-7.6 0-2.4-1.2-4.4-3.2-6.1-2.3-1.9-4-4.4-4.4-7.3-.2-1.1-1.6-1.5-2.3-.6-2.3 2.7-2.9 5.2-1.6 7.9-1.5-.3-2.5-1.2-3.1-2.6-.5-1.1-2-1.2-2.6-.1A9.4 9.4 0 0 0 4 14.4C4 18.6 7.6 22 12 22Z" />
              </svg>
              {{ p.done ? p.streak + 1 : p.streak }}d
            </span>
          </button>
        </div>

        <div class="flex items-center justify-between border-t border-cyber-line bg-cyber-panel-2/50 px-5 py-2.5 text-xs text-cyber-muted">
          <span>Click any row to test completion</span>
          <span class="font-mono-ui">+25 XP per completion</span>
        </div>
      </div>
    </section>

    <!-- Open Architectural Principles Strip -->
    <section class="grid gap-8 border-y border-cyber-line py-10 md:grid-cols-3" aria-label="Core principles">
      <div v-for="f in features" :key="f.title" class="space-y-2.5">
        <div class="flex items-center gap-2.5">
          <span class="grid h-9 w-9 place-items-center rounded-lg border border-cyber-line bg-cyber-panel text-cyber-primary dark:text-cyber-cyan" aria-hidden="true">
            <svg v-if="f.icon === 'sparkles'" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
            </svg>
            <svg v-else-if="f.icon === 'flame'" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22c4.4 0 8-3.4 8-7.6 0-2.4-1.2-4.4-3.2-6.1-2.3-1.9-4-4.4-4.4-7.3-.2-1.1-1.6-1.5-2.3-.6-2.3 2.7-2.9 5.2-1.6 7.9-1.5-.3-2.5-1.2-3.1-2.6-.5-1.1-2-1.2-2.6-.1A9.4 9.4 0 0 0 4 14.4C4 18.6 7.6 22 12 22Z" />
            </svg>
            <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 3v18h18" />
              <path d="m7 14 4-4 4 4 5-6" />
            </svg>
          </span>
          <h2 class="font-display text-lg font-bold text-cyber-ink">{{ f.title }}</h2>
        </div>
        <p class="max-w-[38ch] text-sm leading-relaxed text-muted">{{ f.body }}</p>
      </div>
    </section>

    <!-- Schedule-Aware Streak Proof + Activity Matrix -->
    <section class="grid items-start gap-8 lg:grid-cols-2">
      <div class="max-w-[54ch] space-y-4">
        <h2 class="font-display text-2xl font-bold text-cyber-ink sm:text-3xl">Track anything. Keep streaks fair.</h2>
        <p class="text-sm leading-relaxed text-muted sm:text-base">
          Type any activity name: "Watch a movie", "Read 10 pages", "Play chess", or "Water plants". Choose daily, specific weekdays, or one-time tasks. Unscheduled rest days never break your streak.
        </p>
        <ul class="space-y-2.5 pt-1 text-sm text-muted">
          <li class="flex items-start gap-2.5">
            <svg class="mt-0.5 h-4 w-4 shrink-0 text-cyber-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
            Daily, selected-weekday, and one-time schedules
          </li>
          <li class="flex items-start gap-2.5">
            <svg class="mt-0.5 h-4 w-4 shrink-0 text-cyber-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
            Streaks computed strictly from persisted completion dates
          </li>
          <li class="flex items-start gap-2.5">
            <svg class="mt-0.5 h-4 w-4 shrink-0 text-cyber-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
            Archive activities without losing historical XP
          </li>
        </ul>
      </div>

      <div class="rounded-2xl border border-cyber-line bg-cyber-panel p-6 shadow-sm">
        <p class="mb-3.5 text-xs font-semibold text-cyber-ink">Supported out of the box</p>
        <div class="flex flex-wrap gap-2" aria-label="Example activities">
          <span v-for="e in examples" :key="e.label" class="cyber-chip cyber-chip--muted !px-3 !py-1.5 !text-xs">
            <svg v-if="e.icon === 'dumbbell'" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5h11M6.5 17.5h11M3 10v4M21 10v4M6 8v8M18 8v8" /></svg>
            <svg v-else-if="e.icon === 'book'" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></svg>
            <svg v-else-if="e.icon === 'film'" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m10 9 5 3-5 3V9Z" /></svg>
            <svg v-else-if="e.icon === 'gamepad'" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="4" /><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01" /></svg>
            <svg v-else-if="e.icon === 'code'" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6" /></svg>
            <svg v-else-if="e.icon === 'utensils'" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" /></svg>
            <svg v-else-if="e.icon === 'plane'" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z" /></svg>
            <svg v-else-if="e.icon === 'music'" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
            <svg v-else-if="e.icon === 'leaf'" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z" /><path d="M2 21c0-3 1.8-5.4 5-6" /></svg>
            <svg v-else class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
            <span>{{ e.label }}</span>
          </span>
        </div>
      </div>
    </section>

    <!-- High-Contrast Obsidian Studio Closing Band -->
    <section class="hero-studio-card p-8 sm:p-10">
      <div class="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div class="max-w-[50ch]">
          <h2 class="font-display text-2xl font-bold text-white sm:text-3xl">Small actions. Lasting progress.</h2>
          <p class="mt-2 text-sm leading-relaxed text-[#A3A3A3] sm:text-base">
            Add your first activity in under a minute and build the streak that matters to you.
          </p>
        </div>
        <div class="flex flex-wrap gap-3">
          <NuxtLink to="/signup" class="cyber-button cyber-button--primary !px-5 !py-3">Create free account</NuxtLink>
          <NuxtLink to="/login" class="inline-flex items-center justify-center rounded-[10px] border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15">
            Log in
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Choose Yourself — Your life. Your choices.' })

const preview = reactive([
  { icon: 'run', label: 'Daily · 30 min', name: 'Morning run', badgeBg: 'rgba(255, 107, 53, 0.16)', accent: '#FF6B35', streak: 11, done: true },
  { icon: 'book', label: 'Daily · 10 pages', name: 'Read a book', badgeBg: 'rgba(255, 255, 255, 0.12)', accent: '#FFFFFF', streak: 4, done: true },
  { icon: 'film', label: 'Fridays · Relax', name: 'Watch a movie', badgeBg: 'rgba(163, 163, 163, 0.16)', accent: '#A3A3A3', streak: 2, done: false }
])

const completedCount = computed(() => preview.filter((p) => p.done).length)
const previewPct = computed(() => Math.round((completedCount.value / preview.length) * 100))
const previewXp = computed(() => 2790 + completedCount.value * 25)

const features = [
  { icon: 'sparkles', title: 'Any activity', body: 'No catalogs or forced categories. If it matters to you, it belongs in your schedule.' },
  { icon: 'flame', title: 'Fair streaks', body: 'Schedule-aware streak engine. Missed required days break streaks; rest days never do.' },
  { icon: 'chart', title: 'Real history', body: 'XP, levels, achievements, calendar, and analytics derived strictly from completed days.' }
]

const examples = [
  { icon: 'dumbbell', label: 'Exercise' },
  { icon: 'book', label: 'Reading' },
  { icon: 'film', label: 'Movies' },
  { icon: 'gamepad', label: 'Games' },
  { icon: 'code', label: 'Coding' },
  { icon: 'utensils', label: 'Cooking' },
  { icon: 'plane', label: 'Travelling' },
  { icon: 'music', label: 'Guitar' },
  { icon: 'leaf', label: 'Plants' },
  { icon: 'check', label: 'One-time tasks' }
]
</script>
