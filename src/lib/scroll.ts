import type Lenis from 'lenis'
import { prefersReducedMotion } from './gsap'

/**
 * Lenis 实例的模块级单例。
 * 由 App.vue 在挂载时注册，供导航、弹窗等任意位置使用。
 */
let lenisInstance: Lenis | null = null

export function setLenis(lenis: Lenis | null) {
  lenisInstance = lenis
}

export function getLenis(): Lenis | null {
  return lenisInstance
}

/** 平滑滚动到锚点（id 无 # 前缀）；未启用 Lenis 时退化为原生滚动 */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenisInstance) {
    lenisInstance.scrollTo(el, { offset: -60, duration: 1.1 })
  } else {
    el.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    })
  }
}

/** 弹窗/菜单打开时锁定页面滚动 */
export function lockScroll(lock: boolean) {
  if (lenisInstance) {
    lock ? lenisInstance.stop() : lenisInstance.start()
  }
  document.body.style.overflow = lock ? 'hidden' : ''
  document.documentElement.style.overflow = lock ? 'hidden' : ''
}
