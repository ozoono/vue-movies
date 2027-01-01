import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import process from 'node:process'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))

function run(cwd, command, args, allowFailure = false) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    timeout: 60_000,
    env: {
      ...process.env,
      HUSKY: '1',
      XDG_CONFIG_HOME: join(cwd, '.hook-test-config'),
      npm_config_offline: 'true',
      NO_COLOR: '1',
    },
  })
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`
  assert.ifError(result.error)
  if (!allowFailure) assert.equal(result.status, 0, output)
  return { status: result.status, output }
}

function git(cwd, ...args) {
  return run(cwd, 'git', args).output.trimEnd()
}

function write(cwd, path, text) {
  mkdirSync(dirname(join(cwd, path)), { recursive: true })
  writeFileSync(join(cwd, path), text)
}

function repository(context) {
  const cwd = mkdtempSync(join(tmpdir(), 'vue-movies-hooks-'))
  let head
  context.after(() => {
    try {
      if (head) assert.equal(git(cwd, 'rev-parse', 'HEAD'), head)
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  })
  run(root, 'git', ['clone', '--shared', '--no-checkout', '--quiet', root, cwd])
  git(cwd, 'read-tree', 'HEAD')
  git(cwd, 'config', 'user.name', 'Hook verification')
  git(cwd, 'config', 'user.email', 'hooks@example.invalid')

  // Copy the current project without credentials, dependencies or Git metadata.
  const paths = git(root, 'ls-files', '-co', '--exclude-standard', '-z').split(
    '\0',
  )
  for (const path of new Set(paths)) {
    if (
      !path ||
      !existsSync(join(root, path)) ||
      path
        .split('/')
        .some((part) => part.startsWith('.env') && part !== '.env.example') ||
      path.startsWith('node_modules/') ||
      path.startsWith('dist/') ||
      path.startsWith('.husky/_/')
    )
      continue
    mkdirSync(dirname(join(cwd, path)), { recursive: true })
    copyFileSync(join(root, path), join(cwd, path))
  }
  symlinkSync(join(root, 'node_modules'), join(cwd, 'node_modules'), 'dir')
  git(cwd, 'add', '--all')
  run(cwd, 'npm', ['run', 'prepare'])
  assert.equal(git(cwd, 'config', '--get', 'core.hooksPath'), '.husky/_')
  head = git(cwd, 'rev-parse', 'HEAD')
  return cwd
}

function hook(cwd) {
  return run(cwd, 'git', ['hook', 'run', 'pre-commit'], true)
}

test('autofixes only compatible staged files and completes global checks', (context) => {
  const cwd = repository(context)
  const script = 'src/hook-probe.ts'
  const component = 'src/HookProbe.vue'
  const json = 'docs/hook data.json'
  const css = 'src/hook-probe.css'
  const unsupported = 'docs/hook-probe.txt'
  const unstaged = 'src/unstaged-hook-probe.ts'
  write(cwd, script, 'export let label: string = "hello";\n')
  write(
    cwd,
    component,
    '<script setup lang="ts">\nconst message: string = "hello";\n</script>\n<template><p class="probe" title="quality">{{message}}</p></template>\n',
  )
  write(cwd, json, '{"quality":true}\n')
  write(cwd, css, '.probe{color:inherit}\n')
  write(cwd, unsupported, '  keep this untouched  \n')
  git(cwd, 'add', '--', script, component, json, css, unsupported)
  write(cwd, unstaged, 'export const untouched: string = "local";\n')

  const result = hook(cwd)
  assert.equal(result.status, 0, result.output)
  assert.equal(
    git(cwd, 'show', `:${script}`),
    "export const label: string = 'hello'",
  )
  const vue = git(cwd, 'show', `:${component}`)
  assert.match(vue, /const message: string = 'hello'/)
  assert.match(vue, /<p\n\s+class="probe"\n\s+title="quality"/)
  assert.equal(git(cwd, 'show', `:${json}`), '{ "quality": true }')
  assert.equal(git(cwd, 'show', `:${css}`), '.probe {\n  color: inherit;\n}')
  assert.equal(
    readFileSync(join(cwd, unsupported), 'utf8'),
    '  keep this untouched  \n',
  )
  assert.equal(
    readFileSync(join(cwd, unstaged), 'utf8'),
    'export const untouched: string = "local";\n',
  )
  assert.equal(git(cwd, 'ls-files', '--', unstaged), '')
  assert.match(result.output, /vue-tsc --noEmit/)
  assert.match(result.output, /vitest run/)
  assert.equal(git(cwd, 'stash', 'list'), '')
})

test('preserves unstaged edits in a partially staged file', (context) => {
  const cwd = repository(context)
  const path = 'src/partial-hook-probe.ts'
  const middle = Array.from(
    { length: 10 },
    (_, index) => `export const stable${index} = ${index}\n`,
  ).join('')
  const staged = `export let label: string = "hello";\n${middle}export const note = 'original'\n`
  const working = staged.replace(
    "export const note = 'original'",
    'export const note = "UNSTAGED change";',
  )
  write(cwd, path, staged)
  git(cwd, 'add', '--', path)
  write(cwd, path, working)

  const result = hook(cwd)
  assert.equal(result.status, 0, result.output)
  const expected = staged.replace(
    'export let label: string = "hello";',
    "export const label: string = 'hello'",
  )
  assert.equal(git(cwd, 'show', `:${path}`), expected.trimEnd())
  assert.equal(
    readFileSync(join(cwd, path), 'utf8'),
    expected.replace(
      "export const note = 'original'",
      'export const note = "UNSTAGED change";',
    ),
  )
  assert.equal(git(cwd, 'stash', 'list'), '')
})

test('blocks on ESLint errors and restores staged and unstaged contents', (context) => {
  const cwd = repository(context)
  const path = 'src/lint-failure-probe.ts'
  const staged = 'const unused = 1\nexport const label: string = "hello";\n'
  const working = `${staged}\n// Unstaged note must survive a failed hook.\n`
  write(cwd, path, staged)
  git(cwd, 'add', '--', path)
  write(cwd, path, working)

  const result = hook(cwd)
  assert.notEqual(result.status, 0, result.output)
  assert.match(result.output, /no-unused-vars/)
  assert.doesNotMatch(result.output, /vue-tsc --noEmit/)
  assert.equal(git(cwd, 'show', `:${path}`), staged.trimEnd())
  assert.equal(readFileSync(join(cwd, path), 'utf8'), working)
  assert.equal(git(cwd, 'stash', 'list'), '')
})

