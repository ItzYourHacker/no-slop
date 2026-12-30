# Security

## Report a problem

Please don't open a public issue. Use [private vulnerability reporting](https://github.com/ItzYourHacker/no-slop/security/advisories/new), which only the maintainer can see.

Include what happens, how to reproduce it, and which agent you used.

## What is in this repo

- `plugin/skills/no-slop/SKILL.md` is plain text. It has no scripts, hooks, network calls or dependencies. Installing the skill copies only this folder.
- The Claude Code plugin adds the same file and nothing that runs.
- `bench/run.mjs` and `scripts/check.mjs` are for contributors. The benchmark starts Claude Code in temporary folders and lets it edit files and run Node there. Read it before running it.

## Worth reporting

- Text in the skill that could make an agent leak secrets, delete data, or act without the user's approval.
- A way to make the plugin or the scripts run code the user did not expect.

## Good to know

A skill is advice to a model, not a safety barrier. Keep your agent's permission prompts on, and read any skill before installing it.

## Supported versions

Only the latest version on `main` gets fixes.
