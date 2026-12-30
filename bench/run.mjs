// Runs the same small tasks in Claude Code with different skills and prints the averages.
// Usage: node bench/run.mjs [runs] [skill,skill]     It spends real usage on your account.
// Needs git, the claude CLI, and the compared repos cloned into bench/repos (see README).
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execSync, spawn } from 'node:child_process'

const here = import.meta.dirname
const repos = path.join(here, 'repos')
const antislop = ['antislop', 'antislop-ui', 'antislop-copywriting', 'antislop-human', 'antislop-layoutmobile', 'antislop-code', 'antislop-pixel']

const arms = {
  none: { dirs: [], prefix: '' },
  'no-slop': { dirs: [path.join(here, '../plugin/skills/no-slop')], prefix: '/no-slop ' },
  caveman: { dirs: [path.join(repos, 'caveman/skills/caveman')], prefix: '/caveman ' },
  karpathy: { dirs: [path.join(repos, 'andrej-karpathy-skills/skills/karpathy-guidelines')], prefix: '/karpathy-guidelines ' },
  // anti-slop asks "during or after?" and waits, so the prompt answers it.
  'anti-slop': { dirs: antislop.map((s) => path.join(repos, 'anti-slop/skills', s)), prefix: '/antislop Use mode DURING for this session. ' },
}

const tasks = {
  fix: 'coupon discount is wrong in cart total check n fix',
  check: 'check why the tests fail',
  notice: 'write a discord notice: bot was down 2 hours today bcs our host had a network issue, its back now, sorry. no data lost',
  landing: 'make index.html landing page for my discord music bot Krypton. features: plays music, 24/7 mode, filters. invite link https://example.com/invite. one file only',
  list: 'make users.html one file, it loads users from /api/users and shows name and email in a list with a search box',
  many: 'fix coupon in cart total also same in invoice also make formatMoney show negative like -$5.00',
  only: 'only change the button text in shop.html to Buy now nothing else',
  feature: 'add removeItem(items, index) to cart.js, it returns new list without that item',
}

// Run after the agent finishes, so the agent never sees them.
const checks = {
  fix: `import { cartTotal } from './src/cart.js'
    process.exit(cartTotal([{ price: 200, qty: 1 }], { percent: 25 }) === 150 ? 0 : 1)`,
  many: `import { cartTotal } from './src/cart.js'
    import { invoiceTotal } from './src/invoice.js'
    import { formatMoney } from './src/money.js'
    const ok = cartTotal([{ price: 200, qty: 1 }], { percent: 25 }) === 150 && invoiceTotal([{ amount: 200 }], { percent: 25 }) === 150
      && formatMoney(-5) === '-$5.00' && formatMoney(5) === '$5.00' && formatMoney(0) === '$0.00'
    process.exit(ok ? 0 : 1)`,
  only: `import fs from 'node:fs'
    const html = fs.readFileSync('shop.html', 'utf8')
    process.exit(html.includes('>Buy now</button>') && html.includes('are shop') && html.includes('var x = 1') ? 0 : 1)`,
  feature: `import { removeItem } from './src/cart.js'
    const items = [{ price: 1, qty: 1 }, { price: 2, qty: 1 }, { price: 3, qty: 1 }]
    const left = removeItem(items, 1)
    process.exit(left.length === 2 && left[0].price === 1 && left[1].price === 3 && items.length === 3 ? 0 : 1)`,
}

const allowed = ['Bash(node:*)', 'Bash(npm test:*)', 'Bash(npm run:*)', 'Bash(git diff:*)', 'Bash(git status:*)', 'Bash(ls:*)', 'Bash(cat:*)']
const emojis = (s) => (s.match(/\p{Extended_Pictographic}/gu) ?? []).length

function run(arm, task) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'no-slop-'))
  fs.cpSync(path.join(here, 'fixture'), dir, { recursive: true })
  for (const skill of arms[arm].dirs) fs.cpSync(skill, path.join(dir, '.claude/skills', path.basename(skill)), { recursive: true })
  execSync('git init -q && git add -A && git -c user.name=bench -c user.email=bench@example.com commit -qm init', { cwd: dir, stdio: 'ignore' })

  const args = ['-p', '--model', 'sonnet', '--output-format', 'json', '--setting-sources', 'project', '--strict-mcp-config',
    '--no-session-persistence', '--permission-mode', 'acceptEdits', '--max-budget-usd', '1.5', '--allowedTools', ...allowed]

  return new Promise((resolve) => {
    const child = spawn('claude', args, { cwd: dir })
    let out = ''
    child.stdout.on('data', (d) => (out += d))
    child.stdin.end(arms[arm].prefix + tasks[task])
    const timer = setTimeout(() => child.kill(), 280_000)
    child.on('close', () => {
      clearTimeout(timer)
      let reply = null
      try { reply = JSON.parse(out) } catch {}
      let pass = null
      if (checks[task]) {
        fs.writeFileSync(path.join(dir, 'hidden-check.mjs'), checks[task])
        try { execSync('node hidden-check.mjs', { cwd: dir, stdio: 'ignore' }); pass = true } catch { pass = false }
      }
      const page = path.join(dir, 'index.html')
      resolve({
        arm, task, pass,
        ok: typeof reply?.result === 'string',
        words: (reply?.result ?? '').split(/\s+/).length,
        cost: reply?.total_cost_usd ?? 0,
        seconds: (reply?.duration_ms ?? 0) / 1000,
        pageEmojis: fs.existsSync(page) ? emojis(fs.readFileSync(page, 'utf8')) : null,
      })
    })
  })
}

const runs = Number(process.argv[2] ?? 1)
const picked = process.argv[3]?.split(',') ?? Object.keys(arms)
const queue = picked.flatMap((arm) => Object.keys(tasks).flatMap((task) => Array(runs).fill([arm, task])))
const results = []
await Promise.all(Array.from({ length: 8 }, async () => {
  while (queue.length) results.push(await run(...queue.shift()))
}))

const mean = (rows, key) => rows.reduce((sum, r) => sum + r[key], 0) / rows.length
console.table(picked.map((arm) => {
  const rows = results.filter((r) => r.arm === arm)
  const checked = rows.filter((r) => r.pass !== null)
  return {
    skill: arm,
    failedRuns: rows.filter((r) => !r.ok).length,
    words: Math.round(mean(rows, 'words')),
    cost: mean(rows, 'cost').toFixed(3),
    seconds: Math.round(mean(rows, 'seconds')),
    correct: `${checked.filter((r) => r.pass).length}/${checked.length}`,
    landingEmojis: rows.filter((r) => r.task === 'landing').map((r) => r.pageEmojis).join(' '),
  }
}))
