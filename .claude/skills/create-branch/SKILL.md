---
name: create-branch
description: Create a correctly named git branch from an up-to-date main. Use when the user asks to start new work, create a branch or switch to a new branch.
argument-hint: "What the work is, and a Jira key if there is one"
user-invocable: true
---

# Create a branch

## User input

```text
$ARGUMENTS
```

## Spec-kit features use their own branches

If this is a **new feature that will go through spec-kit** (spec, plan, tasks), do not use this skill. Run `/speckit-specify` instead: its script creates the numbered `###-feature-name` branch and the matching `specs/###-feature-name/` folder together.

Use this skill for everything else: bug fixes, test work, chores, docs, refactors.

## Naming

```
<type>/<JIRA-KEY>-<short-kebab-description>
<type>/<short-kebab-description>            # when there is no ticket
```

- `type`: `feat`, `fix`, `test`, `refactor`, `docs`, `chore`, `ci`
- description: 2 to 5 words, lowercase, hyphens, no special characters
- whole name under 60 characters

Examples: `fix/QA-142-login-redirect`, `test/checkout-e2e-coverage`, `chore/bump-playwright`.

## Steps

1. `git status`. If there are uncommitted changes, ask whether to bring them along, commit them first (`commit` skill) or stash them. Do not discard anything.
2. Pick the type and description from the user input. If the work isn't clear enough to name, ask one short question.
3. Update the base: `git switch main` then `git pull --ff-only`. If the pull fails (diverged, offline), report it and ask before going on.
4. Check the name is free: `git branch --list <name>` and `git ls-remote --heads origin <name>`.
5. Create it: `git switch -c <name>`.
6. Report the branch name and the commit it starts from. Do not push until the user asks; the first push is `git push -u origin <name>`.
