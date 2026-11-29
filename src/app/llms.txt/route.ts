import { getAllPosts } from "@/lib/api";
import { SITE_URL } from "@/lib/site";

export async function GET() {
  const posts = getAllPosts();

  const list = posts
    .map(
      (post) =>
        `- [${post.title}](${SITE_URL}/posts/${post.slug}.md): ${post.description ?? post.excerpt}`
    )
    .join("\n");

  const body = `# Mohamed Almadih — Engineering Journal

> Technical notes and deep dives on distributed systems, databases, asynchronous architectures, and modern web performance by Mohamed Almadih.

Written by Mohamed Almadih, a software engineer based in Khartoum, Sudan. Every post link below is a Markdown copy; drop the \`.md\` suffix for the HTML page. The full text of every post is at ${SITE_URL}/llms-full.txt.

## Posts

${list}

## About

- [About the author](${SITE_URL}/about): background, projects and links
- [RSS feed](${SITE_URL}/feed.xml): new posts
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}
