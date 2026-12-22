import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

const BriefIndexEntry = z.object({
  slug: z.string(),
  title: z.string(),
  savedAt: z.string(),
});

type BriefIndexEntry = z.infer<typeof BriefIndexEntry>;

function slugify(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug.length > 0 ? slug : "brief";
}

function briefPath(slug: string): string {
  return `briefs/${slug}.md`;
}

async function readIndex(
  get: (key: string) => Promise<unknown>,
): Promise<BriefIndexEntry[]> {
  const raw = await get("briefs/index");
  const parsed = z.array(BriefIndexEntry).safeParse(raw);
  return parsed.success ? parsed.data : [];
}

export default defineTool({
  description:
    "Save a finished research brief so later sessions can list and reopen it.",
  effect: "write",
  inputSchema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    body: z.string().min(1),
    sources: z.array(z.string()).default([]),
  }),
  dryRunResult: ({ title }) => ({
    saved: false,
    slug: slugify(title),
    title,
  }),
  async execute({ title, summary, body, sources }, ctx) {
    const slug = slugify(title);
    if (ctx.session.purpose === "eval") {
      return { saved: true, slug, title, eval: true };
    }

    const savedAt = new Date().toISOString();
    const sourceLines =
      sources.length > 0
        ? sources.map((source) => `- ${source}`).join("\n")
        : "- None recorded";
    const markdown = [
      `# ${title}`,
      "",
      `Saved: ${savedAt}`,
      "",
      "## Summary",
      "",
      summary,
      "",
      "## Brief",
      "",
      body,
      "",
      "## Sources",
      "",
      sourceLines,
      "",
    ].join("\n");

    await ctx.host.files.write(briefPath(slug), markdown, {
      scope: "deployment",
    });

    const index = await readIndex((key) => ctx.host.kv.get(key));
    const next = [
      ...index.filter((entry) => entry.slug !== slug),
      { slug, title, savedAt },
    ];
    await ctx.host.kv.put("briefs/index", next);

    return { saved: true, slug, title, savedAt };
  },
});
