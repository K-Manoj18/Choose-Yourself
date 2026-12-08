<template>
  <div class="relative flex min-h-screen flex-col">
    <AppBackground />
    <AppSidebar />
    <AppHeader />
    <div class="flex flex-1 flex-col transition-[padding] duration-200" :class="{ 'lg:pl-64': !!user }">
      <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-28 sm:px-6 sm:py-7 lg:pb-14 lg:px-8">
        <slot />
      </main>

      <footer class="mx-auto w-full max-w-7xl px-4 pb-28 text-center sm:px-6 lg:pb-8 lg:px-8">
        <div class="mx-auto mb-4 h-px w-32 bg-cyber-line" />
        <p class="text-xs text-dim">
          Choose Yourself
        </p>
      </footer>
    </div>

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
import AppSidebar from '~/components/layout/AppSidebar.vue'
import MobileNavigation from '~/components/layout/MobileNavigation.vue'
import ActivityModal from '~/components/activities/ActivityModal.vue'
import SystemNotification from '~/components/system/SystemNotification.vue'
import { useAuth } from '~/composables/useAuth'
import { useNotification } from '~/composables/useNotification'

const { user } = useAuth()
const { notification, clearNotification } = useNotification()

onMounted(() => usePreferences().load())
</script>
