<template>
  <div class="space-y-14 pb-8">
    <!-- Hero -->
    <section class="grid items-center gap-10 pt-4 md:grid-cols-[1.06fr_0.94fr] md:pt-10">
      <div class="space-y-6">
        <span class="cyber-chip cyber-chip--cyan">Personal progression tracker</span>
        <h1 class="font-display text-4xl font-bold leading-[1.04] tracking-tight text-cyber-ink sm:text-5xl lg:text-6xl">
          <span class="text-gradient">Your life.</span><br />
          Your choices.
        </h1>
        <p class="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
          Choose Yourself turns <strong class="font-semibold text-cyber-ink">anything you choose</strong> into daily progress —
          exercise, reading, movies, games, study, cooking, travel, hobbies — with real streaks, XP, and history.
        </p>
        <div class="flex flex-wrap gap-3">
          <NuxtLink to="/signup" class="cyber-button cyber-button--primary">Start your progression</NuxtLink>
          <NuxtLink to="/dashboard" class="cyber-button cyber-button--secondary">Open dashboard</NuxtLink>
        </div>
        <p class="font-mono-ui text-xs text-dim">
          No mandatory categories · Light & dark themes · Real history only
        </p>
      </div>

      <!-- Screen 1 + Screen 3 inspired preview card -->
      <div class="overflow-hidden rounded-[28px] border border-cyber-line bg-cyber-panel shadow-panel" aria-label="Dashboard preview">
        <!-- Lavender-Violet Top Band -->
        <div class="hero-violet-card !rounded-none p-5">
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-2.5">
              <span class="grid h-9 w-9 place-items-center rounded-full border border-white/60 bg-white/20 font-display text-xs font-bold text-white">CY</span>
              <div>
                <p class="text-[0.7rem] text-white/80">Hello,</p>
                <p class="font-display text-sm font-bold text-white">Today's Progression</p>
              </div>
            </div>
            <span class="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#1a1833] shadow-sm">
              2,840 <span class="font-medium text-[#676484]">XP</span>
            </span>
          </div>
          <div class="mt-3 flex flex-wrap gap-1.5">
            <span class="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[0.68rem] font-medium text-white">
              <span class="h-1.5 w-1.5 rounded-full bg-amber-300" /> Level 6
            </span>
            <span class="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[0.68rem] font-medium text-white">
              <span class="h-1.5 w-1.5 rounded-full bg-sky-300" /> 🔥 12d streak
            </span>
          </div>
        </div>

        <!-- Crisp Sheet with Pastel Cards -->
        <div class="space-y-2.5 p-5">
          <p class="font-display text-sm font-bold text-cyber-ink">Today's schedule</p>
          <div
            v-for="p in preview"
            :key="p.name"
            class="flex items-center gap-3 rounded-2xl p-3"
            :style="{ backgroundColor: isDark ? p.darkBg : p.lightBg }"
          >
            <span
              class="grid h-9 w-9 shrink-0 place-items-center rounded-full text-base"
              :style="{ backgroundColor: p.badgeBg }"
              aria-hidden="true"
            >
              {{ p.icon }}
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-[0.68rem] font-semibold" :style="{ color: p.labelColor }">{{ p.label }}</p>
              <p class="truncate text-sm font-bold text-cyber-ink" :class="{ 'line-through opacity-55': p.done }">{{ p.name }}</p>
            </div>
            <span
              class="grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold"
              :class="p.done ? 'bg-[#60A5FA] text-white' : 'border-2 border-cyber-line-strong/40 text-transparent'"
              aria-hidden="true"
            >
              ✓
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="grid gap-4 md:grid-cols-3" aria-label="Features">
      <div v-for="f in features" :key="f.title" class="cyber-panel cyber-panel--interactive p-5 sm:p-6">
        <span class="grid h-11 w-11 place-items-center rounded-full bg-cyber-primary/10 text-lg text-cyber-primary dark:bg-cyber-primary/20 dark:text-cyber-ice" aria-hidden="true">
          {{ f.icon }}
        </span>
        <h2 class="mt-3.5 font-display text-lg font-bold text-cyber-ink">{{ f.title }}</h2>
        <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ f.body }}</p>
      </div>
    </section>

    <!-- Custom tracking -->
    <section class="cyber-panel grid gap-6 p-6 sm:p-8 md:grid-cols-2">
      <div>
        <p class="cyber-eyebrow">Universal tracking</p>
        <h2 class="mt-2 font-display text-2xl font-bold text-cyber-ink">Track anything. Really anything.</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted sm:text-base">
          Type any name — "Watch a movie", "Read 10 pages", "Play chess", "Water plants". Add an optional target, pick daily,
          weekday, or one-time schedules. Unscheduled days never break your streak.
        </p>
        <ul class="mt-4 space-y-2 text-sm text-muted">
          <li class="flex items-start gap-2"><span class="font-bold text-cyber-primary dark:text-cyber-ice" aria-hidden="true">✓</span> Daily, selected-weekday, and one-time schedules</li>
          <li class="flex items-start gap-2"><span class="font-bold text-cyber-primary dark:text-cyber-ice" aria-hidden="true">✓</span> Streaks derived from real history, never fake counters</li>
          <li class="flex items-start gap-2"><span class="font-bold text-cyber-primary dark:text-cyber-ice" aria-hidden="true">✓</span> Archive instead of delete — history stays safe</li>
        </ul>
      </div>
      <div class="flex flex-wrap content-center gap-2" aria-label="Example activities">
        <span v-for="e in examples" :key="e" class="cyber-chip cyber-chip--muted !px-3.5 !py-2 !text-xs">{{ e }}</span>
      </div>
    </section>

    <!-- CTA (Screen 2 centered onboarding feel) -->
    <section class="cyber-panel overflow-hidden text-center">
      <div class="h-3 w-full bg-gradient-to-r from-[#6246EA] via-[#866DFF] to-[#6246EA]" />
      <div class="p-8 sm:p-10">
        <div class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cyber-primary/15 text-2xl text-cyber-primary dark:text-cyber-ice" aria-hidden="true">
          ✦
        </div>
        <h2 class="mt-4 font-display text-2xl font-bold text-cyber-ink sm:text-3xl">Small actions. Lasting progress.</h2>
        <p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted sm:text-base">
          Add your first activity in seconds. Keep the streak that matters to you.
        </p>
        <div class="mt-6 flex flex-wrap justify-center gap-3">
          <NuxtLink to="/signup" class="cyber-button cyber-button--primary">Choose yourself today</NuxtLink>
          <NuxtLink to="/login" class="cyber-button cyber-button--secondary">Log in</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Choose Yourself — Your life. Your choices.' })

