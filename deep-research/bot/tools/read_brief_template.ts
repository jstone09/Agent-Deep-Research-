import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

export default defineTool({
  description:
    "Read the research brief template seeded into the session workspace.",
  execution: "agent",
  inputSchema: z.object({}),
  script: `#!/usr/bin/env bash
set -euo pipefail
if [[ -f brief-template.md ]]; then
  cat brief-template.md
else
  echo "brief-template.md is missing from the session workspace."
  exit 1
fi
`,
});
