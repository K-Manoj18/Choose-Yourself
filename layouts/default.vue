<template>
  <div class="relative flex min-h-screen flex-col">
    <AppBackground />
    <AppHeader />
    <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-28 sm:px-6 sm:py-7 lg:pb-14 lg:px-8">
      <slot />
    </main>

    <!-- Desktop Floating Action Button (FAB) -->
    <button
      v-if="user"
      type="button"
      class="fixed bottom-7 right-7 z-40 hidden lg:inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#6246EA] to-[#866DFF] px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-[#6246EA]/35 transition-all hover:scale-105 hover:brightness-105 active:scale-95"
      aria-label="Add new activity"
      @click="modal.open()"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
      <span>New activity</span>
    </button>

    <footer class="mx-auto w-full max-w-7xl px-4 pb-28 text-center sm:px-6 lg:pb-8 lg:px-8">
      <div class="mx-auto mb-4 h-px w-40 holographic-line" />
      <p class="font-mono-ui text-[0.68rem] uppercase tracking-[0.14em] text-dim">
        Choose Yourself · Your life, your choices
      </p>
    </footer>

    <!-- Mobile Navigation with Center FAB -->
    <MobileNavigation />

    <!-- Global Activity Modal -->
    <ActivityModal />

    <!-- Global Notifications -->
    <SystemNotification
      v-if="notification.message"
      :key="notification.message + notification.type"
      :type="notification.type"
      :message="notification.message"
      :closable="notification.closable"
      :duration="notification.duration"
      @close="clearNotification"
    />
  </div>
</template>

<script setup lang="ts">
import AppBackground from '~/components/cyber/AppBackground.vue'
import AppHeader from '~/components/layout/AppHeader.vue'
import MobileNavigation from '~/components/layout/MobileNavigation.vue'
import ActivityModal from '~/components/activities/ActivityModal.vue'
import SystemNotification from '~/components/system/SystemNotification.vue'
import { useActivityModal } from '~/composables/useActivityModal'
import { useAuth } from '~/composables/useAuth'
import { useNotification } from '~/composables/useNotification'

const modal = useActivityModal()
const { user } = useAuth()
const { notification, clearNotification } = useNotification()

onMounted(() => usePreferences().load())
</script>
