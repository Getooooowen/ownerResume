<script setup lang="ts">
// @ts-nocheck
defineProps<{
  kicker: string
  title: string
  desc?: string
}>()
</script>

<template>
  <header class="section-head" v-reveal>
    <p class="kicker mono">{{ kicker }}</p>
    <h2 class="section-title">{{ title }}</h2>
    <p v-if="desc" class="section-desc">{{ desc }}</p>
  </header>
</template>
