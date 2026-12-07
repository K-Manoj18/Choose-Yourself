<template>
  <svg
    class="shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <!-- Gaming -->
    <template v-if="resolved === 'gamepad'">
      <rect x="2" y="6" width="20" height="12" rx="4" />
      <path d="M6 12h4M8 10v4" />
      <circle cx="15.5" cy="11" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="18" cy="13" r="0.75" fill="currentColor" stroke="none" />
    </template>

    <!-- Run -->
    <template v-else-if="resolved === 'run'">
      <circle cx="13" cy="5" r="2" />
      <path d="m7 21 3-6 2 2v4M10 15l2-5 4 2 3-2M7 11l3-3 2 1" />
    </template>

    <!-- Walk / Hike -->
    <template v-else-if="resolved === 'walk'">
      <path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z" />
      <path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z" />
    </template>

    <!-- Swim -->
    <template v-else-if="resolved === 'swim'">
      <path d="M2 12c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0 2 1.5 2 1.5" />
      <path d="M2 17c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0 2 1.5 2 1.5" />
      <circle cx="16" cy="6" r="2" />
      <path d="m6 9 5-2 3 2" />
    </template>

    <!-- Bike / Cycling -->
    <template v-else-if="resolved === 'bike'">
      <circle cx="5.5" cy="17.5" r="3.5" />
      <circle cx="18.5" cy="17.5" r="3.5" />
      <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-3 11.5V14l-3-3 4-3 2 3h2" />
    </template>

    <!-- Workout / Gym / Sports -->
    <template v-else-if="resolved === 'dumbbell'">
      <path d="M6.5 6.5h11M6.5 17.5h11M3 10v4M21 10v4M6 8v8M18 8v8" />
    </template>

    <!-- Yoga / Meditation -->
    <template v-else-if="resolved === 'yoga'">
      <circle cx="12" cy="5" r="2" />
      <path d="M12 9v5M7 12l5-2 5 2M6 19c2-2 4-3 6-3s4 1 6 3" />
    </template>

    <!-- Alarm / Morning -->
    <template v-else-if="resolved === 'alarm'">
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3" />
    </template>

    <!-- Sleep / Moon -->
    <template v-else-if="resolved === 'moon'">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </template>

    <!-- Water / Hydration -->
    <template v-else-if="resolved === 'droplet'">
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7Z" />
    </template>

    <!-- Coffee / Tea -->
    <template v-else-if="resolved === 'coffee'">
      <path d="M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
      <path d="M6 2v2M10 2v2M14 2v2" />
    </template>

    <!-- Food / Cooking -->
    <template v-else-if="resolved === 'utensils'">
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </template>

    <!-- Reading / Book -->
    <template v-else-if="resolved === 'book'">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </template>

    <!-- Study / Learning -->
    <template v-else-if="resolved === 'graduation'">
      <path d="M22 10v6M2 10l10-5 10 5-10 5Z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </template>

    <!-- Writing / Journal -->
    <template v-else-if="resolved === 'pen'">
      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </template>

    <!-- Coding / Tech -->
    <template v-else-if="resolved === 'code'">
      <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
    </template>

    <!-- Movies / Shows -->
    <template v-else-if="resolved === 'film'">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m10 9 5 3-5 3V9Z" />
    </template>

    <!-- Music / Audio -->
    <template v-else-if="resolved === 'music'">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </template>

    <!-- Camera / Photo / Art -->
    <template v-else-if="resolved === 'camera'">
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
      <circle cx="12" cy="13" r="3" />
    </template>

    <!-- Plants / Nature -->
    <template v-else-if="resolved === 'leaf'">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z" />
      <path d="M2 21c0-3 1.8-5.4 5-6" />
    </template>

    <!-- Home / Cleaning -->
    <template v-else-if="resolved === 'home'">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </template>

    <!-- Travel / Flight -->
    <template v-else-if="resolved === 'plane'">
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z" />
    </template>

    <!-- Health / Self-care -->
    <template v-else-if="resolved === 'heart'">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </template>

    <!-- Finance / Budget -->
    <template v-else-if="resolved === 'wallet'">
      <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
    </template>

    <!-- Social / Family / Calls -->
    <template v-else-if="resolved === 'users'">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </template>

    <!-- Work / Tasks / Briefcase -->
    <template v-else-if="resolved === 'briefcase'">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </template>

    <!-- Shopping / Errands -->
    <template v-else-if="resolved === 'shopping'">
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
    </template>

    <!-- Editing -->
    <template v-else-if="resolved === 'edit'">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z" />
    </template>

    <!-- Art / Design / Craft -->
    <template v-else-if="resolved === 'palette'">
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" stroke="none" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" stroke="none" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" stroke="none" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" stroke="none" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2Z" />
    </template>

    <!-- Driving / Car -->
    <template v-else-if="resolved === 'car'">
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
      <circle cx="7" cy="17" r="2" />
      <path d="M9 17h6" />
      <circle cx="17" cy="17" r="2" />
    </template>

    <!-- Pets -->
    <template v-else-if="resolved === 'paw'">
      <circle cx="11" cy="4" r="2" />
      <circle cx="18" cy="8" r="2" />
      <circle cx="20" cy="16" r="2" />
      <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" />
    </template>

    <!-- Routine / Habit Check -->
    <template v-else-if="resolved === 'check'">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </template>

    <!-- Default Sparkles -->
    <template v-else>
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
    </template>
  </svg>
</template>

<script setup lang="ts">
import { resolveActivityIconKey } from '~/utils/activityVisuals'

const props = defineProps<{
  icon?: string | null
}>()

const resolved = computed(() => resolveActivityIconKey(props.icon))
</script>
