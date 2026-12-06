<template>
  <div class="app-bg" aria-hidden="true">
    <div class="app-bg__grid" />
    <div class="app-bg__glow app-bg__glow--one" />
    <div class="app-bg__glow app-bg__glow--two" />
    <!-- Subtle organic curve line matching reference background -->
    <svg class="pointer-events-none absolute -left-24 top-12 h-[34rem] w-[34rem] opacity-40 dark:opacity-10" viewBox="0 0 400 400" fill="none">
      <circle cx="170" cy="170" r="150" stroke="white" stroke-width="1.5" />
    </svg>
    <svg class="pointer-events-none absolute -right-24 bottom-8 h-[30rem] w-[30rem] opacity-35 dark:opacity-10" viewBox="0 0 400 400" fill="none">
      <circle cx="220" cy="220" r="160" stroke="white" stroke-width="1.5" />
    </svg>
    <div class="app-bg__vignette" />
  </div>
</template>
