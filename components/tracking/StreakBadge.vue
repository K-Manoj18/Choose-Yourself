<template>
  <span v-if="show" class="cyber-chip cyber-chip--streak !px-2" :title="`${streak} scheduled completions in a row`">
    <StreakFlame :current="streak" compact />
  </span>
</template>

<script setup lang="ts">
import StreakFlame from '~/components/cyber/StreakFlame.vue'

const props = defineProps<{ streak: number; scheduleType?: string }>()
const show = computed(() => (props.scheduleType ?? 'daily') !== 'once')
const streak = computed(() => props.streak || 0)
</script>
