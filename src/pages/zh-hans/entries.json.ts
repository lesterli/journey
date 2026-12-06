import { issues } from "../../lib/content";
export function GET() {
  return Response.json({
    schema_version: 1,
    language: "zh-hans",
    entries: issues.flatMap((issue) =>
      issue.entries.map((entry) => ({
        ...entry,
        issue_id: issue.id,
        published: issue.published,
        updated: issue.updated,
        revision: issue.revision,
      })),
    ),
  });
}
