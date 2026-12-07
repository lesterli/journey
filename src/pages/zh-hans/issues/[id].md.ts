import type { APIRoute } from "astro";
import { issues, type Issue } from "../../../lib/content";
export function getStaticPaths() {
  return issues.map((issue) => ({
    params: { id: issue.id },
    props: { issue },
  }));
}
export const GET: APIRoute = ({ props }) =>
  new Response((props.issue as Issue).markdown, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
