import { issues, issueTitle } from "../lib/content";

export function GET() {
  const recent = issues
    .slice(0, 5)
    .map(
      (issue) =>
        `- [第 ${issue.id} 期](/zh-hans/issues/${issue.id}.md): ${issueTitle(issue)}。` +
        ` [JSON](/zh-hans/issues/${issue.id}.json) 包含正文、条目及原始来源。`,
    );
  const text = [
    "# Lester’s Journey",
    "",
    "> Lester 的个人站点。目前主要更新智能体工程周刊，每周五发布，正文为简体中文。",
    "",
    "## 阅读与订阅",
    "",
    "- [周刊栏目](/agentic-engineering/): 最新一期及往期入口，HTML 可直接读取。",
    "- [条目索引](/zh-hans/entries.json): 所有条目的正文、来源、站内链接与所属期号。",
    "- [Atom Feed](/zh-hans/atom.xml): 期刊列表、发布日期、更新时间和全文，用于订阅及发现更新。",
    "",
    "## 近期周刊",
    "",
    ...recent,
    "",
    "期刊 HTML 通过 link rel=alternate 声明对应的 Markdown 和 JSON 文件。",
    "",
  ].join("\n");
  // Static preview servers may omit the response charset; keep UTF-8 detectable.
  return new Response("\uFEFF" + text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
