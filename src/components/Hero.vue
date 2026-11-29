<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { profile } from '@/data/profile'
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap'
import { scrollToId } from '@/lib/scroll'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)
const statsRef = ref<HTMLElement | null>(null)
const typed = ref('')

/* ---------- 打字机 ---------- */
const titles = profile.typewriterTitles
let typeTimer: ReturnType<typeof setTimeout> | undefined

function startTypewriter() {
  let titleIndex = 0
  let charIndex = 0
  let deleting = false

  const tick = () => {
    const current = titles[titleIndex]
    if (!deleting) {
      charIndex++
      typed.value = current.slice(0, charIndex)
      if (charIndex === current.length) {
        deleting = true
        typeTimer = setTimeout(tick, 1800)
        return
      }
      typeTimer = setTimeout(tick, 110)
    } else {
      charIndex--
      typed.value = current.slice(0, charIndex)
      if (charIndex === 0) {
        deleting = false
        titleIndex = (titleIndex + 1) % titles.length
        typeTimer = setTimeout(tick, 350)
        return
      }
      typeTimer = setTimeout(tick, 42)
    }
  }
  tick()
}

/* ---------- 关键数字滚动 ---------- */
function setStats(final: boolean) {
  statsRef.value?.querySelectorAll<HTMLElement>('.stat-value').forEach((el) => {
    el.textContent = `${el.dataset.value}${final ? el.dataset.suffix ?? '' : ''}`
  })
}

function runCountUp() {
  statsRef.value?.querySelectorAll<HTMLElement>('.stat-value').forEach((el, i) => {
    const target = Number(el.dataset.value ?? 0)
    const suffix = el.dataset.suffix ?? ''
    const state = { v: 0 }
    gsap.to(state, {
      v: target,
      duration: 1.6,
      delay: i * 0.12,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = `${Math.round(state.v)}${suffix}`
      },
    })
  })
}

/* ---------- Canvas 粒子背景 ---------- */
let cleanupCanvas: (() => void) | null = null

