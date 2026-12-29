<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
    <img src="assets/banner-light.svg" alt="no-slop. Short answers. Small changes. Proof before done." width="100%">
  </picture>
</p>

<p align="center">One short skill for Claude Code, Codex, Antigravity, Cursor and other coding agents.</p>

```bash
npx skills add ItzYourHacker/no-slop
```

[Before and after](#before-and-after) · [What it does](#what-it-does) · [Benchmark](#benchmark) · [Install](#install) · [Use](#use) · [FAQ](#faq)

## Before and after

Same model, same request, same bug. Real replies, unedited.

**Request:** `coupon discount is wrong in cart total check n fix`

**Without no-slop**

> I fixed the coupon discount in the cart total, and both tests now pass.
>
> **The bug** was in `src/cart.js:9`: the coupon subtracted `percent / 100` as a flat amount, so a 10% coupon on 100 took off only 0.10.
>
> ```js
> if (coupon) total = total - total * coupon.percent / 100
> ```
>
> **The same bug is in `src/invoice.js:5`** (`invoiceTotal`). I didn't change it, since you asked about the cart. If invoices should apply coupons the same way, I'd make the same one-line fix there. The test file I read only covers the cart, so it's worth adding an invoice test too. Want me to do both?

**With no-slop**

> Fixed. The coupon took off `percent / 100` as a flat amount, so 10% removed 0.10 instead of 10% of the total (`src/cart.js:9`).
>
> Tested: `node --test`, 2/2 pass, including 10% off 100 = 90. Not tested: the cart in a running app. Not committed.
>
> `invoiceTotal` in `src/invoice.js:5` has the same bug. Should I fix it too? I'd say yes.

## What it does

- **Reads short requests properly.** `check` means look and report. `fix` means find the cause, change it and test it. "Still broken" means get new evidence, not the same fix again.
- **Keeps changes small.** Only what you asked for. No surprise refactors, no "for later" options, no placeholders or invented numbers.
- **Proves it.** It says what was tested and what was not.
- **Waits for your word.** No commit, push, deploy or message unless you say so.
- **Answers briefly.** Result first, plain words, no greeting or closing offer.
- **Writes text you can paste.** No emojis, no hype, one version.
- **Avoids the default AI look** on web pages: no dead buttons, no glow everywhere, readable text.

All the rules are in one file you can read in a few minutes: [skills/no-slop/SKILL.md](skills/no-slop/SKILL.md).

## Benchmark

Five small tasks, 3 runs each per skill: fix a bug, explain a failing test, write an outage notice, build a landing page, build a user list. Claude Code on Sonnet, 29 December 2026.

| | Average reply | Average cost per task | Bug fixed | Emojis on landing pages |
|---|---|---|---|---|
| No skill | 107 words | $0.057 | 3/3 | 4, 3, 3 |
| **no-slop** | 68 words | $0.060 | 3/3 | 0, 0, 0 |
| [caveman](https://github.com/JuliusBrussee/caveman) | **57 words** | $0.063 | 3/3 | 0, 3, 0 |
| [karpathy-guidelines](https://github.com/multica-ai/andrej-karpathy-skills) | 123 words | $0.067 | 3/3 | 0, 3, 3 |
| [anti-slop](https://github.com/miqdadbadjuber/anti-slop) | 386 words | $0.220 | 3/3 | 0, 0, 0 |

**How to read it**

- caveman gives the shortest replies. If length is all you care about, use caveman.
- No skill made these tasks cheaper. The gaps between no-slop, caveman and karpathy-guidelines are under a cent, too small to call a winner.
- Every setup fixed the bug with the same one-line change, so this does not show better code from any of them.
- karpathy-guidelines is about how code gets written, not reply length.
- anti-slop is a design and copy rulebook that writes a full report on purpose. That costs more here, and this test does not score design quality.

The test is small, uses one model, and was written by the author of no-slop. Run it yourself:

```bash
git clone https://github.com/ItzYourHacker/no-slop && cd no-slop
git clone https://github.com/JuliusBrussee/caveman bench/repos/caveman
git clone https://github.com/multica-ai/andrej-karpathy-skills bench/repos/andrej-karpathy-skills
git clone https://github.com/miqdadbadjuber/anti-slop bench/repos/anti-slop
node bench/run.mjs 3
```

It runs 75 tasks on your own Claude account. Versions tested: caveman `95227c7`, andrej-karpathy-skills `2c60614`, anti-slop `52d3fb0`.

## Install

### Any agent

Needs Node.js. It asks which agents to install for.

```bash
npx skills add ItzYourHacker/no-slop
```

Add `-g` to install it for all your projects. To choose the agent yourself:

```bash
npx skills add ItzYourHacker/no-slop -g -a claude-code
npx skills add ItzYourHacker/no-slop -g -a codex
npx skills add ItzYourHacker/no-slop -g -a antigravity
npx skills add ItzYourHacker/no-slop -g -a cursor
```

### Claude Code plugin

```text
/plugin marketplace add ItzYourHacker/no-slop
/plugin install no-slop@no-slop
```

### By hand

Copy the `skills/no-slop` folder into the folder your agent reads:

| Agent | One project | All projects |
|---|---|---|
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |
| Codex | `.agents/skills/` | `~/.agents/skills/` |
| Antigravity | `.agents/skills/` | `~/.gemini/config/skills/` |

Using another agent? Paste the text of `SKILL.md`, below the `---` block, into its rules file.

## Use

| Agent | Type |
|---|---|
| Claude Code | `/no-slop` |
| Claude Code, installed as a plugin | `/no-slop:no-slop` |
| Codex | `$no-slop` |

Then write your request as usual:

```text
/no-slop login page stuck on loading check n fix
```

It can also load by itself when you say things like "keep it short", "minimal change" or "no AI slop". Say `stop no-slop` to turn it off.

**To keep it always on**, add this line to `CLAUDE.md`, or to `AGENTS.md` for Codex and others:

```text
Use the no-slop skill for every task.
```

## FAQ

**Does it save money?**
Not on small tasks. Loading any skill uses tokens, and in the benchmark that slightly outweighed the shorter replies. Long sessions were not tested.

**Does it guarantee no mistakes?**
No. It makes the agent test its work and admit what it did not test.

**Which agents were tested?**
The benchmark ran in Claude Code only. The installer was checked for Claude Code, Codex, Antigravity and Cursor, but the skill's behavior in the last three was not.

**Can I use it with caveman or anti-slop?**
Pick one per task. Their rules overlap and sometimes disagree. For a deep design or copy audit, use anti-slop.

**How do I update or remove it?**

```bash
npx skills update no-slop
npx skills remove no-slop
```

## Credits

Inspired by [Andrej Karpathy's notes](https://x.com/karpathy/status/2015883857489522876) on LLM coding mistakes, [caveman](https://github.com/JuliusBrussee/caveman) and [anti-slop](https://github.com/miqdadbadjuber/anti-slop). The rules here are written from scratch.

## License

[MIT](LICENSE)
