<template>
  <div class="space-y-16 pb-12 sm:space-y-20">
    <!-- Atmospheric Dark Stage Hero (Centered Headline + Dual CTAs + 3 Fanned Showcase Cards) -->
    <section
      class="relative overflow-hidden rounded-[28px] border border-[#363636] bg-[#171717] px-5 pb-8 pt-10 text-white shadow-2xl sm:px-10 sm:pb-12 sm:pt-14"
      aria-label="Choose Yourself showcase"
    >
      <!-- Subtle volumetric beams & grid backdrop -->
      <div
        class="pointer-events-none absolute inset-0"
        style="
          background-image:
            radial-gradient(ellipse 55% 45% at 85% 5%, rgba(255, 107, 53, 0.24), transparent 65%),
            radial-gradient(ellipse 45% 40% at 15% 10%, rgba(255, 255, 255, 0.08), transparent 60%),
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
          background-size: auto, auto, 44px 44px, 44px 44px;
        "
        aria-hidden="true"
      />

      <div class="relative z-10 mx-auto max-w-4xl text-center">
        <div class="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#262626]/90 px-3.5 py-1 text-xs font-medium text-[#A3A3A3]">
          <span class="h-2 w-2 rounded-full bg-[#FF6B35]" aria-hidden="true" />
          Personal momentum & streak ledger
        </div>

        <h1 class="mx-auto max-w-3xl font-display text-3xl font-extrabold uppercase leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.35rem]">
          Your life. Your choices.<br />
          Build streaks that last.
        </h1>

        <p class="mx-auto mt-4 max-w-[54ch] text-sm leading-relaxed text-[#A3A3A3] sm:text-base">
          Choose Yourself helps you turn anything you choose — fitness, reading, gaming, coding, or hobbies — into clear daily habits, streaks, and XP.
        </p>

        <div class="mt-7 flex flex-wrap items-center justify-center gap-3">
          <NuxtLink
            to="/signup"
            class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B35] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#FF6B35]/30 transition-colors hover:bg-[#E85A24]"
          >
            <span>Get Started Free</span>
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 5l7 7-7 7" />
            </svg>
          </NuxtLink>

          <NuxtLink
            to="/dashboard"
            class="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#171717] shadow-lg transition-colors hover:bg-[#EAEAEA]"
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
      <div class="relative z-10 mx-auto mt-12 grid max-w-5xl gap-5 lg:mt-14 lg:grid-cols-3 lg:items-end lg:gap-4">
        <!-- Left Card: Weekly Progress Bar Chart -->
        <div
          class="rounded-2xl border border-[#FF6B35]/40 bg-[#202020]/95 p-5 shadow-2xl backdrop-blur-md transition-all duration-300 hover:border-[#FF6B35]/80 lg:-rotate-3 lg:translate-y-2 lg:hover:translate-y-0 lg:hover:rotate-0 lg:hover:scale-[1.02]"
          aria-label="Weekly progress chart preview"
        >
          <div class="flex items-center justify-between gap-2">
            <p class="font-display text-sm font-bold text-white">Weekly Progress</p>
            <span class="inline-flex items-center gap-1 rounded-full border border-[#363636] bg-[#262626] px-2.5 py-0.5 text-[0.68rem] font-medium text-[#A3A3A3]">
              This week
              <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </div>

          <div class="mt-2.5 flex items-center gap-4 text-xs">
            <span class="text-[#A3A3A3]"><strong class="font-mono-ui text-white">{{ completedCount + 11 }}</strong> Completed</span>
            <span class="text-[#A3A3A3]"><strong class="font-mono-ui text-[#FF6B35]">12d</strong> Streak</span>
          </div>

          <!-- Vertical Pill Bar Chart -->
          <div class="mt-5 flex h-32 items-end justify-between gap-2 pt-6">
            <div v-for="bar in weeklyBars" :key="bar.day" class="relative flex flex-1 flex-col items-center gap-2">
              <span
                v-if="bar.highlight"
                class="absolute -top-6 rounded-md bg-[#FF6B35] px-1.5 py-0.5 font-mono-ui text-[0.62rem] font-bold text-white shadow"
              >
                {{ previewPct }}%
              </span>
              <div class="flex h-24 w-full items-end justify-center">
                <span
                  class="w-full max-w-[20px] rounded-t-md rounded-b-sm transition-all duration-300"
                  :class="bar.tone === 'orange' ? 'bg-[#FF6B35]' : bar.tone === 'white' ? 'bg-white' : 'bg-[#363636]'"
                  :style="{ height: `${bar.highlight ? Math.max(32, previewPct) : bar.height}%` }"
                />
              </div>
              <span class="font-mono-ui text-[0.62rem] text-[#A3A3A3]">{{ bar.day }}</span>
            </div>
          </div>
        </div>

        <!-- Center Card: Interactive Today's Activities -->
        <div
          class="relative z-10 rounded-2xl border border-[#FF6B35]/40 bg-[#202020] p-5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)] transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:border-[#FF6B35]/80 lg:-translate-y-3 lg:hover:-translate-y-5"
          aria-label="Interactive daily activities preview"
        >
          <div class="flex items-center justify-between gap-2">
            <div>
              <p class="font-display text-base font-bold text-white">Today's Activities</p>
              <p class="font-mono-ui text-[0.68rem] text-[#FF6B35]">{{ previewXp.toLocaleString() }} XP · +25 each</p>
            </div>
            <NuxtLink
              to="/dashboard"
              class="inline-flex items-center gap-1 rounded-full border border-[#363636] bg-[#262626] px-2.5 py-1 text-[0.68rem] font-semibold text-white transition-colors hover:border-[#FF6B35]"
            >
              Manage
              <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </NuxtLink>
          </div>

          <div class="mt-3 rounded-xl border border-dashed border-[#424242] bg-[#171717]/80 px-3 py-2 text-center text-xs font-medium text-[#A3A3A3]">
            + Click any row to test completion
          </div>

          <div class="mt-3 space-y-2">
            <button
              v-for="p in preview"
              :key="p.name"
              type="button"
              class="flex w-full items-center gap-3 rounded-xl border border-[#323232] bg-[#262626] px-3 py-2.5 text-left transition-colors hover:border-[#FF6B35]/60"
              :aria-pressed="p.done"
              @click="p.done = !p.done"
            >
              <span
                class="grid h-5 w-5 shrink-0 place-items-center rounded border transition-colors"
                :class="p.done ? 'border-[#FF6B35] bg-[#FF6B35] text-white' : 'border-[#525252] bg-[#171717] text-transparent'"
                aria-hidden="true"
              >
                <svg class="h-3 w-3" viewBox="0 0 14 14" fill="none">
                  <path d="M2.5 7.2L5.5 10.2L11.5 3.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>

              <span
                class="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[#171717] text-[#FF6B35]"
                aria-hidden="true"
              >
                <ActivityIcon :icon="p.icon" class="h-3.5 w-3.5" />
              </span>

              <div class="min-w-0 flex-1">
                <p class="truncate text-xs font-semibold text-white" :class="{ 'line-through opacity-55': p.done }">{{ p.name }}</p>
                <p class="truncate text-[0.66rem] text-[#A3A3A3]">{{ p.label }}</p>
              </div>

              <span class="shrink-0 font-mono-ui text-[0.68rem] font-semibold text-[#FF6B35]">
                {{ p.done ? p.streak + 1 : p.streak }}d
              </span>
            </button>
          </div>
        </div>

        <!-- Right Card: Streak Timeline -->
        <div
          class="rounded-2xl border border-[#FF6B35]/40 bg-[#202020]/95 p-5 shadow-2xl backdrop-blur-md transition-all duration-300 hover:border-[#FF6B35]/80 lg:rotate-3 lg:translate-y-2 lg:hover:translate-y-0 lg:hover:rotate-0 lg:hover:scale-[1.02]"
          aria-label="Streak timeline preview"
        >
          <div class="flex items-center justify-between gap-2">
            <p class="font-display text-sm font-bold text-white">Streak Timeline</p>
            <NuxtLink
              to="/activities"
              class="inline-flex items-center gap-1 rounded-full border border-[#363636] bg-[#262626] px-2.5 py-0.5 text-[0.68rem] font-medium text-[#A3A3A3] transition-colors hover:text-white"
            >
              Manage
              <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </NuxtLink>
          </div>

          <div class="relative mt-4 space-y-2.5 py-1">
            <!-- Vertical "Today" orange guideline -->
            <div class="pointer-events-none absolute inset-y-0 left-[64%] z-10 flex flex-col items-center" aria-hidden="true">
              <span class="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-[#FF6B35]" />
              <span class="w-[1.5px] flex-1 bg-[#FF6B35]/80" />
            </div>

            <div
              v-for="item in timeline"
              :key="item.label"
              class="h-7 w-full overflow-hidden rounded-full bg-[#2A2A2A] p-0.5"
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

          <div class="mt-3 flex justify-between px-1 font-mono-ui text-[0.62rem] text-[#A3A3A3]">
            <span v-for="d in ['08', '09', '10', '11', '12', '13', '14', '15']" :key="d">{{ d }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Open Architectural Principles Strip -->
    <section class="grid gap-8 border-y border-cyber-line py-10 md:grid-cols-3" aria-label="Core principles">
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

    <!-- Schedule-Aware Streak Proof + Activity Matrix -->
    <section class="grid items-start gap-8 lg:grid-cols-2">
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

    <!-- Theme-Adaptive Studio Closing Band -->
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
  { day: '13', height: 26, tone: 'white' },
  { day: '14', height: 54, tone: 'orange' },
  { day: '15', height: 48, tone: 'orange' },
  { day: '16', height: 76, tone: 'orange' },
  { day: '17', height: 64, tone: 'white' },
  { day: '18', height: 84, tone: 'orange', highlight: true },
  { day: '19', height: 22, tone: 'muted' }
]

const timeline = [
  { label: 'Morning Run · 14d', width: '64%', offset: '4%', pillClass: 'bg-white text-[#171717]' },
  { label: 'Coding Practice · 9d', width: '58%', offset: '18%', pillClass: 'bg-[#363636] text-white' },
  { label: 'Gaming · 5d', width: '52%', offset: '34%', pillClass: 'bg-[#FF6B35] text-white' },
  { label: 'Read 10 Pages · 7d', width: '62%', offset: '10%', pillClass: 'bg-white/90 text-[#171717]' }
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
