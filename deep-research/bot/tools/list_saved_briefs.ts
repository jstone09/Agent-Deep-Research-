import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

const BriefIndexEntry = z.object({
  slug: z.string(),
  title: z.string(),
  savedAt: z.string(),
});

type BriefIndexEntry = z.infer<typeof BriefIndexEntry>;

function slugFromPath(path: string): string {
  return path.replace(/^briefs\//, "").replace(/\.md$/, "");
}

function briefEntryKey(slug: string): string {
  return `briefs/entry/${slug}`;
}

function entryFromMarkdown(
  slug: string,
  markdown: string | undefined,
  mtimeMs: number | undefined,
): BriefIndexEntry {
  const title = markdown?.match(/^# (.+)$/m)?.[1] ?? slug;
  const savedAt =
    markdown?.match(/^Saved: (.+)$/m)?.[1] ??
    (mtimeMs ? new Date(mtimeMs).toISOString() : "");
  return { slug, title, savedAt };
}

export default defineTool({
  description: "List research briefs saved by this agent.",
  effect: "read",
  inputSchema: z.object({}),
  async execute(_input, ctx) {
    const files = await ctx.host.files.list("briefs/", { scope: "deployment" });
    const rawIndex = await ctx.host.kv.get("briefs/index");
    const parsedIndex = z.array(BriefIndexEntry).safeParse(rawIndex);
    const indexBySlug = new Map(
      (parsedIndex.success ? parsedIndex.data : []).map((entry) => [
        entry.slug,
        entry,
      ]),
    );

    const briefs: BriefIndexEntry[] = [];
    for (const file of files) {
      if (!file.path.endsWith(".md")) {
        continue;
      }
      const slug = slugFromPath(file.path);
      const stored = BriefIndexEntry.safeParse(
        await ctx.host.kv.get(briefEntryKey(slug)),
      );
      if (stored.success) {
        briefs.push(stored.data);
        continue;
      }
      const indexed = indexBySlug.get(slug);
      if (indexed) {
        briefs.push(indexed);
        continue;
      }
      const markdown = await ctx.host.files.read(file.path, {
        scope: "deployment",
      });
      briefs.push(entryFromMarkdown(slug, markdown, file.mtimeMs));
    }

    return { briefs };
  },
});
