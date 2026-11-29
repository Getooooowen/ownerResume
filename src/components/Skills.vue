<script setup lang="ts">
import { skillGroups } from '@/data/profile'
import SectionHeader from './SectionHeader.vue'

function levelLabel(level: number): string {
  if (level >= 90) return '精通'
  if (level >= 75) return '熟练'
  if (level >= 60) return '掌握'
  return '了解'
}
</script>

<template>
  <section id="skills" class="section">
    <div class="container">
      <SectionHeader
        kicker="TECH STACK"
        title="技术栈"
        desc="按「能独立负责」的标准标注熟练度；卡片进场时进度条会依次生长。"
      />

      <div class="skill-grid">
        <div
          v-for="(g, gi) in skillGroups"
          :key="g.title"
          class="skill-card card"
          v-reveal="gi * 0.08"
        >
          <header class="skill-card-head">
            <span class="skill-index mono">{{ String(gi + 1).padStart(2, '0') }}</span>
            <div>
              <h3 class="skill-title">{{ g.title }}</h3>
              <p class="skill-card-desc">{{ g.desc }}</p>
            </div>
          </header>

          <ul class="skill-list">
            <li v-for="(s, si) in g.skills" :key="s.name" class="skill-row">
              <div class="skill-meta">
                <span class="skill-name">
                  {{ s.name }}
                  <em v-if="s.note" class="skill-note">{{ s.note }}</em>
                </span>
                <span class="skill-level mono">{{ levelLabel(s.level) }} · {{ s.years }}年</span>
              </div>
              <div class="bar">
                <i
                  class="bar-fill"
                  :style="{ '--level': s.level + '%', transitionDelay: `${si * 80}ms` }"
                />
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.skill-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.skill-card {
  padding: 28px 30px 24px;
}
.skill-card:hover {
  border-color: color-mix(in oklab, var(--accent-2) 36%, var(--border));
}

.skill-card-head {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 22px;
}
.skill-index {
  font-size: 13px;
  font-weight: 700;
  color: var(--accent);
  background: var(--accent-soft);
  border: 1px solid color-mix(in oklab, var(--accent) 25%, transparent);
  border-radius: 10px;
  padding: 4px 9px;
  line-height: 1.4;
}
.skill-title {
  font-size: 18px;
  font-weight: 700;
}
.skill-card-desc {
  font-size: 12.5px;
  color: var(--text-faint);
}

.skill-list {
  display: grid;
  gap: 18px;
}

.skill-meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}
.skill-name {
  font-size: 15px;
  font-weight: 500;
}
.skill-note {
  font-size: 12px;
  color: var(--text-faint);
  margin-left: 8px;
}
.skill-level {
  font-size: 12px;
  color: var(--accent);
  white-space: nowrap;
}

.bar {
  height: 6px;
  border-radius: 4px;
  background: var(--track);
  overflow: hidden;
}
.bar-fill {
  display: block;
  width: 0;
  height: 100%;
  border-radius: 4px;
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  transition: width 1.1s var(--ease-out);
}
/* 卡片 reveal 后进度条生长到目标值 */
:deep(.revealed) .bar-fill,
.skill-card.revealed .bar-fill {
  width: var(--level);
}

@media (max-width: 900px) {
  .skill-grid {
    grid-template-columns: 1fr;
  }
}
</style>
