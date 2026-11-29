import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js')

const children = [
  spawn(process.execPath, [path.join(rootDir, 'server', 'index.js')], {
    cwd: rootDir,
    stdio: 'inherit',
  }),
  spawn(process.execPath, [viteBin], {
    cwd: rootDir,
    stdio: 'inherit',
  }),
]

let stopping = false
function shutdown() {
  if (stopping) return
  stopping = true
  for (const child of children) child.kill()
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

for (const child of children) {
  child.on('exit', (code) => {
    if (!stopping && code) {
      shutdown()
      process.exit(code)
    }
  })
}
