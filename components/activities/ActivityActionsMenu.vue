<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="cyber-button cyber-button--ghost cyber-button--icon !h-8 !w-8 !rounded-lg text-base"
      aria-haspopup="menu"
      :aria-expanded="open"
      aria-label="Activity actions"
      @click.stop="open = !open"
    >
      ⋯
    </button>
    <div v-if="open" role="menu" class="cyber-menu top-full mt-2">
      <button type="button" role="menuitem" class="cyber-menu__item" @click="act('open')">
        <span aria-hidden="true">◷</span> View history
      </button>
      <button type="button" role="menuitem" class="cyber-menu__item" @click="act('edit')">
        <span aria-hidden="true">✎</span> Edit
      </button>
      <button type="button" role="menuitem" class="cyber-menu__item" @click="act('archive')">
        <span aria-hidden="true">▣</span> Archive
      </button>
      <button type="button" role="menuitem" class="cyber-menu__item cyber-menu__item--danger" @click="act('delete')">
        <span aria-hidden="true">✕</span> Delete…
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ activity: Record<string, unknown> }>()
const emit = defineEmits(['edit', 'archive', 'delete', 'open'])
const open = ref(false)
const root = ref<HTMLElement | null>(null)

function act(k: 'edit' | 'archive' | 'delete' | 'open') {
  open.value = false
  emit(k as 'open')
}

function onDocumentClick(event: MouseEvent) {
  if (!open.value) return
  const target = event.target as Node | null
  if (root.value && target && !root.value.contains(target)) open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>
