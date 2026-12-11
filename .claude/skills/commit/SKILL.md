---
name: commit
description: Stage and commit changes with a Conventional Commits message, after checks pass. Use when the user asks to commit, save work to git or write a commit message.
argument-hint: "Optional message hint or Jira key"
user-invocable: true
---

# Commit

## User input

```text
$ARGUMENTS
```

## Steps

1. **Look before staging.** Run `git status` and `git diff` (plus `git diff --staged` if anything is already staged). Understand every change you are about to commit.
2. **Branch check.** If the current branch is `main`, stop and use the `create-branch` skill first, unless the user explicitly says to commit to `main`.
3. **Never commit secrets or local artifacts.** Leave out `.env`, `.env.*` (except `.env.example`), anything under `.auth/` or `test/e2e/.auth/`, `*.auth.json`, `credentials.json`, `node_modules/`, `.venv/`, `playwright-report/`, `test-results/`, `coverage/`. If one is staged, unstage it and tell the user.
4. **Run checks:** `npm run typecheck` and `npm test`. If e2e files changed, also `npm run test:e2e:chromium`. If anything fails, stop and report; do not commit a red build unless the user says so.
5. **Stage deliberately** by path (`git add <file> ...`), not `git add -A`, so nothing unexpected slips in.
6. **Write the message** in Conventional Commits form:

   ```
   <type>(<optional scope>): <imperative summary, max 72 chars>

   <body: why the change was made, wrapped at 72 chars>

   Refs: <JIRA-KEY>        # only if there is one
   ```

   Types: `feat`, `fix`, `test`, `refactor`, `docs`, `chore`, `ci`, `perf`, `build`.
   Take the Jira key from the user input or the branch name (e.g. `feat/QA-123-login` gives `QA-123`).
   Add any attribution trailer the session requires.
7. **Commit** with `git commit -F -` and the message on stdin (or a heredoc). `git commit` is an `ask` permission, so the user sees the message before it runs.
8. Show the resulting `git log --oneline -1`. Do **not** push; pushing is a separate step the user asks for.

## Rules

- One logical change per commit. If the diff mixes unrelated work, propose splitting it.
- Never `--amend`, `--no-verify` or force anything unless the user asks.
