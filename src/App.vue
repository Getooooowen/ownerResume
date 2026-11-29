<script setup lang="ts">
// @ts-nocheck
import { onMounted, onUnmounted } from 'vue'
import Lenis from 'lenis'
import About from '@/components/About.vue'
import Blog from '@/components/Blog.vue'
import CursorGlow from '@/components/CursorGlow.vue'
import Hero from '@/components/Hero.vue'
import NavBar from '@/components/NavBar.vue'
import Projects from '@/components/Projects.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import Skills from '@/components/Skills.vue'
import Timeline from '@/components/Timeline.vue'
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap'
import { setLenis } from '@/lib/scroll'

let tickerFn: ((time: number) => void) | null = null
let lenis: Lenis | null = null

onMounted(() => {
  // 用户开启「减少动态效果」时不启用平滑滚动
  if (prefersReducedMotion()) return

  lenis = new Lenis({ lerp: 0.11 })
  lenis.on('scroll', ScrollTrigger.update)
  tickerFn = (time) => lenis?.raf(time * 1000)
  gsap.ticker.add(tickerFn)
  gsap.ticker.lagSmoothing(0)
  setLenis(lenis)
})

onUnmounted(() => {
  if (tickerFn) gsap.ticker.remove(tickerFn)
  lenis?.destroy()
  setLenis(null)
})
</script>

<template>
  <CursorGlow />
  <NavBar />
  <main>
    <Hero />
    <Timeline />
    <Skills />
    <Projects />
    <Blog />
    <About />
  </main>
  <SiteFooter />
</template>
