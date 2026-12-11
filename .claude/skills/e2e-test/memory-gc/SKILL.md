---
name: memory-gc
description: Garbage-collect the shared agent memory in .claude/agent-memory/ - remove secrets, expired and wrong entries, merge duplicates and keep files within the size limit. Use when agent memory is stale, noisy or oversized, after a burst of e2e runs, or when asked to clean up or prune agent memory.
argument-hint: "Optional: one memory file or agent name (default: all)"
user-invocable: true
---

# Memory GC

## User input

```text
$ARGUMENTS
```

## What this does

Applies the rules in `.claude/agents/docs/agent-memory-protocol.md` to `.claude/agent-memory/`. The work itself is done by the `memory-curator` agent; this skill is the entry point and the checkpoint around it.

## Steps

1. **Check there's something to collect.** If `.claude/agent-memory/` doesn't exist or is empty, say so and stop.
2. **Snapshot first.** Run `git status --short .claude/agent-memory/`. If there are uncommitted memory changes, tell the user, because the clean-up diff will be mixed with them. Ask whether to commit them first (`commit` skill).
3. **Run `memory-curator`** on the files named in the input, or all of them. It scans for secrets first, then verifies references, expires entries past their review date, merges duplicates, prunes what doesn't belong, and enforces the format and the ~100-line limit.
4. **Show the result** with `git diff --stat .claude/agent-memory/` and the curator's table of changes (file, entry, action, reason). Never print a removed secret; give the file and line only.
5. **If the curator removed a secret,** tell the user to rotate that credential right away and to consider purging it from git history, since it may already have been committed or pushed.
6. **Leave the diff uncommitted** and ask whether to commit it (`commit` skill, message like `chore(memory): prune agent memory`). Don't commit or push on your own.

## e2e-specific entries

When pruning, keep entries that are still reproducible and drop the rest: a flake's confirmed cause and the browser it affects, a locator or page change that broke tests, environment quirks (rate limits, slow pages, test-data resets). Re-verify these against the current page objects in `test/e2e/pages/` and the specs before keeping them.

## Limits

- Edits only `.claude/agent-memory/`. Never touch skills, rules, tests or config.
- Never read `.env`, `.env.*` or `.auth/` files.
- When unsure an entry is still true, downgrade it to suspected rather than deleting it.
