# PilotZero reference

Run `node cli.mjs pilotzero < examples/pilotzero.json` from this checkout. Send a UTF-8 JSON object to stdin. Exit code 0 indicates a valid result, 1 indicates invalid data and 2 indicates a usage error. Maximum 512 KiB per string and 2 MiB per request line.

| Tool | Required fields | Result |
|---|---|---|
| `pilotzero` | `flow` | Counts of steps and distinct targets, e.g. `{"steps":3,"targets":2}` |

**PilotZero.** Serialize a tour containing only `name` (1–60 characters) and `steps` (an array of 1–12 objects). Each step requires `target`, `title` (1–64 characters) and `body` (1–240 characters). A step may also include `waitSeconds` as an integer from 0 to 10. Zero and omission check immediately. When any wait is positive, the result also reports `timedSteps` and `maxWaitSeconds` (largest per-step budget). Use single-line text strings without control characters or bidirectional formatting controls. Lengths count Unicode code points after trimming. A target is a case-sensitive ID of 1–48 characters beginning with an ASCII letter, followed by ASCII letters, digits, underscores or hyphens. Omit the leading hash. Repeated targets count once. Validation cannot establish whether the page contains those IDs or whether the tour works in a browser.

Wrap a local browser export for the CLI.

```sh
node -e "process.stdout.write(JSON.stringify({flow:require('node:fs').readFileSync(0,'utf8')}))" < tour.json | node cli.mjs pilotzero
```

## Stdio MCP

Configure the client to start the server using an absolute path. For clients using an mcpServers object, adapt this example.

```json
{
  "mcpServers": {
    "pilotzero": {
      "command": "node",
      "args": ["/absolute/path/to/server.mjs"]
    }
  }
}
```

For Codex TOML configuration, use the equivalent entry.

```toml
[mcp_servers.pilotzero]
command = "node"
args = ["/absolute/path/to/server.mjs"]
```

The client sends newline-delimited JSON-RPC 2.0 over stdio. Initialize, send notifications/initialized, then use tools/list and tools/call. The server supports ping and a read-only tool subset for 2025-11-25, 2025-06-18, 2025-03-26 and 2024-11-05. Send one message per line. Tool names and arguments match the CLI. Results use text content with serialized JSON and include structuredContent for 2025-06-18 and later. Check isError before consuming a result.

Inputs stay in memory. Use only authorized, non-sensitive test data with agents and keep credentials out of requests.
