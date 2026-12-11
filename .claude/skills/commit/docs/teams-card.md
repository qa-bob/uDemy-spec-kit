# Teams card

A short Microsoft Teams notification (an Adaptive Card) announcing a commit, merge request or PR to the team channel. Draft it from the real commit or MR data; never invent values.

## Rules

- **Posting is an outward action.** Draft the card and show it to the user. Post only after an explicit yes, to the channel they name.
- The Teams webhook URL is a secret. Read it from an environment variable (`TEAMS_WEBHOOK_URL`) the user has set; never print it, write it to a file, commit it or put it in the card. Don't read `.env` to find it. If the variable isn't set, give the user the card JSON and stop.
- Include only what the team needs: the commit or MR title, author, branch, test result and the link. No secrets, tokens, `.env` values, customer data or internal stack traces.
- Keep it short. One title, a few facts, one button.

## Card template

```json
{
  "type": "message",
  "attachments": [
    {
      "contentType": "application/vnd.microsoft.card.adaptive",
      "content": {
        "$schema": "http://adaptivecards.io/schemas/adaptive-card.json",
        "type": "AdaptiveCard",
        "version": "1.4",
        "body": [
          {
            "type": "TextBlock",
            "text": "<title: e.g. feat(widgets): validate negative prices>",
            "weight": "Bolder",
            "size": "Medium",
            "wrap": true
          },
          {
            "type": "FactSet",
            "facts": [
              { "title": "Author", "value": "<name>" },
              { "title": "Branch", "value": "<branch>" },
              { "title": "Jira", "value": "<KEY or none>" },
              { "title": "Tests", "value": "<e.g. 42 passed, 0 failed>" },
              { "title": "Status", "value": "<Draft | Ready for review | Merged>" }
            ]
          },
          {
            "type": "TextBlock",
            "text": "<one or two sentences: what changed and why>",
            "wrap": true
          }
        ],
        "actions": [
          {
            "type": "Action.OpenUrl",
            "title": "View merge request",
            "url": "<MR or PR URL>"
          }
        ]
      }
    }
  ]
}
```

## Filling it in

| Field | Source |
|---|---|
| Title | the MR or PR title, or `git log -1 --format=%s` |
| Author | `git log -1 --format=%an`, or the MR author |
| Branch | `git branch --show-current` |
| Jira | the key in the branch name or title |
| Tests | the latest `npm test` and Playwright results you ran. If you didn't run them, write "not run". |
| Status | the real MR or PR state |
| URL | from `glab mr view` or `gh pr view`. Never guess it. |

## Post it (only after approval)

```bash
curl -fsS -X POST "$TEAMS_WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d @<card-file>.json
```

Save the card to the scratchpad or `docs/teams/<slug>.json`, not a place that gets committed with a real URL in it. Report the HTTP status only. A 2xx response means Teams accepted it. A 4xx usually means the webhook was removed or the card JSON is invalid, so check that the JSON parses first (`jq . <card-file>.json`).
