<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import { projects } from '@/data/profile'
import type { Project } from '@/data/profile'
import { lockScroll } from '@/lib/scroll'
import ProjectModal from './ProjectModal.vue'
import SectionHeader from './SectionHeader.vue'

const current = ref<Project | null>(null)
const open = (p: Project) => {
  current.value = p
}
const close = () => {
  current.value = null
}

watch(current, (p) => lockScroll(!!p))
onUnmounted(() => lockScroll(false))
</script>

<template>
  <section id="projects" class="section">
    <div class="container">
      <SectionHeader
        kicker="PROJECTS"
        title="代表项目"
        desc="三个最能说明问题的项目：C 端小程序、B 端小程序、PC 中后台，覆盖前端主战场。"
      />

      <article
        v-for="(p, i) in projects"
        :key="p.name"
        class="project"
        v-reveal
      >
        <div class="project-visual" aria-hidden="true">
          <span class="pv-index mono">{{ String(i + 1).padStart(2, '0') }}</span>
          <div class="pv-code mono">
            <span
              v-for="n in 5"
              :key="n"
              class="pv-line"
              :style="{ width: 42 + ((n * 17 + i * 13) % 52) + '%' }"
            />
          </div>
          <span class="pv-caption mono">// screenshot</span>
        </div>

        <div class="project-info">
          <p class="p-period mono">{{ p.period }} · {{ p.role }}</p>
          <h3 class="p-name">{{ p.name }}</h3>
          <p class="p-tagline">{{ p.tagline }}</p>

          <div class="p-metrics project-metrics">
            <div v-for="m in p.metrics" :key="m.label" class="metric">
              <span class="metric-value">{{ m.value }}</span>
              <span class="metric-label">{{ m.label }}</span>
            </div>
          </div>

          <div class="tags">
            <span v-for="t in p.tech.slice(0, 5)" :key="t" class="tag mono">{{ t }}</span>
          </div>

          <div class="p-actions">
            <button class="btn btn-primary btn-sm" @click="open(p)">查看详情</button>
            <a
              v-if="p.link"
              class="btn btn-ghost btn-sm"
              :href="p.link"
              target="_blank"
              rel="noreferrer"
            >
              访问链接 ↗
            </a>
          </div>
        </div>
      </article>
    </div>
  </section>

  <Teleport to="body">
    <ProjectModal v-if="current" :project="current" @close="close" />
  </Teleport>
</template>

<style scoped>
.project {
  display: grid;
  grid-template-columns: 5fr 6fr;
  gap: clamp(28px, 5vw, 52px);
  align-items: center;
  padding-block: clamp(30px, 5vh, 52px);
}
.project + .project {
  border-top: 1px dashed var(--border);
}

.project-visual {
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background:
    linear-gradient(
      135deg,
      color-mix(in oklab, var(--accent) 15%, var(--bg-soft)),
      color-mix(in oklab, var(--accent-2) 20%, var(--bg-soft))
    );
  overflow: hidden;
  transition: transform 0.5s var(--ease-out), box-shadow 0.5s ease;
}
.project:hover .project-visual {
  transform: translateY(-6px);
  box-shadow: var(--shadow-card);
}

.pv-index {
  position: absolute;
  right: 14px;
  bottom: -14px;
  font-size: clamp(90px, 10vw, 128px);
  font-weight: 800;
  line-height: 1;
  color: transparent;
  -webkit-text-stroke: 1.5px color-mix(in oklab, var(--accent) 45%, transparent);
  opacity: 0.9;
}

.pv-code {
  position: absolute;
  left: 24px;
  top: 28px;
  width: 58%;
}
.pv-line {
  display: block;
  height: 8px;
  border-radius: 4px;
  margin-bottom: 13px;
  background: color-mix(in oklab, var(--text) 12%, transparent);
}

.pv-caption {
  position: absolute;
  left: 24px;
  bottom: 12px;
  font-size: 11px;
  color: var(--text-faint);
  opacity: 0.75;
}

.project-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

.p-period {
  font-size: 12.5px;
  color: var(--text-faint);
  letter-spacing: 0.04em;
}
.p-name {
  font-size: clamp(22px, 3vw, 28px);
  font-weight: 700;
}
.p-tagline {
  color: var(--text-secondary);
  font-size: 15px;
}

.project-metrics {
  padding-block: 4px;
}

.p-actions {
  display: flex;
  gap: 12px;
  margin-top: 6px;
  flex-wrap: wrap;
}

@media (max-width: 860px) {
  .project {
    grid-template-columns: 1fr;
  }
  .project-visual {
    order: -1;
  }
}
</style>
