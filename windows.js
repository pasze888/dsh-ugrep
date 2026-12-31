import { statSync } from 'node:fs'
import { win32 } from 'node:path'

function isFile(path) {
  try { return statSync(path).isFile() } catch { return false }
}

// Only DSH Bash and the private MSYS runtime of dsh-win-bash, never arbitrary subprocesses.
export function windowsRequest(spec, bin, hostPath, exists = isFile) {
  const { argv, env } = spec
  if (!env || !argv?.length) return spec
  const exe = win32.basename(argv[0]).toLowerCase()
  if (exe !== 'bash' && exe !== 'bash.exe') return spec
  const git = env.DSH_SHELL === '1' && argv[1] === '-c'
  const bundled = env.MSYSTEM === 'MSYS' && win32.basename(env.TMPDIR ?? '').startsWith('dsh-win-bash-')
    && argv[1] === '--norc' && argv[2] === '--noprofile' && argv[3] === '-s'
  if (!git && !bundled) return spec
  const key = Object.keys(env).find(k => k.toUpperCase() === 'PATH') ?? 'PATH'
  const path = env[key] ?? hostPath
  if (!path) return spec
  const dirs = path.split(';').map(dir => dir.replace(/^"(.*)"$/, '$1'))
  if (dirs.some(dir => dir.toLowerCase() === bin.toLowerCase())) return spec
  if (!dirs.some(dir => win32.isAbsolute(dir) && exists(win32.join(dir, 'ugrep.exe')))) return spec
  return { ...spec, env: { ...env, [key]: `${bin};${path}` } }
}
