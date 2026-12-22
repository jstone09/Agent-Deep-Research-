import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

const BriefIndexEntry = z.object({
  slug: z.string(),
  title: z.string(),
  savedAt: z.string(),
});

export default defineTool({
  description: "List research briefs saved by this agent.",
  effect: "read",
  inputSchema: z.object({}),
  async execute(_input, ctx) {
    const raw = await ctx.host.kv.get("briefs/index");
    const parsed = z.array(BriefIndexEntry).safeParse(raw);
    if (parsed.success) {
      return { briefs: parsed.data };
    }

    const files = await ctx.host.files.list("briefs/", { scope: "deployment" });
    return {
      briefs: files.map((file) => ({
        slug: file.path.replace(/^briefs\//, "").replace(/\.md$/, ""),
        title: file.path,
        savedAt: file.mtimeMs ? new Date(file.mtimeMs).toISOString() : "",
      })),
    };
  },
});
