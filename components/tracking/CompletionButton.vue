<template>
  <button
    type="button"
    :disabled="loading || disabled"
    :aria-pressed="completed"
    :aria-label="completed ? `Undo completion for ${name}` : `Mark ${name} complete`"
    class="completion-button"
    :class="{ 'completion-button--done': completed }"
    @click="$emit('toggle')"
  >
    <span v-if="loading" class="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
    <svg v-else-if="completed" class="animate-pop-in" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="m4 10.5 4 4 8-9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="m4 10.5 4 4 8-9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </button>
</template>

<script setup lang="ts">
defineProps<{ completed: boolean; loading?: boolean; disabled?: boolean; name: string }>()
defineEmits<{ toggle: [] }>()
</script>
