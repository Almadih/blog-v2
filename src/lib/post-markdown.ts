import { Post } from "@/interfaces/post";
import { SITE_URL } from "./site";

/** A post as standalone Markdown for AI agents: title, metadata, then the body with absolute links. */
export function postToMarkdown(post: Post): string {
  const url = `${SITE_URL}/posts/${post.slug}`;
  const meta = [
    `- URL: ${url}`,
    `- Author: Mohamed Almadih (${SITE_URL}/about)`,
    `- Published: ${post.date}`,
    post.updated && `- Updated: ${post.updated}`,
    post.tags?.length && `- Tags: ${post.tags.join(", ")}`,
  ].filter(Boolean);
  // Root-relative links and images ("](/...") only resolve on the site itself.
  const body = post.content.trim().replace(/\]\(\//g, `](${SITE_URL}/`);
  return `# ${post.title}\n\n> ${post.description ?? post.excerpt}\n\n${meta.join("\n")}\n\n${body}\n`;
}

export const MARKDOWN_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": "s-maxage=3600, stale-while-revalidate",
};
