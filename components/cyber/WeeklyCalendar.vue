<template>
  <section class="cyber-panel p-5" aria-label="Weekly calendar">
    <div class="flex items-center justify-between gap-2">
      <span class="cyber-eyebrow">This week</span>
      <span class="font-mono-ui text-xs text-dim">{{ rangeLabel }}</span>
    </div>

    <div class="mt-4 grid grid-cols-7 gap-1.5">
      <button
        v-for="day in days"
        :key="day.date"
        type="button"
        class="cyber-day"
        :class="dayClass(day)"
        :aria-pressed="day.date === selected"
        :aria-label="`${day.date}: ${day.completed} of ${day.scheduled} activities complete`"
        @click="$emit('select', day.date)"
      >
        <span class="font-mono-ui text-[0.65rem] font-semibold uppercase text-dim">{{ weekday(day.date) }}</span>
        <span class="font-display text-sm font-bold leading-none text-cyber-ink">{{ dayNumber(day.date) }}</span>
        <span class="cyber-day__bar"><span :style="{ width: `${pct(day)}%` }" /></span>
        <span class="font-mono-ui text-[0.62rem] text-dim">{{ day.completed }}/{{ day.scheduled }}</span>
      </button>
    </div>

    <div class="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[0.68rem] font-medium text-dim">
      <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-cyber-success" /> Complete</span>
      <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-cyber-primary" /> Partial</span>
      <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-cyber-warning" /> Open</span>
      <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-cyber-danger" /> Missed</span>
    </div>
  </section>
</template>

<script setup lang="ts">
export interface WeekDay {
  date: string
  scheduled: number
  completed: number
  pending?: number
  status: string
}

const props = withDefaults(
  defineProps<{ days: WeekDay[]; selected: string; today?: string }>(),
  { today: new Date().toISOString().slice(0, 10) }
)

defineEmits<{ select: [date: string] }>()

const rangeLabel = computed(() => {
  if (props.days.length === 0) return '—'
  const first = props.days[0].date
  const last = props.days[props.days.length - 1].date
  return `${shortDate(first)} – ${shortDate(last)}`
})

function weekday(date: string) {
  return new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }).slice(0, 2)
}

function dayNumber(date: string) {
  return Number(date.slice(8, 10))
}

function shortDate(date: string) {
  return new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
}

function pct(day: WeekDay) {
  return day.scheduled ? Math.round((day.completed / day.scheduled) * 100) : 0
}

function dayClass(day: WeekDay) {
  const classes: string[] = []
  if (day.date === props.selected) classes.push('cyber-day--selected')
  if (day.status === 'complete') classes.push('cyber-day--complete')
  else if (day.status === 'partial') classes.push('cyber-day--partial')
  else if (day.status === 'pending' && day.scheduled > 0) classes.push('cyber-day--open')
  if (day.scheduled > 0 && day.completed < day.scheduled && day.date < props.today) classes.push('cyber-day--missed')
  return classes
}
</script>
