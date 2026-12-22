# deep-research

Domain research assistant built with `@grok/agent-sdk`.

It gathers sources through Cursor account MCP connectors when they are
connected, checks claims with the `source-checker` subagent, and saves
briefs for later sessions.

## Local checks

```bash
npx --yes "@grok/agent-sdk@0.8.6" validate --dir .
npx --yes "@grok/agent-sdk@0.8.6" info --dir . --json
npx --yes "@grok/agent-sdk@0.8.6" tool call list_saved_briefs --dir . --input '{}'
npx tsc --noEmit
```

Playground and HTTP are always on. Connect account MCP servers from the
Cursor dashboard so search and fetch tools are available.
