import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { windowsRequest } from './windows.js'

const bin = 'C:/插件/DSH ugrep/win-bin'
const host = 'C:/Git/usr/bin;D:/Program Files/ugrep'
const found = file => file.replaceAll('\\', '/') === 'D:/Program Files/ugrep/ugrep.exe'
const git = { argv: ['bash', '-c', 'grep --version'], env: { DSH_SHELL: '1' } }
const bundled = {
  argv: ['C:/MinGit/usr/bin/bash.exe', '--norc', '--noprofile', '-s'],
  env: { Path: `C:/MinGit/usr/bin;${host}`, MSYSTEM: 'MSYS', TMPDIR: 'C:/Temp/dsh-win-bash-123-abc' },
}
for (const spec of [git, bundled]) {
  const out = windowsRequest(spec, bin, host, found)
  const key = spec === git ? 'PATH' : 'Path'
  assert.deepEqual(out.env, { ...spec.env, [key]: `${bin};${spec.env[key] ?? host}` })
  assert.equal(out.argv, spec.argv)
  assert.equal(windowsRequest(out, bin, host, found), out)
  assert.equal(windowsRequest(spec, bin, host, () => false), spec)
}
for (const spec of [{ ...git, env: {} }, { ...bundled, env: { MSYSTEM: 'MSYS' } },
  ...['flash-sh.exe', 'pwsh.exe', 'cmd.exe'].map(exe => ({ ...git, argv: [exe, '-c', 'echo ok'] }))]) {
  assert.equal(windowsRequest(spec, bin, host, found), spec)
}
console.log('PASS: Windows PATH and process selection')

if (process.platform === 'win32') {
  const dir = fileURLToPath(new URL('./win-bin', import.meta.url))
  const shell = process.argv[2] ?? 'bash.exe'
  const command = `grep --version && printf 'alpha\\n' | grep -HZ --label=sample alpha`
  for (const spec of [git, bundled]) {
    const env = { ...process.env, ...spec.env, PATH: process.env.PATH }
    delete env.Path
    const argv = spec === git ? [shell, '-c', command] : [shell, ...spec.argv.slice(1)]
    const out = windowsRequest({ argv, env }, dir, process.env.PATH)
    assert.ok(out.env.PATH.startsWith(dir + ';'), 'Install ugrep.exe on PATH')
    const r = spawnSync(shell, argv.slice(1), { env: out.env, input: command + '\n', encoding: 'utf8' })
    assert.equal(r.status, 0, r.error?.message ?? r.stderr)
    assert.match(r.stdout, /ugrep .*\(grep compat\)/)
    assert.ok(r.stdout.includes('sample\0alpha'), r.stdout)
  }
  console.log('PASS: Windows Bash shim and NUL output')
} else console.log('SKIP: native Windows Bash smoke test')
