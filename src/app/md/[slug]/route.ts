import { getAllPosts, getPublishedPostBySlug } from "@/lib/api";
import { MARKDOWN_HEADERS, postToMarkdown } from "@/lib/post-markdown";
import { SITE_URL } from "@/lib/site";

// Served at /posts/<slug>.md via a rewrite in next.config.mjs.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const post = getPublishedPostBySlug(slug);
  if (!post) return new Response("Not found", { status: 404 });

  return new Response(postToMarkdown(post), {
    headers: {
      ...MARKDOWN_HEADERS,
      // The HTML page is the version search engines should index.
      Link: `<${SITE_URL}/posts/${post.slug}>; rel="canonical"`,
    },
  });
}
