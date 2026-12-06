<template>
  <header class="cyber-header">
    <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
      <NuxtLink to="/" class="flex shrink-0 items-center" aria-label="Choose Yourself home">
        <BrandMark />
      </NuxtLink>

      <nav class="hidden items-center gap-1 lg:flex" aria-label="Primary">
        <NuxtLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="cyber-nav-link"
          active-class="cyber-nav-link--active"
        >
          {{ l.label }}
        </NuxtLink>
      </nav>

      <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <!-- Theme Toggle -->
        <button
          type="button"
          class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cyber-line bg-cyber-panel-2/80 text-cyber-ink transition-all hover:border-cyber-line-strong active:scale-95 sm:h-9 sm:w-9"
          :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
          :title="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
          @click="toggleTheme"
        >
          <svg v-if="isDark" class="h-4 w-4 text-cyber-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <svg v-else class="h-4 w-4 text-cyber-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        </button>

        <template v-if="user">
          <NuxtLink
            to="/settings"
            class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cyber-line bg-cyber-panel-2/80 text-cyber-muted transition-colors hover:text-cyber-ink sm:h-9 sm:w-9 lg:hidden"
            aria-label="Settings"
            title="Settings"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </NuxtLink>

          <NuxtLink
            v-if="route.path === '/'"
            to="/dashboard"
            class="cyber-button cyber-button--primary cyber-button--sm hidden sm:inline-flex"
          >
            Dashboard
          </NuxtLink>
          <button type="button" class="cyber-button cyber-button--ghost cyber-button--sm !px-2.5 sm:!px-3" @click="signOut">Log out</button>
        </template>
        <template v-else>
          <NuxtLink to="/login" class="cyber-button cyber-button--ghost cyber-button--sm !px-2 sm:!px-3">Log in</NuxtLink>
          <NuxtLink to="/signup" class="cyber-button cyber-button--primary cyber-button--sm !px-2.5 sm:!px-3.5">Sign up</NuxtLink>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import BrandMark from './BrandMark.vue'
import { usePreferences } from '~/composables/usePreferences'
import { useAuth } from '~/composables/useAuth'

const route = useRoute()

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/activities', label: 'Activities' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/statistics', label: 'Statistics' },
  { to: '/settings', label: 'Settings' }
]

const { isDark, toggleTheme } = usePreferences()
const { user, signOut, init } = useAuth()

onMounted(() => init())
</script>