function initParticles(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  interface P {
    x: number
    y: number
    vx: number
    vy: number
  }

  let width = 0
  let height = 0
  let parts: P[] = []
  let raf = 0
  let running = true
  const mouse = { x: -1e4, y: -1e4 }

  const spawn = (): P => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
  })

  const resize = () => {
    const rect = canvas.parentElement?.getBoundingClientRect()
    if (!rect) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = rect.width
    height = rect.height
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const count = Math.min(110, Math.round((width * height) / 16000))
    parts = Array.from({ length: count }, spawn)
  }

  const draw = () => {
    ctx.clearRect(0, 0, width, height)

    for (const p of parts) {
      p.x += p.vx
      p.y += p.vy
      if (p.x < -20) p.x = width + 20
      if (p.x > width + 20) p.x = -20
      if (p.y < -20) p.y = height + 20
      if (p.y > height + 20) p.y = -20

      // 鼠标附近的粒子轻微被推开
      const dx = p.x - mouse.x
      const dy = p.y - mouse.y
      const distSq = dx * dx + dy * dy
      if (distSq < 120 * 120 && distSq > 0.01) {
        const dist = Math.sqrt(distSq)
        const force = ((120 - dist) / 120) * 0.6
        p.x += (dx / dist) * force
        p.y += (dy / dist) * force
      }
    }

    // 连线
    for (let i = 0; i < parts.length; i++) {
      const a = parts[i]
      for (let j = i + 1; j < parts.length; j++) {
        const b = parts[j]
        const dx = a.x - b.x
        const dy = a.y - b.y
        const distSq = dx * dx + dy * dy
        if (distSq < 120 * 120) {
          const alpha = (1 - Math.sqrt(distSq) / 120) * 0.32
          ctx.strokeStyle = `rgba(129, 140, 248, ${alpha})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        }
      }
    }

    // 粒子
    for (const p of parts) {
      ctx.fillStyle = 'rgba(148, 163, 253, 0.75)'
      ctx.beginPath()
      ctx.arc(p.x, p.y, 1.3, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const loop = () => {
    if (!running) return
    draw()
    raf = requestAnimationFrame(loop)
  }

  resize()

  if (prefersReducedMotion()) {
    draw() // 静态一帧
  } else {
    raf = requestAnimationFrame(loop)
  }

  const onResize = () => {
    resize()
    if (prefersReducedMotion()) draw()
  }
  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    mouse.x = e.clientX - rect.left
    mouse.y = e.clientY - rect.top
  }
  const onLeave = () => {
    mouse.x = -1e4
    mouse.y = -1e4
  }

  window.addEventListener('resize', onResize)
  canvas.parentElement?.addEventListener('pointermove', onMove, { passive: true })
  canvas.parentElement?.addEventListener('pointerleave', onLeave)

  // 滚出视口 / 标签页隐藏时暂停渲染
  const visibility = new IntersectionObserver(([entry]) => {
    const shouldRun = entry.isIntersecting && !document.hidden && !prefersReducedMotion()
    if (shouldRun && !running) {
      running = true
      raf = requestAnimationFrame(loop)
    } else if (!shouldRun && running) {
      running = false
      cancelAnimationFrame(raf)
    }
  })
  visibility.observe(canvas)

  const onTab = () => {
    if (document.hidden && running) {
      running = false
      cancelAnimationFrame(raf)
    }
  }
  document.addEventListener('visibilitychange', onTab)

  cleanupCanvas = () => {
    running = false
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', onResize)
    document.removeEventListener('visibilitychange', onTab)
    visibility.disconnect()
  }
}

/* ---------- 生命周期与动画编排 ---------- */
const triggers: ScrollTrigger[] = []

onMounted(() => {
  const canvas = canvasRef.value
  if (canvas) initParticles(canvas)

  if (prefersReducedMotion()) {
    typed.value = titles[0]
    setStats(true)
    return
  }

  startTypewriter()

  if (statsRef.value) {
    triggers.push(
      ScrollTrigger.create({
        trigger: statsRef.value,
        start: 'top 88%',
        once: true,
        onEnter: runCountUp,
      }),
    )
  }

  if (contentRef.value) {
    gsap.to(contentRef.value, {
      yPercent: -14,
      opacity: 0.15,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom 30%',
        scrub: true,
      },
    })
  }
})

onBeforeUnmount(() => {
  clearTimeout(typeTimer)
  triggers.forEach((t) => t.kill())
  cleanupCanvas?.()
})
</script>

<template>
  <section id="hero" class="hero">
    <canvas ref="canvasRef" class="hero-canvas" aria-hidden="true" />
    <div class="hero-glow hero-glow-1" aria-hidden="true" />
    <div class="hero-glow hero-glow-2" aria-hidden="true" />
    <div class="hero-grid" aria-hidden="true" />

    <div ref="contentRef" class="container hero-content">
      <p class="hero-hello mono" v-reveal>// Hello World，我是</p>
      <h1 class="hero-name" v-reveal="0.1">
        {{ profile.name }}
        <span class="hero-name-en mono">{{ profile.englishName }}</span>
      </h1>
      <p class="hero-role mono" v-reveal="0.2">
        <span class="prompt">&gt;</span>
        <span class="typed">{{ typed }}</span><span class="type-caret" aria-hidden="true" />
      </p>
      <p class="hero-tagline" v-reveal="0.3">{{ profile.tagline }}</p>

      <div ref="statsRef" class="hero-stats" v-reveal="0.4">
        <div v-for="s in profile.stats" :key="s.label" class="stat">
          <span class="stat-value" :data-value="s.value" :data-suffix="s.suffix">0</span>
          <span class="stat-label">{{ s.label }}</span>
        </div>
      </div>

      <div class="hero-cta" v-reveal="0.5">
        <button class="btn btn-primary" @click="scrollToId('experience')">查看经历 ↓</button>
        <button class="btn btn-ghost" @click="scrollToId('about')">联系我</button>
      </div>
    </div>

    <button class="hero-scroll-hint" aria-label="向下滚动" @click="scrollToId('experience')">
      <span class="mono">SCROLL</span>
      <span class="hint-track"><i /></span>
    </button>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding-top: var(--nav-h);
  overflow: hidden;
}

.hero-canvas {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.hero-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  pointer-events: none;
  z-index: 0;
  animation: glow-float 14s ease-in-out infinite alternate;
}
.hero-glow-1 {
  width: 44vw;
  height: 44vw;
  top: -12%;
  right: -10%;
  background: color-mix(in oklab, var(--accent-2) 22%, transparent);
}
.hero-glow-2 {
  width: 36vw;
  height: 36vw;
  bottom: -14%;
  left: -8%;
  background: color-mix(in oklab, var(--accent) 16%, transparent);
  animation-delay: -7s;
}
@keyframes glow-float {
  from {
    transform: translate3d(0, 0, 0) scale(1);
  }
  to {
    transform: translate3d(-4%, 6%, 0) scale(1.12);
  }
}

.hero-grid {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-image:
    linear-gradient(var(--border) 1px, transparent 1px),
    linear-gradient(90deg, var(--border) 1px, transparent 1px);
  background-size: 72px 72px;
  mask-image: radial-gradient(ellipse 75% 65% at 50% 45%, #000 20%, transparent 75%);
  -webkit-mask-image: radial-gradient(ellipse 75% 65% at 50% 45%, #000 20%, transparent 75%);
  opacity: 0.45;
}

.hero-content {
  position: relative;
  z-index: 1;
  text-align: center;
  padding-block: 90px 70px;
}

.hero-hello {
  color: var(--accent);
  font-size: 15px;
  letter-spacing: 0.18em;
  margin-bottom: 18px;
}

.hero-name {
  font-size: clamp(46px, 9vw, 88px);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: 0.02em;
}
.hero-name-en {
  display: block;
  font-size: clamp(12px, 1.6vw, 15px);
  font-weight: 500;
  letter-spacing: 0.55em;
  color: var(--text-faint);
  margin-top: 10px;
}

.hero-role {
  margin-top: 26px;
  font-size: clamp(17px, 2.4vw, 21px);
  color: var(--text);
  min-height: 1.8em;
}
.hero-role .prompt {
  color: var(--accent-3);
  margin-right: 10px;
}
.type-caret {
  display: inline-block;
  width: 10px;
  height: 1.15em;
  margin-left: 7px;
  vertical-align: text-bottom;
  background: var(--accent);
  animation: caret-blink 1s steps(1) infinite;
}
@keyframes caret-blink {
  50% {
    opacity: 0;
  }
}

.hero-tagline {
  max-width: 620px;
  margin: 22px auto 0;
  color: var(--text-secondary);
  font-size: 15.5px;
}

.hero-stats {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: clamp(28px, 6vw, 64px);
  margin-top: 46px;
}
.stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.stat-value {
  font-family: var(--font-mono);
  font-size: clamp(26px, 3.6vw, 34px);
  font-weight: 700;
  background: var(--gradient-text);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-variant-numeric: tabular-nums;
}
.stat-label {
  font-size: 13px;
  color: var(--text-faint);
}

.hero-cta {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 44px;
  flex-wrap: wrap;
}

.hero-scroll-hint {
  position: absolute;
  left: 50%;
  bottom: 26px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: var(--text-faint);
  font-size: 11px;
  letter-spacing: 0.3em;
  z-index: 1;
  transition: color 0.3s ease;
}
.hero-scroll-hint:hover {
  color: var(--accent);
}
.hint-track {
  width: 1.5px;
  height: 44px;
  background: var(--border-strong);
  border-radius: 2px;
  overflow: hidden;
  position: relative;
}
.hint-track i {
  position: absolute;
  left: 0;
  top: -40%;
  width: 100%;
  height: 40%;
  border-radius: 2px;
  background: var(--accent);
  animation: hint-drop 1.8s var(--ease-out) infinite;
}
@keyframes hint-drop {
  to {
    top: 110%;
  }
}

/* 小屏 / 矮视口：数据改 2×2 网格，隐藏与按钮重叠的滚动提示 */
@media (max-width: 560px) {
  .hero-stats {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px 12px;
    justify-items: center;
  }
}
@media (max-height: 860px) {
  .hero-scroll-hint {
    display: none;
  }
}
</style>
