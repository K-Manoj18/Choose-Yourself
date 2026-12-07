<template>
  <nav v-if="user" class="cyber-mobile-nav lg:hidden" aria-label="Mobile">
    <div class="floating-dock">
      <NuxtLink to="/dashboard" class="floating-dock-link" active-class="floating-dock-link--active">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5" aria-hidden="true">
          <path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8.5Z" />
        </svg>
        <span>Today</span>
      </NuxtLink>

      <NuxtLink to="/activities" class="floating-dock-link" active-class="floating-dock-link--active">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="4" />
          <path d="m8.5 12 2.4 2.4 4.6-5" />
        </svg>
        <span>Library</span>
      </NuxtLink>

      <button
        type="button"
        class="floating-fab -mt-5 shadow-xl"
        aria-label="Add new activity"
        @click="onFabClick"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>

      <NuxtLink to="/calendar" class="floating-dock-link" active-class="floating-dock-link--active">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5" aria-hidden="true">
          <path d="M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
          <path d="M8 3v4M16 3v4M4 9h16" />
        </svg>
        <span>Calendar</span>
      </NuxtLink>

      <NuxtLink to="/statistics" class="floating-dock-link" active-class="floating-dock-link--active">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5" aria-hidden="true">
          <path d="M4 20V11M10 20V5M16 20v-7M22 20H2" />
        </svg>
        <span>Stats</span>
      </NuxtLink>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useActivityModal } from '~/composables/useActivityModal'
import { useAuth } from '~/composables/useAuth'

const modal = useActivityModal()
const { user } = useAuth()

function onFabClick() {
  if (user.value) {
    modal.open()
  } else {
    navigateTo('/signup')
  }
}
</script>
