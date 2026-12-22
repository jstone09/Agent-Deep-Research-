import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

export default defineTool({
  description: "Read one saved research brief by slug.",
  effect: "read",
  inputSchema: z.object({
    slug: z
      .string()
      .min(1)
      .regex(/^[a-z0-9-]+$/),
  }),
  async execute({ slug }, ctx) {
    const markdown = await ctx.host.files.read(`briefs/${slug}.md`, {
      scope: "deployment",
    });
    if (markdown === undefined) {
      return { found: false, slug };
    }
    return { found: true, slug, markdown };
  },
});
