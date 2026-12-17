# PilotZero

Build self-hosted onboarding tours and check for missing, hidden or duplicate page targets.

[Live demo](https://pilotzero.heapedfox32.chatgpt.site/) · [Input format](API.md) · [Agent skill](skills/p25-pilotzero/SKILL.md) · [MIT license](LICENSE)

## Try it locally

From this checkout, use Node.js 20 or later. No package installation or API key is needed.

```sh
node cli.mjs pilotzero < examples/pilotzero.json
node test.mjs
```

The included fictional example returns three steps, two distinct targets and one three-second wait. For your own data, redirect a JSON object on stdin. The [example](examples/pilotzero.json) shows the required fields.

## Browser

Serve the [browser builder](web/README.md) with `python3 -m http.server 8000 --bind 127.0.0.1 --directory web`. Open http://127.0.0.1:8000 and export a tour. The CLI validates JSON. Use PilotZero.check() on a test page for DOM checks.

## Agent integration

Start `node server.mjs` for a local read-only MCP server offering only `pilotzero`. See [setup and limits](API.md). Keep sensitive inputs in your local shell. Remote agent clients can retain arguments.

## Contribute

Use synthetic test cases, describe the expected result and run the tests above. Never include customer exports, access tokens or private links in issues or commits.

Part of [Project 25 Open Tools](https://github.com/kalashpandey/project-25-open-tools). This checkout runs independently. Retain the MIT notice when redistributing.
