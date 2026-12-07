<template>
  <div ref="root" class="relative shrink-0">
    <button
      ref="trigger"
      type="button"
      class="cyber-button cyber-button--ghost cyber-button--icon !h-8 !w-8 !rounded-lg text-base"
      aria-haspopup="menu"
      :aria-expanded="open"
      aria-label="Activity actions"
      @click.stop="toggleMenu"
    >
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="5" cy="12" r="2" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="19" cy="12" r="2" />
      </svg>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="menuEl"
        role="menu"
        class="cyber-menu animate-pop-in"
        :style="menuStyle"
      >
        <button type="button" role="menuitem" class="cyber-menu__item" @click="act('open')">
          <svg class="h-4 w-4 shrink-0 text-cyber-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          <span>View history</span>
        </button>
        <button type="button" role="menuitem" class="cyber-menu__item" @click="act('edit')">
          <svg class="h-4 w-4 shrink-0 text-cyber-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <span>Edit</span>
        </button>
        <button type="button" role="menuitem" class="cyber-menu__item" @click="act('archive')">
          <svg class="h-4 w-4 shrink-0 text-cyber-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect width="20" height="5" x="2" y="3" rx="1" />
            <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
            <path d="M10 12h4" />
          </svg>
          <span>Archive</span>
        </button>
        <button type="button" role="menuitem" class="cyber-menu__item cyber-menu__item--danger" @click="act('delete')">
          <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 6h18" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
          <span>Delete…</span>
        </button>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
defineProps<{ activity: Record<string, unknown> }>()
const emit = defineEmits(['edit', 'archive', 'delete', 'open'])

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLElement | null>(null)
const menuEl = ref<HTMLElement | null>(null)
const menuPos = ref({ top: 0, left: 0, openUp: false })

const MENU_WIDTH = 184
const MENU_EST_HEIGHT = 188

const menuStyle = computed(() => ({
  position: 'fixed' as const,
  top: `${menuPos.value.top}px`,
  left: `${menuPos.value.left}px`,
  transform: menuPos.value.openUp ? 'translateY(-100%)' : undefined,
  zIndex: 80
}))

function updatePosition() {
  if (!trigger.value || !import.meta.client) return
  const rect = trigger.value.getBoundingClientRect()
  const spaceBelow = window.innerHeight - rect.bottom
  const openUp = spaceBelow < MENU_EST_HEIGHT && rect.top > MENU_EST_HEIGHT
  const left = Math.max(12, Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 12))
  const top = openUp ? rect.top - 8 : rect.bottom + 8
  menuPos.value = { top, left, openUp }
}

function toggleMenu() {
  if (open.value) {
    open.value = false
    return
  }
  updatePosition()
  open.value = true
}

function act(k: 'edit' | 'archive' | 'delete' | 'open') {
  open.value = false
  emit(k as 'open')
}

function onDocumentClick(event: MouseEvent) {
  if (!open.value) return
  const target = event.target as Node | null
  if (!target) return
  if (root.value?.contains(target) || menuEl.value?.contains(target)) return
  open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

function closeOnViewportChange() {
  if (open.value) open.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', closeOnViewportChange, true)
  window.addEventListener('resize', closeOnViewportChange)
})

onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', closeOnViewportChange, true)
  window.removeEventListener('resize', closeOnViewportChange)
})
</script>
