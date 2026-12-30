# Contributing to no-slop

Thanks for helping. The skill is one short file on purpose, so the bar for adding text is high.

## Report a problem

Open an [issue](https://github.com/ItzYourHacker/no-slop/issues/new/choose) with the exact request you typed, what the agent did, and what it should have done. Real examples get fixed fastest. Remove private code and secrets first.

## Change the skill

Edit `plugin/skills/no-slop/SKILL.md`. A new rule should:

1. Fix something an agent really did wrong. Show the request and the reply.
2. Say what to do in one line, in plain words.
3. Replace or shorten an existing rule if it can. Every word is loaded each time the skill is used.
4. Work for everyone, not for one project or person.

Then compare before and after:

```bash
node scripts/check.mjs
node bench/run.mjs 1 none,no-slop
```

The benchmark uses your own Claude account. Put both results in the pull request. If you can't run it, say so.

## Change the benchmark

Keep it fair. Every skill gets the same tasks, model and limits, and the README reports the results as they are, including where no-slop loses.

## Pull requests

- One change per pull request.
- Don't reformat text you aren't changing.
- By contributing, you agree that your work is released under the [MIT license](LICENSE) and that you follow the [code of conduct](CODE_OF_CONDUCT.md).
