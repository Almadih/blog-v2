import { Calendar, Clock } from "lucide-react";
import Image from "next/image";
import { getAllPosts, getPublishedPostBySlug, getRelatedPosts } from "@/lib/api";
import markdownStyles from "@/app/_components/markdown-styles.module.css";
import MarkdownComponent from "@/app/_components/markdown-component";
import Header from "@/app/_components/header";
import RelatedPost from "@/app/_components/related-post";
import Tag from "@/app/_components/tag";
import { notFound } from "next/navigation";
import { getAuthor } from "@/lib/author";
import ReadTime from "@/app/_components/read-time";
import { Metadata } from "next";
import Footer from "@/app/_components/footer";
import { DEFAULT_OG_IMAGE, SITE_URL, absoluteUrl } from "@/lib/site";
import { jsonLdScript } from "@/lib/json-ld";

// Only published posts are generated; drafts and unknown slugs return 404.
export const dynamicParams = false;

type Params = Promise<{
  slug: string;
}>;

export default async function BlogPost({ params }: { params: Params }) {
  const { slug } = await params;
  const post = getPublishedPostBySlug(slug);

  if (!post) {
    return notFound();
  }
  const author = getAuthor();
  const relatedPosts = getRelatedPosts(post);
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  const formattedDate = fmt(post.date);

  const url = `${SITE_URL}/posts/${post.slug}`;
  const description = post.description ?? post.excerpt;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description,
        datePublished: post.date,
        dateModified: post.updated || post.date,
        author: { "@id": `${SITE_URL}/#person` },
        publisher: { "@id": `${SITE_URL}/#person` },
        image: [absoluteUrl(post.coverImage || DEFAULT_OG_IMAGE.url)],
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        isPartOf: { "@id": `${SITE_URL}/#blog` },
        keywords: post.tags?.join(", "),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: post.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <Header showShare post={{ title: post.title }} />

      <main id="main-content" tabIndex={-1} className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="max-w-3xl mx-auto">
          <article>
            {/* Article Header */}
            <header className="mb-10 sm:mb-14">
              <div className="flex items-center flex-wrap gap-2 mb-6">
                {post?.tags?.map((tag) => (
                  <Tag key={tag} tag={tag} />
                ))}
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white mb-6 leading-[1.2]">
                {post.title}
              </h1>

              <div className="flex items-center justify-between flex-wrap gap-4 py-4 border-y border-white/[0.08] text-xs text-zinc-400 font-mono">
                <div className="flex items-center space-x-3">
                  <div className="relative h-8 w-8 rounded-full ring-1 ring-white/10 overflow-hidden bg-zinc-800">
                    <Image
                      src={author.picture || "/placeholder.svg"}
                      alt=""
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </div>
                  <span className="text-zinc-200 font-sans font-medium text-sm">
                    {author.name}
                  </span>
                </div>

                <div className="flex items-center space-x-4">
                  <span className="inline-flex items-center">
                    <Calendar className="h-3.5 w-3.5 mr-1.5 text-zinc-400" />
                    <time dateTime={post.date}>{formattedDate}</time>
                    {post.updated && (
                      <span className="ml-2">
                        Updated{" "}
                        <time dateTime={post.updated}>{fmt(post.updated)}</time>
                      </span>
                    )}
                  </span>
                  <span className="inline-flex items-center">
                    <Clock className="h-3.5 w-3.5 mr-1.5 text-zinc-400" />
                    <ReadTime text={post.content} />
                  </span>
                </div>
              </div>
            </header>

            {post.coverImage && (
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-white/[0.08] mb-12 bg-zinc-950">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 800px"
                  className="object-cover"
                />
              </div>
            )}

            <div
              className={`prose prose-invert prose-zinc max-w-none ${markdownStyles["markdown"]}`}
            >
              <MarkdownComponent content={post.content} />
            </div>
          </article>

          {/* Related Posts */}
          {relatedPosts.length > 0 && (
            <section className="mt-20 pt-12 border-t border-white/[0.08]">
              <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-6">
                Related Articles
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {relatedPosts.map((post) => (
                  <RelatedPost key={post.slug} post={post} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPublishedPostBySlug(slug);
  const author = getAuthor();

  if (!post) {
    return notFound();
  }

  // The root layout's title template appends " | Mohamed Almadih".
  const title = post.title;
  const socialTitle = `${post.title} | Mohamed Almadih`;
  const url = `${SITE_URL}/posts/${post.slug}`;
  const description = post.description ?? post.excerpt;

  return {
    title,
    description,
    alternates: {
      canonical: `/posts/${post.slug}`,
      types: { "text/markdown": `/posts/${post.slug}.md` },
    },
    openGraph: {
      title: socialTitle,
      description,
      type: "article",
      url,
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      authors: [author.name],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      creator: `@${author.twitterHandle}`,
      title: socialTitle,
      description,
    },
  };
}

export async function generateStaticParams() {
  const posts = getAllPosts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}
