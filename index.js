import { accessSync, constants } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const name = 'local-ugrep'
export const inject = ['shell']
const bin = fileURLToPath(new URL('./bin', import.meta.url))

export function apply(ctx) {
  const shell = ctx.shell
  if (shell.program.dialect !== 'bash') return
  if (bin.includes(':')) throw new Error('dsh-ugrep: invalid PATH directory')
  accessSync(`${bin}/grep`, constants.X_OK)
  ctx.effect(() => {
    const previous = Object.getOwnPropertyDescriptor(shell, 'resolve')
    const resolve = shell.resolve
    let active = true
    function wrapped(request) {
      const spec = resolve.call(this, request)
      if (!active || request.dshEnv?.DSH_SHELL !== '1') return spec
      const path = spec.env?.PATH ?? process.env.PATH
      if (!path || path.split(':').includes(bin)) return spec
      try {
        accessSync('/usr/bin/ugrep', constants.X_OK)
      } catch {
        return spec
      }
      return { ...spec, env: { ...spec.env, PATH: `${bin}:${path}` } }
    }
    Object.defineProperty(shell, 'resolve', { configurable: true, writable: true, value: wrapped })
    return () => {
      active = false
      if (Object.getOwnPropertyDescriptor(shell, 'resolve')?.value !== wrapped) return
      if (previous) Object.defineProperty(shell, 'resolve', previous)
      else delete shell.resolve
    }
  })
}
