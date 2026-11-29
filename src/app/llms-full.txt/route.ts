import { getAllPosts } from "@/lib/api";
import { MARKDOWN_HEADERS, postToMarkdown } from "@/lib/post-markdown";

export const dynamic = "force-static";

export async function GET() {
  const posts = getAllPosts().map(postToMarkdown).join("\n---\n\n");
  const body = `# Mohamed Almadih — Engineering Journal (full text)\n\n> Every published post on https://blog.almadih.dev as Markdown, newest first.\n\n${posts}`;
  return new Response(body, { headers: MARKDOWN_HEADERS });
}
