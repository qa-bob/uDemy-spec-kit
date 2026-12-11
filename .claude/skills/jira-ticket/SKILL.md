---
name: jira-ticket
description: Draft a well-formed Jira ticket (story, task, bug or test) with acceptance criteria, and file it only after the user confirms. Use when the user asks to create, write or draft a Jira ticket, story, task or issue.
argument-hint: "What the ticket is about, its type, and the Jira project key"
user-invocable: true
---

# Jira ticket

## User input

```text
$ARGUMENTS
```

## 1. Gather

You need: **project key**, **issue type** (Story, Task, Bug, Test, Sub-task) and enough context to write acceptance criteria. Pull context from the conversation, the spec-kit spec (`specs/<feature>/spec.md`) or the code. Ask only for what is missing, in one message. For bugs, use the `report-bug` skill to build the content, then come back here to file it.

## 2. Draft

Save the draft to `docs/jira/<short-slug>.md` and show it to the user:

```markdown
**Project:** <KEY>    **Type:** <Story|Task|Bug|Test>    **Priority:** <Highest..Lowest>
**Summary:** <under 100 chars; stories: "As a <role>, I can <action>">
**Labels:** <e.g. qa, e2e, api>    **Components:** <if known>
**Linked to:** <epic / related keys>

## Description
<why this matters and what is in scope. Also what is explicitly out of scope>

## Acceptance criteria
- [ ] Given <context>, when <action>, then <observable result>
- [ ] ...

## Test notes
<how QA will verify it: test types, data, environments; link a test plan if there is one>

## Definition of done
- [ ] Automated tests added and passing (unit / API / e2e as relevant)
- [ ] Code reviewed and merged
- [ ] Acceptance criteria verified
```

Acceptance criteria must be testable: an observable outcome, no "works correctly" or "is fast" without a number.

## 3. File, only after an explicit yes

Creating a ticket is visible to the whole team. Show the final draft and ask: "Create this ticket in <KEY>?"
- If an Atlassian/Jira MCP tool is available in this session, use it, then report the new key and URL.
- Otherwise, if the `acli` CLI is installed, use `acli jira workitem create` with the fields above.
- Otherwise, leave the markdown file ready to paste and say so. Never invent a ticket key.

Never put credentials, tokens or customer personal data in a ticket.
