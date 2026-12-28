import { slugifyStr } from "@utils/slugify";
import type { CollectionEntry } from "astro:content";

export interface Props {
  href?: string;
  frontmatter: CollectionEntry<"blog">["data"];
  secHeading?: boolean;
}

export default function Card({ href, frontmatter, secHeading = true }: Props) {
  const { title, pubDatetime, description, tags } = frontmatter;
  const Heading = secHeading ? "h2" : "h3";
  const date = new Date(pubDatetime).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return (
    <li className="margin-post-card">
      <a href={href} className="margin-card-link">
        <div className="margin-kicker">{tags?.[0] || "Journal"}</div>
        <Heading
          className="margin-card-title"
          style={{ viewTransitionName: slugifyStr(title) }}
        >
          {title}
        </Heading>
        <p>{description}</p>
        <div className="margin-post-meta">
          <time dateTime={new Date(pubDatetime).toISOString()}>{date}</time>
          <span>Read article →</span>
        </div>
      </a>
    </li>
  );
}
