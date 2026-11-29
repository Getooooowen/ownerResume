import DOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/common'
import { marked, Renderer } from 'marked'

// 中文写作习惯单换行即分段/换行，开启 breaks 让单个 \n 渲染成 <br>
marked.setOptions({ gfm: true, breaks: true })

/** 语言别名归一化：marked 里写了简写时映射到 highlight.js 能识别的名字 */
function normalizeLang(lang: string): string {
  const map: Record<string, string> = {
    js: 'javascript',
    ts: 'typescript',
    jsx: 'javascript',
    tsx: 'typescript',
    vue: 'xml',
    html: 'xml',
    sh: 'bash',
    shell: 'bash',
    yml: 'yaml',
    md: 'markdown',
    py: 'python',
    rs: 'rust',
  }
  return map[lang.toLowerCase()] || lang.toLowerCase()
}

class CodeRenderer extends Renderer {
  override code({ text, lang }: { text: string; lang?: string }) {
    const rawLang = (lang || '').trim().split(/\s+/)[0]
    const normalized = normalizeLang(rawLang)

    let highlighted: string
    let usedLang = normalized
    if (normalized && hljs.getLanguage(normalized)) {
      highlighted = hljs.highlight(text, { language: normalized, ignoreIllegals: true }).value
    } else {
      // 没指定语言或语言不受支持时，让 highlight.js 自动识别
      const auto = hljs.highlightAuto(text)
      highlighted = auto.value
      usedLang = auto.language || 'code'
    }

    const label = rawLang ? `<span class="code-lang">${rawLang}</span>` : ''
    return `<pre class="hljs" data-lang="${usedLang}">${label}<code class="hljs language-${usedLang}">${highlighted}</code></pre>`
  }
}

const renderer = new CodeRenderer()

/** Markdown 转 HTML，代码块做语法高亮，并做 XSS 清洗 */
export function renderMarkdown(source: string): string {
  const html = marked.parse(source, { async: false, renderer }) as string
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } })
}
