<template>
  <div>
    <!-- Page 1: Full-Viewport Borderless Hero + Dual CTAs + 3 Fanned Showcase Cards -->
    <section
      class="flex min-h-[calc(100svh-7.5rem)] flex-col justify-center gap-8 py-2 lg:gap-10"
      aria-label="Choose Yourself showcase"
    >
      <div class="mx-auto max-w-4xl text-center">
        <h1 class="mx-auto max-w-3xl font-display text-3xl font-extrabold uppercase leading-[1.06] tracking-[-0.03em] text-cyber-ink sm:text-5xl lg:text-[3.15rem]">
          Your life. <span class="text-cyber-primary">Your choices.</span><br />
          Build streaks that last.
        </h1>

        <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
          <NuxtLink
            to="/signup"
            class="inline-flex items-center justify-center gap-2 rounded-xl border border-[#5A3F1F] bg-[#412D15] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#543A1C] hover:text-white"
          >
            <span>Get Started Free</span>
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 5l7 7-7 7" />
            </svg>
          </NuxtLink>

          <NuxtLink
            to="/dashboard"
            class="inline-flex items-center justify-center gap-2 rounded-xl bg-cyber-ink px-6 py-3 text-sm font-semibold text-cyber-bg shadow-sm transition-opacity hover:opacity-90 hover:text-cyber-bg"
          >
            <span>Open Dashboard</span>
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="m10 8 6 4-6 4V8Z" fill="currentColor" stroke="none" />
            </svg>
          </NuxtLink>
        </div>
      </div>

      <!-- 3-Card Showcase Fan -->
      <div class="mx-auto grid w-full max-w-5xl gap-5 lg:grid-cols-3 lg:items-end lg:gap-4">
        <!-- Left Card: Weekly Progress Bar Chart -->
        <div
          class="rounded-2xl border border-cyber-line bg-cyber-panel p-5 shadow-panel transition-all duration-300 hover:border-cyber-line-strong/60 lg:-rotate-3 lg:translate-y-1 lg:hover:translate-y-0 lg:hover:rotate-0 lg:hover:scale-[1.02]"
          aria-label="Weekly progress chart preview"
        >
          <div class="flex items-center justify-between gap-2">
            <p class="font-display text-sm font-bold text-cyber-ink">Weekly Progress</p>
            <span class="inline-flex items-center gap-1 rounded-full border border-cyber-line bg-cyber-panel-2 px-2.5 py-0.5 text-[0.68rem] font-medium text-cyber-muted">
              This week
              <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </div>

          <div class="mt-2.5 flex items-center gap-4 text-xs">
            <span class="text-cyber-muted"><strong class="font-mono-ui text-cyber-ink">{{ completedCount + 11 }}</strong> Completed</span>
            <span class="inline-flex items-center gap-1 rounded-md bg-[#1F150C] px-2 py-0.5 font-mono-ui text-[0.7rem] font-semibold text-[#FACC15] dark:bg-[#FACC15]/15">
              12d Streak
            </span>
          </div>

          <!-- Vertical Pill Bar Chart -->
          <div class="mt-4 flex h-28 items-end justify-between gap-2 pt-5">
            <div v-for="bar in weeklyBars" :key="bar.day" class="relative flex flex-1 flex-col items-center gap-1.5">
              <span
                v-if="bar.highlight"
                class="absolute -top-6 rounded-md bg-cyber-primary px-1.5 py-0.5 font-mono-ui text-[0.62rem] font-bold text-cyber-on-primary shadow"
              >
                {{ previewPct }}%
              </span>
              <div class="flex h-20 w-full items-end justify-center">
                <span
                  class="w-full max-w-[20px] rounded-t-md rounded-b-sm transition-all duration-300"
                  :class="bar.tone === 'orange' ? 'bg-cyber-primary' : bar.tone === 'ink' ? 'bg-cyber-ink' : 'bg-cyber-line'"
                  :style="{ height: `${bar.highlight ? Math.max(32, previewPct) : bar.height}%` }"
                />
              </div>
              <span class="font-mono-ui text-[0.62rem] text-cyber-muted">{{ bar.day }}</span>
            </div>
          </div>
        </div>

        <!-- Center Card: Interactive Today's Activities -->
        <div
          class="relative z-10 rounded-2xl border border-cyber-line bg-cyber-panel p-5 shadow-panel transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:border-cyber-line-strong/60 lg:-translate-y-3 lg:hover:-translate-y-5"
          aria-label="Interactive daily activities preview"
        >
          <div class="flex items-center justify-between gap-2">
            <div>
              <p class="font-display text-base font-bold text-cyber-ink">Today's Activities</p>
              <p class="font-mono-ui text-[0.68rem] text-cyber-primary">{{ previewXp.toLocaleString() }} XP · +25 each</p>
            </div>
            <NuxtLink
              to="/dashboard"
              class="inline-flex items-center gap-1 rounded-full border border-cyber-line bg-cyber-panel-2 px-2.5 py-1 text-[0.68rem] font-semibold text-cyber-ink transition-colors hover:border-cyber-primary"
            >
              Manage
              <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </NuxtLink>
          </div>

          <div class="mt-2.5 rounded-xl border border-dashed border-cyber-line bg-cyber-panel-2/70 px-3 py-1.5 text-center text-xs font-medium text-cyber-muted">
            + Click any row to test completion
          </div>

          <div class="mt-2.5 space-y-2">
            <button
              v-for="p in preview"
              :key="p.name"
              type="button"
              class="flex w-full items-center gap-3 rounded-xl border border-cyber-line bg-cyber-panel-2 px-3 py-2 text-left transition-colors hover:border-cyber-primary/60"
              :aria-pressed="p.done"
              @click="p.done = !p.done"
            >
              <span
                class="grid h-5 w-5 shrink-0 place-items-center rounded border transition-colors"
                :class="p.done ? 'border-cyber-primary bg-cyber-primary text-cyber-on-primary' : 'border-cyber-line bg-cyber-panel text-transparent'"
                aria-hidden="true"
              >
                <svg class="h-3 w-3" viewBox="0 0 14 14" fill="none">
                  <path d="M2.5 7.2L5.5 10.2L11.5 3.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>

              <span
                class="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-cyber-panel text-cyber-primary"
                aria-hidden="true"
              >
                <ActivityIcon :icon="p.icon" class="h-3.5 w-3.5" />
              </span>

              <div class="min-w-0 flex-1">
                <p
                  class="truncate text-xs font-semibold"
                  :class="p.done ? 'line-through decoration-[#FACC15] decoration-2 text-cyber-muted' : 'text-cyber-ink'"
                >
                  {{ p.name }}
                </p>
                <p class="truncate text-[0.66rem] text-cyber-muted">{{ p.label }}</p>
              </div>

              <span class="shrink-0 rounded bg-[#1F150C] px-1.5 py-0.5 font-mono-ui text-[0.68rem] font-semibold text-[#FACC15] dark:bg-[#FACC15]/15">
                {{ p.done ? p.streak + 1 : p.streak }}d
              </span>
            </button>
          </div>
        </div>

        <!-- Right Card: Streak Timeline -->
        <div
          class="rounded-2xl border border-cyber-line bg-cyber-panel p-5 shadow-panel transition-all duration-300 hover:border-cyber-line-strong/60 lg:rotate-3 lg:translate-y-1 lg:hover:translate-y-0 lg:hover:rotate-0 lg:hover:scale-[1.02]"
          aria-label="Streak timeline preview"
        >
          <div class="flex items-center justify-between gap-2">
            <p class="font-display text-sm font-bold text-cyber-ink">Streak Timeline</p>
            <NuxtLink
              to="/activities"
              class="inline-flex items-center gap-1 rounded-full border border-cyber-line bg-cyber-panel-2 px-2.5 py-0.5 text-[0.68rem] font-medium text-cyber-muted transition-colors hover:text-cyber-ink"
            >
              Manage
              <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </NuxtLink>
          </div>

          <div class="relative mt-4 space-y-2 py-1">
            <!-- Vertical "Today" orange guideline -->
            <div class="pointer-events-none absolute inset-y-0 left-[64%] z-10 flex flex-col items-center" aria-hidden="true">
              <span class="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-cyber-primary" />
              <span class="w-[1.5px] flex-1 bg-cyber-primary/80" />
            </div>

            <div
              v-for="item in timeline"
              :key="item.label"
              class="h-7 w-full overflow-hidden rounded-full bg-cyber-panel-2 p-0.5"
            >
              <div
                class="flex h-full items-center truncate rounded-full px-3 text-[0.68rem] font-semibold"
                :class="item.pillClass"
                :style="{ width: item.width, marginLeft: item.offset }"
              >
                {{ item.label }}
              </div>
            </div>
          </div>

          <div class="mt-3 flex justify-between px-1 font-mono-ui text-[0.62rem] text-cyber-muted">
            <span v-for="d in ['08', '09', '10', '11', '12', '13', '14', '15']" :key="d">{{ d }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Page 2: Core Principles + Activity Matrix + Closing Band (Starts cleanly below first fold) -->
    <div class="mt-8 flex min-h-[calc(100svh-5rem)] flex-col justify-center gap-14 border-t border-cyber-line py-14 sm:py-16">
      <section class="grid gap-8 md:grid-cols-3" aria-label="Core principles">
        <div v-for="f in features" :key="f.title" class="space-y-2.5">
          <div class="flex items-center gap-2.5">
            <span class="grid h-9 w-9 place-items-center rounded-lg border border-cyber-line bg-cyber-panel text-cyber-primary" aria-hidden="true">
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

      <section class="grid items-start gap-8 border-t border-cyber-line pt-12 lg:grid-cols-2">
        <div class="max-w-[54ch] space-y-4">
          <h2 class="font-display text-2xl font-bold text-cyber-ink sm:text-3xl">Track anything. Keep streaks fair.</h2>
          <p class="text-sm leading-relaxed text-muted sm:text-base">
            Choose daily schedules, specific weekdays, or one-time tasks. Rest days never break your streak, and uncompleted today stays pending until the day ends.
          </p>
        </div>

        <div class="cyber-panel p-5 sm:p-6">
          <p class="text-xs font-medium text-cyber-muted">Anything you choose</p>
          <div class="mt-3 flex flex-wrap gap-2">
            <span
              v-for="e in examples"
              :key="e.label"
              class="inline-flex items-center gap-2 rounded-lg border border-cyber-line bg-cyber-panel-2 px-3 py-1.5 text-xs font-medium text-cyber-ink"
            >
              <ActivityIcon :icon="e.icon" class="h-3.5 w-3.5 text-cyber-primary" />
              <span>{{ e.label }}</span>
            </span>
          </div>
        </div>
      </section>

      <section class="hero-studio-card p-8 sm:p-10">
        <div class="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div class="max-w-[50ch]">
            <h2 class="font-display text-2xl font-bold text-cyber-ink sm:text-3xl">Small actions. Lasting progress.</h2>
            <p class="mt-2 text-sm leading-relaxed text-cyber-muted sm:text-base">
              Add your first activity in under a minute and build the streak that matters to you.
            </p>
          </div>
          <div class="flex flex-wrap gap-3">
            <NuxtLink to="/signup" class="cyber-button cyber-button--primary !px-5 !py-3">Create free account</NuxtLink>
            <NuxtLink to="/login" class="cyber-button cyber-button--secondary !px-5 !py-3">Log in</NuxtLink>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import ActivityIcon from '~/components/cyber/ActivityIcon.vue'
import type { ActivityIconKey } from '~/utils/activityVisuals'

definePageMeta({ layout: 'default' })
useHead({ title: 'Choose Yourself — Your life. Your choices.' })

const preview = reactive<Array<{ icon: ActivityIconKey; label: string; name: string; streak: number; done: boolean }>>([
  { icon: 'run', label: 'Daily · 30 min', name: 'Morning run', streak: 11, done: true },
  { icon: 'book', label: 'Daily · 10 pages', name: 'Read a book', streak: 4, done: true },
  { icon: 'gamepad', label: 'Fridays · Relax', name: 'Gaming', streak: 2, done: false }
])

const weeklyBars = [
  { day: '12', height: 34, tone: 'muted' },
  { day: '13', height: 26, tone: 'ink' },
  { day: '14', height: 54, tone: 'orange' },
  { day: '15', height: 48, tone: 'orange' },
  { day: '16', height: 76, tone: 'orange' },
  { day: '17', height: 64, tone: 'ink' },
  { day: '18', height: 84, tone: 'orange', highlight: true },
  { day: '19', height: 22, tone: 'muted' }
]

const timeline = [
  { label: 'Morning Run · 14d', width: '64%', offset: '4%', pillClass: 'bg-cyber-ink text-cyber-bg' },
  { label: 'Coding Practice · 9d', width: '58%', offset: '18%', pillClass: 'border border-cyber-line bg-cyber-panel text-cyber-ink' },
  { label: 'Gaming · 5d', width: '52%', offset: '34%', pillClass: 'bg-cyber-primary text-cyber-on-primary' },
  { label: 'Read 10 Pages · 7d', width: '62%', offset: '10%', pillClass: 'bg-cyber-ink/90 text-cyber-bg' }
]

const completedCount = computed(() => preview.filter((p) => p.done).length)
const previewPct = computed(() => Math.round((completedCount.value / preview.length) * 100))
const previewXp = computed(() => 2790 + completedCount.value * 25)

const features = [
  { icon: 'sparkles', title: 'Any activity', body: 'No catalogs or forced categories. If it matters to you, it belongs in your schedule.' },
  { icon: 'flame', title: 'Fair streaks', body: 'Schedule-aware streak engine. Missed required days break streaks; rest days never do.' },
  { icon: 'chart', title: 'Real history', body: 'XP, levels, achievements, calendar, and analytics derived strictly from completed days.' }
]

const examples: Array<{ icon: ActivityIconKey; label: string }> = [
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
