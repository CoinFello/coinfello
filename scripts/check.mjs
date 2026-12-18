#!/usr/bin/env node
// Checks this repo before anything is published from it. No dependencies.
//
//   node scripts/check.mjs           the files in this repo agree with each other
//   node scripts/check.mjs --live    and the skill names only tools the live
//                                    CoinFello MCP server lists, and the
//                                    registry icons load
//
// The skill is a copy of the one CoinFello's server repo keeps next to the
// tools it describes. The --live check is what catches this copy going stale.

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SKILL_DIR = join(ROOT, 'skills', 'coinfello')
const SERVER_URL = 'https://app.coinfello.com/api/mcp'
const problems = []
const fail = (message) => problems.push(message)
const readJson = (file) => JSON.parse(readFileSync(join(ROOT, file), 'utf8'))

// ---- one version and one server URL everywhere
const manifests = {
  'plugin.json': readJson('plugin.json'),
  '.claude-plugin/plugin.json': readJson('.claude-plugin/plugin.json'),
  'gemini-extension.json': readJson('gemini-extension.json'),
  'server.json': readJson('server.json')
}
const version = manifests['plugin.json'].version
for (const [file, manifest] of Object.entries(manifests)) {
  if (manifest.version !== version) {
    fail(`${file} is version ${manifest.version}, plugin.json is ${version}`)
  }
}
const urls = {
  'mcp.json': readJson('mcp.json').mcpServers.coinfello.url,
  '.mcp.json': readJson('.mcp.json').mcpServers.coinfello.url,
  'gemini-extension.json': manifests['gemini-extension.json'].mcpServers.coinfello.url,
  'server.json': manifests['server.json'].remotes[0].url
}
for (const [file, url] of Object.entries(urls)) {
  if (url !== SERVER_URL) fail(`${file} points at ${url}, not ${SERVER_URL}`)
}
if (manifests['server.json'].description.length > 100) {
  fail('server.json description is over the registry limit of 100 characters')
}

// ---- the registry icons come from the server's own host
// The images live in the web app, not here, so --live also fetches them.
const icons = manifests['server.json'].icons ?? []
const serverOrigin = new URL(SERVER_URL).origin
if (icons.length === 0) fail('server.json has no icons')
for (const icon of icons) {
  if (!icon.src.startsWith(`${serverOrigin}/`)) {
    fail(`server.json icon ${icon.src} is not served by ${serverOrigin}`)
  }
}

// ---- the skill follows the Agent Skills format
const skill = readFileSync(join(SKILL_DIR, 'SKILL.md'), 'utf8')
const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(skill)?.[1]
if (!frontmatter) {
  fail('skills/coinfello/SKILL.md has no frontmatter')
} else {
  const field = (name) =>
    new RegExp(`^${name}:\\s*(.+)$`, 'm').exec(frontmatter)?.[1].trim()
  if (field('name') !== 'coinfello') fail('the skill name must be "coinfello"')
  const description = field('description') ?? ''
  if (description.length < 1 || description.length > 1024) {
    fail('the skill description must be 1 to 1024 characters')
  }
  const skillVersion = /^ {2}version:\s*["']?([^"'\n]+)["']?$/m.exec(frontmatter)?.[1]
  if (skillVersion !== version) {
    fail(`the skill is version ${skillVersion}, plugin.json is ${version}`)
  }
}
if (skill.split('\n').length > 500) fail('SKILL.md must stay under 500 lines')
const markdown = (dir, under = '') =>
  readdirSync(join(dir, under), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? markdown(dir, join(under, entry.name))
      : entry.name.endsWith('.md')
        ? [join(under, entry.name)]
        : []
  )
const files = markdown(SKILL_DIR)
const links = [...skill.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)]
  .map((match) => match[1])
  .filter((link) => !/^[a-z]+:/i.test(link))
for (const link of new Set(links)) {
  if (!existsSync(join(SKILL_DIR, link))) fail(`SKILL.md links to ${link}, which is missing`)
}
for (const file of files) {
  if (file !== 'SKILL.md' && !links.includes(file)) {
    fail(`${file} is shipped but SKILL.md never links to it`)
  }
}

// ---- the skill names only tools the live server lists
async function rpc(body, headers = {}) {
  const response = await fetch(SERVER_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'user-agent': 'coinfello-plugin-check/1.0',
      ...headers
    },
    body: JSON.stringify(body)
  })
  const text = await response.text()
  const session = response.headers.get('mcp-session-id')
  const data = text.trimStart().startsWith('{')
    ? text
    : text.split('\n').filter((line) => line.startsWith('data:')).pop()?.slice(5)
  return { result: data ? JSON.parse(data).result : undefined, session }
}

async function liveTools() {
  const init = await rpc({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'coinfello-plugin-check', version: '1.0' }
    }
  })
  const headers = {
    'mcp-protocol-version': init.result?.protocolVersion ?? '2025-06-18',
    ...(init.session ? { 'mcp-session-id': init.session } : {})
  }
  await rpc({ jsonrpc: '2.0', method: 'notifications/initialized' }, headers).catch(() => {})
  const listed = await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, headers)
  return (listed.result?.tools ?? []).map((tool) => tool.name)
}

if (process.argv.includes('--live')) {
  const tools = await liveTools()
  if (tools.length === 0) {
    fail(`${SERVER_URL} listed no tools, so the skill could not be checked`)
  } else {
    const starts = new Set(tools.map((name) => name.split('_')[0]))
    const text = files.map((file) => readFileSync(join(SKILL_DIR, file), 'utf8')).join('\n')
    const named = new Set(
      [...text.matchAll(/`([a-z][a-z0-9_*]*)`/g)]
        .map((match) => match[1])
        .filter((name) => tools.includes(name) || (name.includes('_') && starts.has(name.split('_')[0])))
    )
    const escape = (part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    for (const name of named) {
      const listed = name.includes('*')
        ? tools.some((tool) => new RegExp(`^${name.split('*').map(escape).join('[a-z0-9_]+')}$`).test(tool))
        : tools.includes(name)
      if (!listed) fail(`the skill names \`${name}\`, which the server does not list`)
    }
    for (const tool of tools.filter((name) => name.startsWith('prepare_'))) {
      if (!text.includes(`\`${tool}\``)) {
        fail(`the server lists \`${tool}\`, which moves funds, and the skill never names it`)
      }
    }
    console.log(`checked the skill against ${tools.length} live tools`)
  }
  for (const icon of icons) {
    const response = await fetch(icon.src, {
      headers: { 'user-agent': 'coinfello-plugin-check/1.0' }
    })
    const type = response.headers.get('content-type')?.split(';')[0]
    if (!response.ok || type !== icon.mimeType) {
      fail(`server.json icon ${icon.src} answered ${response.status} ${type}, not ${icon.mimeType}`)
    }
  }
}

if (problems.length > 0) {
  console.error(problems.map((problem) => `- ${problem}`).join('\n'))
  process.exit(1)
}
console.log(`ok: version ${version}`)
