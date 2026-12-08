<template>
  <aside
    v-if="user"
    class="cyber-sidebar hidden lg:flex lg:w-64 lg:flex-col"
    aria-label="Sidebar"
  >
    <div class="flex h-16 shrink-0 items-center border-b border-cyber-line px-5">
      <NuxtLink to="/" class="flex items-center" aria-label="Choose Yourself home">
        <BrandMark />
      </NuxtLink>
    </div>

    <div class="flex flex-1 flex-col justify-between overflow-y-auto px-3.5 py-5">
      <nav class="space-y-1" aria-label="Primary">
        <NuxtLink
          v-for="item in links"
          :key="item.to"
          :to="item.to"
          class="cyber-sidebar-link"
          active-class="cyber-sidebar-link--active"
        >
          <svg
            class="h-[18px] w-[18px] shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <template v-if="item.icon === 'dashboard'">
              <path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8.5Z" />
            </template>
            <template v-else-if="item.icon === 'activities'">
              <rect x="4" y="4" width="16" height="16" rx="4" />
              <path d="m8.5 12 2.4 2.4 4.6-5" />
            </template>
            <template v-else-if="item.icon === 'calendar'">
              <path d="M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
              <path d="M8 3v4M16 3v4M4 9h16" />
            </template>
            <template v-else-if="item.icon === 'statistics'">
              <path d="M4 20V11M10 20V5M16 20v-7M22 20H2" />
            </template>
            <template v-else>
              <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065Z" />
              <circle cx="12" cy="12" r="3" />
            </template>
          </svg>
          <span>{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <div class="space-y-3 border-t border-cyber-line pt-4">
        <button
          type="button"
          class="cyber-button cyber-button--primary w-full !rounded-xl !py-2.5"
          @click="modal.open()"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span>New activity</span>
        </button>

        <div v-if="user.email" class="rounded-xl border border-cyber-line bg-cyber-panel-2 px-3 py-2">
          <p class="text-[0.68rem] font-medium text-dim">Signed in as</p>
          <p class="truncate text-xs font-semibold text-cyber-ink">{{ user.email }}</p>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import BrandMark from './BrandMark.vue'
import { useActivityModal } from '~/composables/useActivityModal'
import { useAuth } from '~/composables/useAuth'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/activities', label: 'Activities', icon: 'activities' },
  { to: '/calendar', label: 'Calendar', icon: 'calendar' },
  { to: '/statistics', label: 'Statistics', icon: 'statistics' },
  { to: '/settings', label: 'Settings', icon: 'settings' }
] as const

const modal = useActivityModal()
const { user } = useAuth()
</script>
