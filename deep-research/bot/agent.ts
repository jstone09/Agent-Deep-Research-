import { defineAgent } from "@grok/agent-sdk";

export default defineAgent({
  name: "deep-research",
  description:
    "Domain research assistant that gathers sources, checks claims, and saves briefs.",
  model: {
    id: "grok-4.7",
    params: [
      { id: "reasoning_effort", value: "high" },
      { id: "fast", value: "true" },
    ],
  },
});
