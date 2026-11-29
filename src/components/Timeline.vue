<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { experiences } from '@/data/profile'
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap'
import SectionHeader from './SectionHeader.vue'

const listRef = ref<HTMLElement | null>(null)
const progressRef = ref<HTMLElement | null>(null)
const activeIndex = ref(-1)

let triggers: ScrollTrigger[] = []

onMounted(() => {
  if (prefersReducedMotion()) {
    activeIndex.value = 0
    if (progressRef.value) progressRef.value.style.transform = 'scaleY(1)'
    return
  }

  // 进度线随滚动生长
  if (progressRef.value && listRef.value) {
    const tween = gsap.fromTo(
      progressRef.value,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: listRef.value,
          start: 'top 72%',
          end: 'bottom 62%',
          scrub: 0.5,
        },
      },
    )
    if (tween.scrollTrigger) triggers.push(tween.scrollTrigger)
  }

  // 当前视口中心的章节高亮
  listRef.value?.querySelectorAll<HTMLElement>('.chapter').forEach((el, i) => {
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: 'top 62%',
        end: 'bottom 38%',
        onToggle: (self) => {
          if (self.isActive) activeIndex.value = i
        },
      }),
    )
  })
})

onUnmounted(() => triggers.forEach((t) => t.kill()))
</script>

<template>
  <section id="experience" class="section">
    <div class="container">
      <SectionHeader
        kicker="CAREER PATH"
        title="工作经历"
        desc="三段经历，一条主线：把复杂的交互做简单，把重复的工作自动化。"
      />

      <div ref="listRef" class="timeline">
        <div ref="progressRef" class="rail-progress" aria-hidden="true" />

        <article
          v-for="(e, i) in experiences"
          :key="e.company"
          class="chapter card"
          :class="{ active: i === activeIndex, lit: i <= activeIndex }"
          v-reveal="i * 0.06"
        >
          <header class="chapter-head">
            <span class="period mono">{{ e.period }}</span>
            <div class="head-main">
              <h3 class="company">{{ e.company }}</h3>
              <p class="role">{{ e.role }}</p>
            </div>
          </header>

          <p class="summary">{{ e.summary }}</p>

          <ul class="highlights">
            <li v-for="h in e.highlights" :key="h">{{ h }}</li>
          </ul>

          <div class="tags">
            <span v-for="t in e.tech" :key="t" class="tag mono">{{ t }}</span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.timeline {
  position: relative;
  padding-left: 72px;
  display: grid;
  gap: 44px;
}

/* 左侧轨道 */
.timeline::before {
  content: '';
  position: absolute;
  left: 27px;
  top: 10px;
  bottom: 10px;
  width: 2px;
  border-radius: 2px;
  background: var(--border-strong);
}
.rail-progress {
  position: absolute;
  left: 27px;
  top: 10px;
  bottom: 10px;
  width: 2px;
  border-radius: 2px;
  background: linear-gradient(180deg, var(--accent), var(--accent-2));
  transform: scaleY(0);
  transform-origin: top;
  will-change: transform;
}

/* 章节圆点 */
.chapter {
  position: relative;
  padding: 28px 32px;
}
.chapter::before {
  content: '';
  position: absolute;
  left: -52px;
  top: 32px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid var(--border-strong);
  background: var(--bg);
  z-index: 1;
  transition: border-color 0.35s ease, background-color 0.35s ease, box-shadow 0.35s ease;
}
.chapter.lit::before {
  border-color: var(--accent-2);
  background: color-mix(in oklab, var(--accent-2) 40%, var(--bg));
}
.chapter.active::before {
  border-color: var(--accent);
  background: var(--accent);
  box-shadow:
    0 0 0 6px color-mix(in oklab, var(--accent) 16%, transparent),
    0 0 18px color-mix(in oklab, var(--accent) 60%, transparent);
}
.chapter.active {
  border-color: color-mix(in oklab, var(--accent) 32%, var(--border));
  box-shadow: var(--shadow-card);
}

.chapter-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}
.period {
  align-self: flex-start;
  font-size: 13px;
  color: var(--accent);
  background: var(--accent-soft);
  border: 1px solid color-mix(in oklab, var(--accent) 28%, transparent);
  border-radius: 999px;
  padding: 3px 14px;
}
.company {
  font-size: 21px;
  font-weight: 700;
}
.role {
  font-size: 14px;
  color: var(--text-secondary);
}

.summary {
  color: var(--text-secondary);
  font-size: 15px;
  margin-bottom: 16px;
}

.chapter .highlights {
  margin-bottom: 20px;
}

@media (max-width: 720px) {
  .timeline {
    padding-left: 38px;
  }
  .timeline::before,
  .rail-progress {
    left: 11px;
  }
  .chapter::before {
    left: -33px;
  }
  .chapter {
    padding: 22px 22px;
  }
}
</style>
