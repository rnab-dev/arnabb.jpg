import type { ReactNode } from "react";
import type { Photo } from "../../types";
import EditorialPhoto from "./EditorialPhoto";

import { safeHref } from "../../lib/editorial/markdown";

function inline(text: string): ReactNode[] {
  const safeText = text.replace(/!\[[^\]]*\]\([^)]+\)/g, "");
  const pattern = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
  const result: ReactNode[] = [];
  let cursor = 0;
  for (const match of safeText.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > cursor) result.push(safeText.slice(cursor, start));
    const key = `${start}-${match[0]}`;
    if (match[2] && match[3]) {
      const href = safeHref(match[3].trim());
      result.push(
        href ? (
          <a key={key} href={href} rel={href.startsWith("http") ? "noopener noreferrer" : undefined}>
            {match[2]}
          </a>
        ) : (
          match[0]
        ),
      );
    } else if (match[4]) result.push(<strong key={key}>{match[4]}</strong>);
    else if (match[5]) result.push(<em key={key}>{match[5]}</em>);
    else if (match[6]) result.push(<code key={key}>{match[6]}</code>);
    cursor = start + match[0].length;
  }
  if (cursor < safeText.length) result.push(safeText.slice(cursor));
  return result;
}

export default function MarkdownBody({
  body,
  inlinePhotos,
  returnHref,
}: {
  body: string;
  inlinePhotos: Photo[];
  returnHref: string;
}) {
  const publishedBySource = new Map(inlinePhotos.flatMap(photo => [[photo.src, photo], [`photo:${photo.databaseId ?? photo.id}`, photo]] as [string, Photo][]));
  const blocks = body
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  return (
    <div className="journal-prose">
      {blocks.map((block, index) => {
        const image = /^!\[([^\]]*)\]\(([^)]+)\)(?:\n\*([^*\n]+)\*)?$/.exec(block);
        if (image) {
          const photo = publishedBySource.get(/^photo:/i.test(image[2]) ? image[2].toLowerCase() : image[2]);
          return photo ? (
            <EditorialPhoto
              key={index}
              photo={photo}
              alt={image[1] || undefined}
              caption={image[3] || undefined}
              href={`/photo/${photo.slug}?from=${encodeURIComponent(returnHref)}`}
              sizes="(max-width: 768px) 90vw, 70vw"
            />
          ) : null;
        }
        if (block === "---" || block === "***") return <hr key={index} />;
        const heading = /^(#{1,3})\s+(.+)$/.exec(block);
        if (heading)
          return heading[1].length <= 2 ? (
            <h2 key={index}>{inline(heading[2])}</h2>
          ) : (
            <h3 key={index}>{inline(heading[2])}</h3>
          );
        if (block.startsWith("> "))
          return (
            <blockquote key={index}>{inline(block.replace(/^>\s?/gm, "").replace(/\n/g, " "))}</blockquote>
          );
        const lines = block.split("\n");
        if (lines.every((line) => /^[-*+]\s+/.test(line)))
          return (
            <ul key={index}>
              {lines.map((line, i) => (
                <li key={i}>{inline(line.replace(/^[-*+]\s+/, ""))}</li>
              ))}
            </ul>
          );
        if (lines.every((line) => /^\d+\.\s+/.test(line)))
          return (
            <ol key={index}>
              {lines.map((line, i) => (
                <li key={i}>{inline(line.replace(/^\d+\.\s+/, ""))}</li>
              ))}
            </ol>
          );
        return <p key={index}>{inline(block.replace(/!\[[^\]]*\]\([^)]+\)/g, "").replace(/\n/g, " "))}</p>;
      })}
    </div>
  );
}
