# uDemy Spec Kit

A personal sandbox for learning and testing [GitHub Spec Kit](https://github.com/github/spec-kit) and Spec-Driven Development (SDD) while working through a Udemy course.

> **Note:** This repo is for course exercises and experimentation only. It is not production code, and its contents may change, break, or be thrown away as the course moves along.

## Purpose

- Follow along with the Udemy course on Spec Kit and spec-driven coding
- Practice the SDD workflow: constitution → specify → plan → tasks → implement
- Try out Spec Kit features, templates, and integrations with Claude Code

## Setup

This repo was set up with the Spec Kit CLI using the Claude integration:

```bash
uvx --from git+https://github.com/github/spec-kit.git specify init --here --integration claude
```

### Repo layout

| Path | What it holds |
|---|---|
| `.claude/skills/` | Spec Kit commands, installed as Claude Code skills |
| `.specify/memory/` | Project constitution and other persistent context |
| `.specify/templates/` | Templates for specs, plans, and tasks |
| `.specify/scripts/` | Helper scripts the Spec Kit commands use |
| `.specify/workflows/` | Workflow definitions |
| `specs/` | Feature specs, plans, and task lists (created as features are specified) |

## Working in VS Code with Claude Code

1. Open this folder in VS Code.
2. Open the Claude Code extension panel.
3. Type `/speckit` to see the available Spec Kit commands.

### Core workflow

| Step | Command | Purpose |
|---|---|---|
| 1 | `/speckit.constitution` | Set the project's guiding principles |
| 2 | `/speckit.specify` | Describe what to build and why |
| 3 | `/speckit.clarify` | Resolve open questions in the spec (optional) |
| 4 | `/speckit.plan` | Choose the tech stack and design the approach |
| 5 | `/speckit.tasks` | Break the plan into actionable tasks |
| 6 | `/speckit.analyze` | Check spec, plan, and tasks for consistency (optional) |
| 7 | `/speckit.implement` | Build it, task by task |

Also installed: `/speckit.checklist` and `/speckit.converge` (Spec Kit 1.5.1.dev0).

## Testing tools

| Tool | Purpose | Install |
|---|---|---|
| [Zod](https://zod.dev) | TypeScript schema validation for API requests and responses | `npm install` |
| [Vitest](https://vitest.dev) | Unit tests for schemas and code | `npm install` |
| [Playwright](https://playwright.dev) | End-to-end UI tests in TypeScript (Chromium, Firefox, WebKit) | `npm install` then `npm run playwright:install` |
| [Schemathesis](https://schemathesis.readthedocs.io) | Property-based API testing from an OpenAPI spec | `pip install -r requirements-dev.txt` |

```bash
cp .env.example .env        # then fill in real values (never committed)
npm install
npm test                    # Vitest + Zod schema tests
npm run typecheck
pip install -r requirements-dev.txt
npm run test:api:fuzz       # Schemathesis against $OPENAPI_SCHEMA_URL
```

### Playwright layout

| Path | What it holds |
|---|---|
| `playwright.config.ts` | Browsers, base URL, reporters, retries, trace/screenshot/video settings |
| `test/e2e/specs/` | Test specs (`*.spec.ts`) |
| `test/e2e/pages/` | Page objects (extend `BasePage`) |
| `test/e2e/fixtures/` | Custom fixtures that inject page objects into tests |
| `test/e2e/setup/` | Auth setup that runs once and saves session state to `test/e2e/.auth/` (git-ignored) |

```bash
npm run playwright:install   # one-time browser download
npm run test:e2e             # all browsers, headless
npm run test:e2e:ui          # interactive UI mode
npm run test:e2e:report      # open the last HTML report
```

Schemathesis reports are written to `test/api/.schemathesis/`, which is git-ignored.

## Resources

- [Spec Kit on GitHub](https://github.com/github/spec-kit)
- [Spec Kit documentation](https://github.github.io/spec-kit/)
