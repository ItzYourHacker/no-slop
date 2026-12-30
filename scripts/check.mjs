// Checks the skill header, the plugin files and local links in the docs.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const root = path.join(import.meta.dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n')
const problems = []

const header = /^---\nname: (.+)\ndescription: >\n([\s\S]+?)\n---\n/.exec(read('plugin/skills/no-slop/SKILL.md'))
if (header?.[1] !== 'no-slop') problems.push('SKILL.md: name must be "no-slop", followed by a description')
else if (header[2].replace(/\s+/g, ' ').trim().length > 1024) problems.push('SKILL.md: description is over 1024 characters')

for (const file of ['plugin/.claude-plugin/plugin.json', '.claude-plugin/marketplace.json']) {
  try { JSON.parse(read(file)) } catch (error) { problems.push(`${file}: ${error.message}`) }
}

for (const file of fs.readdirSync(root).filter((name) => name.endsWith('.md'))) {
  for (const [, link] of read(file).matchAll(/(?:\]\(|src="|srcset=")([^)#"\s]+)/g)) {
    if (!/^[a-z]+:/.test(link) && !fs.existsSync(path.join(root, link))) problems.push(`${file}: broken link ${link}`)
  }
}

execFileSync(process.execPath, ['--check', path.join(root, 'bench/run.mjs')])

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('ok')
