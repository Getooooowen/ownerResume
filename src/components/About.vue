<script setup lang="ts">
// @ts-nocheck
import { ref } from 'vue'
import { about, profile } from '@/data/profile'
import SectionHeader from './SectionHeader.vue'

import resume from '@/resume/冯肖骁-Web前端开发工程师.pdf'

const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(profile.email)
  } catch {
    // 非安全环境下降级复制
    const ta = document.createElement('textarea')
    ta.value = profile.email
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
  copied.value = true
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => (copied.value = false), 1600)
}

function downloadResume() {
  const a = document.createElement('a')
  a.href = new URL(resume, import.meta.url).href
  a.download = '冯肖骁-Web前端开发工程师.pdf'
  a.click()
  a.remove()
}
</script>

<template>
  <section id="about" class="section">
    <div class="container">
      <SectionHeader
        kicker="ABOUT ME"
        title="关于我"
        desc="代码之外，说点人话。"
      />

      <div class="about-grid">
        <div class="about-main">
          <div v-reveal>
            <p v-for="p in about.paragraphs" :key="p" class="bio">{{ p }}</p>
          </div>

          <div class="values" v-reveal="0.1">
            <div
              v-for="v in about.values"
              :key="v.label"
              class="value-item card"
            >
              <h4 class="value-label mono">{{ v.label }}</h4>
              <p class="value-desc">{{ v.desc }}</p>
            </div>
          </div>
        </div>

        <aside class="about-aside">
          <div class="contact card" v-reveal="0.15">
            <h3 class="aside-title mono">// 保持联系</h3>

            <div class="contact-row">
              <span class="c-label mono">EMAIL</span>
              <span class="c-value">{{ profile.email }}</span>
              <button class="copy-btn mono" @click="copyEmail">
                {{ copied ? '已复制 ✓' : '复制' }}
              </button>
            </div>

            <div class="contact-row">
              <span class="c-label mono">BASE</span>
              <span class="c-value">{{ profile.location }}</span>
            </div>

            <button
              class="btn btn-primary contact-btn"
              title="简历 PDF"
              @click="downloadResume"
            >
              下载简历 PDF
            </button>
          </div>

          <div class="site-meta card" v-reveal="0.2">
            <h3 class="aside-title mono">// 关于本站</h3>
            <ul class="site-tech">
              <li v-for="t in about.siteTech" :key="t">
                <span class="mono arrow">▸</span>{{ t }}
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about-grid {
  display: grid;
  grid-template-columns: 7fr 5fr;
  gap: 40px;
  align-items: start;
}

.bio {
  color: var(--text-secondary);
  font-size: 15.5px;
  margin-bottom: 18px;
}

.values {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin-top: 30px;
}
.value-item {
  padding: 18px 20px;
}
.value-label {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--accent);
  margin-bottom: 8px;
}
.value-desc {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.65;
}

.about-aside {
  display: grid;
  gap: 18px;
}

.contact {
  padding: 26px 26px 24px;
}
.aside-title {
  font-size: 13px;
  color: var(--text-faint);
  letter-spacing: 0.08em;
  margin-bottom: 18px;
}

.contact-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-block: 12px;
  border-bottom: 1px dashed var(--border);
  transition: color 0.25s ease;
}
.contact-row:last-of-type {
  border-bottom: none;
}
a.contact-row:hover .c-value {
  color: var(--accent);
}
.c-label {
  font-size: 11px;
  color: var(--text-faint);
  letter-spacing: 0.12em;
  width: 64px;
  flex-shrink: 0;
}
.c-value {
  font-size: 14px;
  color: var(--text);
  word-break: break-all;
  flex: 1;
}
.copy-btn {
  font-size: 12px;
  color: var(--accent);
  border: 1px solid color-mix(in oklab, var(--accent) 35%, transparent);
  border-radius: 999px;
  padding: 3px 12px;
  flex-shrink: 0;
  transition: background-color 0.25s ease, color 0.25s ease;
}
.copy-btn:hover {
  background: var(--accent-soft);
}

.contact-btn {
  width: 100%;
  justify-content: center;
  margin-top: 18px;
}

.site-meta {
  padding: 24px 26px;
}
.site-tech li {
  display: flex;
  gap: 10px;
  font-size: 13.5px;
  color: var(--text-secondary);
  padding-block: 6px;
}
.site-tech .arrow {
  color: var(--accent);
  font-size: 12px;
  line-height: 1.9;
}

@media (max-width: 900px) {
  .about-grid {
    grid-template-columns: 1fr;
  }
  .values {
    grid-template-columns: 1fr;
  }
}
</style>
