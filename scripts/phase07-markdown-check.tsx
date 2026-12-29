import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import MarkdownBody from "../components/editorial/MarkdownBody";
import type { Photo } from "../types";

const source = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
const photo = {
  id: "published",
  slug: "published-photo",
  src: source,
  width: 1,
  height: 1,
  title: "Published photo",
  alt: "Published photo",
} as Photo;
const body = [
  "## A heading",
  "> A quotation",
  "- One\n- Two",
  "A [safe link](https://example.com) and [unsafe link](javascript:alert(1)).",
  "![Unpublished](https://example.com/unpublished.jpg)",
  `![Published](${source})\n*Published photo*`,
].join("\n\n");
const html = renderToStaticMarkup(
  <MarkdownBody body={body} inlinePhotos={[photo]} returnHref="/journal/test" />,
);
assert.match(html, /<h2>A heading<\/h2>/);
assert.match(html, /<blockquote>A quotation<\/blockquote>/);
assert.match(html, /<ul><li>One<\/li><li>Two<\/li><\/ul>/);
assert.match(html, /href="https:\/\/example.com"/);
assert.doesNotMatch(html, /href="javascript:/);
assert.doesNotMatch(html, /unpublished\.jpg/);
assert.match(html, /published-photo/);
console.log("Markdown headings, quotes, lists, safe links and published-only images: passed");
