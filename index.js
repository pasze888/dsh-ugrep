import { accessSync, constants } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { windowsRequest } from './windows.js'

export const name = 'local-ugrep'
const windows = process.platform === 'win32'
export const inject = [windows ? 'subprocess' : 'shell']
const bin = fileURLToPath(new URL(windows ? './win-bin' : './bin', import.meta.url))

function linuxRequest(spec, request) {
  if (request.dshEnv?.DSH_SHELL !== '1') return spec
  const path = spec.env?.PATH ?? process.env.PATH
  if (!path || path.split(':').includes(bin)) return spec
  try {
    accessSync('/usr/bin/ugrep', constants.X_OK)
  } catch {
    return spec
  }
  return { ...spec, env: { ...spec.env, PATH: `${bin}:${path}` } }
}

export function apply(ctx) {
  const service = windows ? ctx.subprocess : ctx.shell
  const method = windows ? 'spawn' : 'resolve'
  if (!windows && service.program.dialect !== 'bash') return
  if (bin.includes(windows ? ';' : ':')) throw new Error('dsh-ugrep: invalid PATH directory')
  accessSync(`${bin}/grep`, constants.X_OK)
  ctx.effect(() => {
    const previous = Object.getOwnPropertyDescriptor(service, method)
    const original = service[method]
    let active = true
    function wrapped(request) {
      if (!active) return original.call(this, request)
      if (windows) return original.call(this, windowsRequest(request, bin, process.env.PATH))
      return linuxRequest(original.call(this, request), request)
    }
    Object.defineProperty(service, method, { configurable: true, writable: true, value: wrapped })
    return () => {
      active = false
      if (Object.getOwnPropertyDescriptor(service, method)?.value !== wrapped) return
      if (previous) Object.defineProperty(service, method, previous)
      else delete service[method]
    }
  })
}
