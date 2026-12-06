import type { APIRoute } from "astro";
import { issues, escapeXml as xml, render } from "../../lib/content";
export const GET: APIRoute = ({ site }) => {
  const absolute = (url: string) => new URL(url, site).href;
  const feed =
    '<?xml version="1.0" encoding="utf-8"?>' +
    '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="zh-Hans">' +
    "<title>智能体工程周刊</title>" +
    "<id>" +
    xml(absolute("/zh-hans/atom.xml")) +
    "</id>" +
    '<link href="' +
    xml(absolute("/agentic-engineering/")) +
    '"/>' +
    '<link rel="self" type="application/atom+xml" href="' +
    xml(absolute("/zh-hans/atom.xml")) +
    '"/>' +
    "<updated>" +
    xml(
      [...issues].sort((a, b) => b.updated.localeCompare(a.updated))[0].updated,
    ) +
    "</updated>" +
    "<author><name>智能体工程周刊</name></author>" +
    issues
      .map(
        (issue) =>
          "<entry><id>" +
          xml(absolute(issue.url)) +
          "</id><title>" +
          xml(issue.title) +
          "</title>" +
          '<link href="' +
          xml(absolute(issue.url)) +
          '"/>' +
          '<link rel="alternate" type="text/markdown" href="' +
          xml(absolute("/zh-hans/issues/" + issue.id + ".md")) +
          '"/>' +
          "<published>" +
          xml(issue.published) +
          "</published><updated>" +
          xml(issue.updated) +
          "</updated>" +
          "<summary>" +
          xml(issue.description) +
          "</summary>" +
          '<content type="html" xml:base="' +
          xml(absolute(issue.url)) +
          '">' +
          xml(render(issue.markdown)) +
          "</content></entry>",
      )
      .join("") +
    "</feed>";
  return new Response(feed, {
    headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
  });
};
