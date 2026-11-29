<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { gsap, prefersReducedMotion } from '@/lib/gsap'

const glowRef = ref<HTMLElement | null>(null)
const cleanups: (() => void)[] = []

onMounted(() => {
  // 仅桌面精确指针 + 未开启减少动效时启用
  if (!window.matchMedia('(pointer: fine)').matches || prefersReducedMotion()) return

  const el = glowRef.value
  if (!el) return
  el.style.display = 'block'

  const xTo = gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3.out' })
  const yTo = gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' })

  const onMove = (e: PointerEvent) => {
    xTo(e.clientX)
    yTo(e.clientY)
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  cleanups.push(() => window.removeEventListener('pointermove', onMove))
})

onUnmounted(() => cleanups.forEach((fn) => fn()))
</script>

<template>
  <div ref="glowRef" class="cursor-glow" aria-hidden="true" />
</template>

<style scoped>
.cursor-glow {
  display: none;
  position: fixed;
  top: -140px;
  left: -140px;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  pointer-events: none;
  z-index: 3;
  opacity: 0.9;
  background: radial-gradient(
    circle,
    color-mix(in oklab, var(--accent-2) 20%, transparent),
    transparent 62%
  );
  will-change: transform;
}
</style>
