<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import type { Project } from '@/data/profile'

const props = defineProps<{ project: Project }>()
const emit = defineEmits<{ close: [] }>()

const panelRef = ref<HTMLElement | null>(null)

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => {
  document.addEventListener('keydown', onKey)
  panelRef.value?.focus()
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div class="modal-overlay" @click.self="emit('close')">
    <div
      ref="panelRef"
      class="modal-panel card"
      role="dialog"
      aria-modal="true"
      :aria-label="`${project.name} 详情`"
      tabindex="-1"
    >
      <button class="modal-close" aria-label="关闭详情" @click="emit('close')">✕</button>

      <p class="m-period mono">{{ project.period }} · {{ project.role }}</p>
      <h3 class="m-name">{{ project.name }}</h3>
      <p class="m-tagline">{{ project.tagline }}</p>
      <p class="m-desc">{{ project.description }}</p>

      <h4 class="m-sub mono">// 亮点</h4>
      <ul class="highlights">
        <li v-for="h in project.highlights" :key="h">{{ h }}</li>
      </ul>

      <div class="p-metrics m-metrics">
        <div v-for="m in project.metrics" :key="m.label" class="metric">
          <span class="metric-value">{{ m.value }}</span>
          <span class="metric-label">{{ m.label }}</span>
        </div>
      </div>

      <div class="tags">
        <span v-for="t in project.tech" :key="t" class="tag mono">{{ t }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: var(--overlay);
  backdrop-filter: blur(8px);
  display: grid;
  place-items: center;
  padding: 20px;
  animation: overlay-in 0.3s ease;
}

.modal-panel {
  position: relative;
  width: min(680px, 100%);
  max-height: 84vh;
  overflow-y: auto;
  padding: 38px 40px 34px;
  background: var(--bg-soft);
  animation: panel-in 0.4s var(--ease-out);
}

@keyframes overlay-in {
  from {
    opacity: 0;
  }
}
@keyframes panel-in {
  from {
    opacity: 0;
    transform: translateY(28px) scale(0.97);
  }
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: var(--text-faint);
  font-size: 15px;
  transition: color 0.25s ease, background-color 0.25s ease;
}
.modal-close:hover {
  color: var(--text);
  background: var(--surface-strong);
}

.m-period {
  font-size: 12.5px;
  color: var(--accent);
  margin-bottom: 10px;
}
.m-name {
  font-size: 26px;
  font-weight: 700;
}
.m-tagline {
  color: var(--text-secondary);
  margin-top: 6px;
  font-size: 15px;
}
.m-desc {
  margin-top: 18px;
  color: var(--text-secondary);
  font-size: 14.5px;
}

.m-sub {
  margin: 22px 0 12px;
  font-size: 13px;
  color: var(--text-faint);
  letter-spacing: 0.1em;
}

.m-metrics {
  margin: 22px 0;
}

@media (max-width: 620px) {
  .modal-panel {
    padding: 28px 22px;
  }
}
</style>
