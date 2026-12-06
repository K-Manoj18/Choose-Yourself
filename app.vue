<template>
  <NuxtLayout>
    <NuxtPage :transition="{ name: 'page', mode: 'out-in' }" />
  </NuxtLayout>
</template>

<script setup lang="ts">
const { isDark } = usePreferences()

useHead({
  htmlAttrs: {
    lang: 'en',
    class: () => (isDark.value ? 'dark' : 'light')
  },
  meta: [
    {
      name: 'theme-color',
      content: () => (isDark.value ? '#100F1C' : '#F3F1FC')
    }
  ]
})
</script>
