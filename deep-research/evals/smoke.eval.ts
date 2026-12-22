import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "Saving a research brief calls save_research_brief.",
  async test(t) {
    await t.send(
      'Save a research brief titled "Eval smoke" with summary "The agent can persist a brief." and body "Smoke test body."',
    );
    t.succeeded();
    t.calledTool("save_research_brief");
    t.notCalledTool("echo");
  },
});
