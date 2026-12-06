<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      :aria-label="initialData?.id ? 'Edit activity' : 'New activity'"
      @click.self="close"
    >
      <div
        class="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-y-auto rounded-t-3xl border border-cyber-line bg-cyber-panel shadow-2xl animate-pop-in sm:max-h-[88vh] sm:rounded-3xl"
      >
        <div class="sticky top-0 z-10 flex items-center justify-between border-b border-cyber-line bg-cyber-panel/95 px-5 py-4 backdrop-blur-md">
          <div class="flex items-center gap-3">
            <button
              type="button"
              class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cyber-line bg-cyber-panel-2 text-cyber-muted transition-colors hover:text-cyber-ink"
              aria-label="Close modal"
              @click="close"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            <div>
              <h2 class="font-display text-lg font-bold text-cyber-ink">
                {{ initialData?.id ? 'Edit activity' : 'New activity' }}
              </h2>
              <p class="text-xs text-cyber-muted">Track anything you choose</p>
            </div>
          </div>
          <button
            type="button"
            class="rounded-full px-3 py-1.5 text-xs font-semibold text-cyber-muted transition-colors hover:bg-cyber-panel-2 hover:text-cyber-ink"
            @click="close"
          >
            Cancel
          </button>
        </div>

        <div class="p-5 sm:p-6">
          <ActivityForm
            :key="initialData?.id || 'new'"
            :initial="initialData"
            :in-modal="true"
            :busy="saving"
            :server-error="saveError"
            @save="onSave"
            @cancel="close"
          />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import ActivityForm from './ActivityForm.vue'
import { useActivityModal } from '~/composables/useActivityModal'
import { useActivities } from '~/composables/useActivities'
import { useNotification } from '~/composables/useNotification'

const { isOpen, initialData, close, notifySaved } = useActivityModal()
const { create, update } = useActivities()
const { showNotification } = useNotification()

const saving = ref(false)
const saveError = ref('')

watch(isOpen, (open) => {
  if (open) saveError.value = ''
})

async function onSave(payload: Record<string, unknown>) {
  saving.value = true
  saveError.value = ''
  try {
    if (initialData.value?.id) {
      await update(initialData.value.id, payload)
      showNotification('success', 'Activity updated')
    } else {
      await create(payload)
      showNotification('success', 'Activity created')
    }
    notifySaved()
    close()
  } catch (err: unknown) {
    saveError.value = normErr(err)
  } finally {
    saving.value = false
  }
}
</script>