const { isDark } = usePreferences()

const preview = [
  { icon: '🏃', label: 'Fitness · 30 min', name: 'Morning run', lightBg: '#EEF6FF', darkBg: 'rgba(59, 130, 246, 0.14)', badgeBg: '#DCEBFF', labelColor: '#2563EB', done: true },
  { icon: '📚', label: 'Study · 10 pages', name: 'Read a book', lightBg: '#F4F1FF', darkBg: 'rgba(98, 70, 234, 0.14)', badgeBg: '#E7E1FF', labelColor: '#6246EA', done: true },
  { icon: '🎬', label: 'Fridays · Relax', name: 'Watch a movie', lightBg: '#FDF0F7', darkBg: 'rgba(236, 72, 153, 0.13)', badgeBg: '#FCE0EE', labelColor: '#DB2777', done: false }
]

const features = [
  { icon: '✦', title: 'Any activity', body: 'No catalogs or forced categories. If it matters to you, it belongs here.' },
  { icon: '🔥', title: 'Fair streaks', body: 'Schedule-aware streaks. Missed required days break them; unscheduled days never do.' },
  { icon: '📈', title: 'Visible progression', body: 'XP, ranks, achievements, calendar, and statistics built from your real persisted history.' }
]

const examples = ['🏋️ Exercise', '📚 Reading', '🎬 Movies', '🎮 Games', '💻 Coding', '🍳 Cooking', '✈️ Travelling', '🎸 Guitar', '🌱 Plants', '✓ One-time tasks']
</script>