test('blocks on global type errors before running unit tests', (context) => {
  const cwd = repository(context)
  const path = 'src/type-failure-probe.ts'
  write(cwd, path, "export const value: number = 'wrong type'\n")
  git(cwd, 'add', '--', path)

  const result = hook(cwd)
  assert.notEqual(result.status, 0, result.output)
  assert.match(result.output, /TS2322/)
  assert.doesNotMatch(result.output, /vitest run/)
})

test('global typecheck also detects unstaged type errors', (context) => {
  const cwd = repository(context)
  const path = 'src/unstaged-type-failure-probe.ts'
  const contents = 'export const value: number = "wrong type";\n'
  write(cwd, path, contents)

  const result = hook(cwd)
  assert.notEqual(result.status, 0, result.output)
  assert.match(result.output, /TS2322/)
  assert.doesNotMatch(result.output, /vitest run/)
  assert.equal(readFileSync(join(cwd, path), 'utf8'), contents)
  assert.equal(git(cwd, 'ls-files', '--', path), '')
})

test('blocks when the unit suite fails after successful typecheck', (context) => {
  const cwd = repository(context)
  const path = 'tests/unit/HookFailure.spec.ts'
  write(
    cwd,
    path,
    "import { expect, it } from 'vitest'\n\nit('rejects a failing unit test', () => {\n  expect(1).toBe(2)\n})\n",
  )
  git(cwd, 'add', '--', path)

  const result = hook(cwd)
  assert.notEqual(result.status, 0, result.output)
  assert.match(result.output, /vue-tsc --noEmit/)
  assert.match(result.output, /vitest run/)
  assert.match(result.output, /rejects a failing unit test/)
})
