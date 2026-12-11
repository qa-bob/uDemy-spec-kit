# GitLab merge request

Use this when the project is hosted on GitLab instead of GitHub. It mirrors the "Open a PR" steps in the `pr-review` skill, with GitLab's names and tools. This repo's remote is currently GitHub; check `git remote -v` first.

## Before opening

Same gates as a PR:
- Not on `main`; working tree clean; commits follow the `commit` skill.
- `npm run typecheck`, `npm test` and `npm run test:e2e:chromium` are green, or the remaining failures are filed product bugs the user accepts.
- Branch is pushed: `git push -u origin <branch>` (asks first).

## Title

Conventional Commits style, under 72 characters, with the Jira key if there is one:

```
feat(widgets): validate negative prices (QA-123)
```

Prefix the title with `Draft: ` while work is in progress. GitLab then blocks merging until it's removed.

## Description template

```markdown
## Summary
<what and why, 2 to 4 sentences>

## Changes
- ...

## How it was tested
- Unit/API: `npm test`: N passed
- E2E: `npm run test:e2e:chromium`: N passed
- Manual: ...

## Coverage
<coverage-gatekeeper verdict: PASS / FAIL / INCOMPLETE, and why>

## Guardrail exceptions
<each `guardrail-exception` added, with its ticket and expiry date, or "None">

## Links
- Jira: <KEY>
- Spec: specs/<feature>/spec.md
- Test plan: specs/<feature>/test-plan.md

## Reviewer notes
<risky areas, decisions to check, anything intentionally left out>

Closes #<issue>
```

`Closes #<issue>` closes a GitLab issue when the MR merges. Don't write it for Jira keys; Jira links come from the key in the title or branch name.

## Create it

Use the `glab` CLI if it's installed (`which glab`):

```bash
glab mr create \
  --target-branch main \
  --title "<title>" \
  --description "$(cat <description-file>)" \
  --label "<label>" \
  --remove-source-branch
```

Add `--draft` for work in progress, `--reviewer <user>` and `--assignee <user>` only when the user names them. Creating an MR is visible to the team: show the title and description and get an explicit yes first. If `glab` isn't installed, give the user the title and description to paste into the GitLab UI. Don't install it.

## Quick actions

GitLab reads lines starting with `/` in the description or comments as commands (`/label ~bug`, `/assign @user`, `/draft`). Only include them when the user asks for that effect, because they run on submit.

## After opening

Report the MR URL and pipeline status (`glab mr view`, `glab ci status`). If the pipeline fails, classify the failure with `.claude/agents/docs/failure-triage.md` before changing anything. Don't merge, approve or resolve threads for the user.
