import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import * as plugin from './index.js'
const base = process.argv[2] + '/node_modules/@deepseek-ai/'
const { Context } = await import(base + 'cordis/lib/index.js')
const { default: Local } = await import(base + 'dsh-bash-local/lib/index.js')
const ctx = new Context()
ctx.provide('subprocess', {})
const executor = ctx.plugin(Local, {})
await new Promise(setImmediate)
const original = process.env.PATH
const req = { command: 'true', dshEnv: { DSH_SHELL: '1' }, env: { KEEP: 'yes' } }
const before = ctx.shell.resolve(req)
const fork = ctx.plugin(plugin)
await new Promise(setImmediate)
const spec = ctx.shell.resolve(req)
assert.equal(spec.env.PATH, fileURLToPath(new URL('./bin', import.meta.url)) + ':' + original)
assert.equal(spec.env.KEEP, 'yes')
assert.equal(ctx.shell.resolve({command:'true'}).env?.PATH, undefined)
assert.equal(process.env.PATH, original)
assert.deepEqual(req.env, {KEEP:'yes'})
function check(command, output, status = 0) {
  const r = spawnSync('bash', ['-c', command], {encoding:'utf8', env:{...process.env,...spec.env}})
  assert.equal(r.status, status, command + ': ' + r.stderr)
  assert.match(r.stdout, output, command)
}
check('grep --version', /^ugrep /)
check('echo grep | grep grep | grep -v nope', /^grep\n$/)
check("printf 'aa\\na+\\n' | grep 'a+'", /^a\+\n$/)
check("echo --version | xargs grep", /^ugrep /)
check("bash -c 'grep --version'", /^ugrep /)
check('/usr/bin/grep --version', /^grep /)
check('grep missing <<< foo', /^$/, 1)
check("grep '[' <<< foo", /^$/, 2)
await fork.dispose()
assert.deepEqual(ctx.shell.resolve(req).env, before.env)
await executor.dispose()
console.log('PASS: Cordis, resolver, Bash, arguments, status and unload')
