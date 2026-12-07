import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { marked } from "marked";

const source = z.object({ id: z.string(), title: z.string(), url: z.url() });
const entry = z.object({
  id: z.string(),
  kind: z.enum(["engineering", "evaluation", "embodied", "product", "reading"]),
  title: z.string(),
  section: z.string(),
  description: z.string().trim().min(1).optional(),
  markdown: z.string(),
  sources: z.array(source).min(1),
  open_source: z.boolean().nullable(),
  sponsorship: z.enum(["undisclosed", "none", "paid"]),
  verification: z.literal("source-reported"),
  url: z.string(),
});
const schema = z
  .object({
    schema_version: z.literal(1),
    id: z.string(),
    language: z.literal("zh-hans"),
    title: z.string(),
    description: z.string(),
    published: z.iso.datetime({ offset: true }),
    updated: z.iso.datetime({ offset: true }),
    date_precision: z.literal("day"),
    revision: z.string().length(64),
    markdown: z.string(),
    entries: z.array(entry),
    sources: z.array(source),
    url: z.string(),
  })
  .strict();
export type Issue = z.infer<typeof schema>;
export type Entry = z.infer<typeof entry>;
const directory = path.resolve(
  process.env.JOURNEY_ISSUES_DIR ?? "published/issues",
);
if (!fs.existsSync(directory))
  throw new Error(
    "Issue directory is missing. See the publishing workflow in README.md.",
  );
export const issues = fs
  .readdirSync(directory)
  .filter((f) => f.endsWith(".json"))
  .map((f) =>
    schema.parse(JSON.parse(fs.readFileSync(path.join(directory, f), "utf8"))),
  )
  .sort((a, b) => b.published.localeCompare(a.published));
if (!issues.length) throw new Error("No issues imported");
if (new Set(issues.map((i) => i.id)).size !== issues.length)
  throw new Error("Duplicate issue IDs");
export const latest = issues[0];
export const issueTitle = (issue: Issue) =>
  issue.title.split("｜").slice(1).join("｜") || issue.title;
export const dateLabel = (date: string) =>
  new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Tokyo",
  }).format(new Date(date));
export const render = (markdown: string) =>
  marked.parse(markdown, { async: false });
export function issueBody(issue: Issue) {
  let index = 0;
  let text = issue.markdown.replace(/^# .*\n/, "");
  // The reading page already supplies the issue date and column identity.
  text = text.replace(/^\s*\d{4} 年 \d{1,2} 月 \d{1,2} 日\s*\n/, "");
  text = text.replace(/^\s*> 每周五发布，[^\n]*\n/, "");
  text = text.replace(/^智能体工程周刊关注[^\n]*\n\n/gm, "");
  text = text.replace(/^欢迎投稿，[^\n]*\n\n/gm, "");
  text = text.replace(/^内容覆盖[^\n]*\n\n/gm, "");
  text = text.replace(
    /^本期依据一手文章与官方发布资料整理。实验数据归属于原作者或厂商，产品更新尚未亲测。\n\n/gm,
    "",
  );
  text = text.replace(/^## 关于本刊\s*(?=## |$)/m, "");
  text = text.replace(
    /^(?:厂商产品更新|开源产品更新|Claude Resources) · (\d{1,2} 月 \d{1,2} 日(?:、\d{1,2} 月 \d{1,2} 日)*)(?: · [^\n]+)?$/gm,
    "",
  );
  text = text.replace(/^### (.*)$/gm, (_line, title) => {
    const item = issue.entries[index++];
    const citations = title.replace(
      /<sup>(.*?)<\/sup>/g,
      (_m: string, body: string) =>
        "<sup>" +
        body.replace(
          /\[(\d+)\]/g,
          '<a href="#source-$1" aria-label="参考资料 $1">[$1]</a>',
        ) +
        "</sup>",
    );
    return (
      '<h3 id="' +
      item.id +
      '"><a href="' +
      escapeXml(item.url) +
      '">' +
      citations.replace(/<sup>[\s\S]*?<\/sup>/g, "") +
      "</a>" +
      (citations.match(/<sup>[\s\S]*?<\/sup>/g) ?? []).join("") +
      "</h3>"
    );
  });
  text = text.replace(
    /^\[(\d+)\] (.+?)  \n(https?:\/\/\S+)/gm,
    '<p class="source" id="source-$1"><a href="$3">[$1] $2</a></p>',
  );
  return render(text);
}
export const escapeXml = (value: string) =>
  value.replace(
    /[<>&"']/g,
    (c) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!,
  );
