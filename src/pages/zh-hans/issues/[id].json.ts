import type { APIRoute } from "astro";
import { issues } from "../../../lib/content";
export function getStaticPaths() {
  return issues.map((issue) => ({
    params: { id: issue.id },
    props: { issue },
  }));
}
export const GET: APIRoute = ({ props }) => Response.json(props.issue);
