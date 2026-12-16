import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { Section } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { posts, getPost } from "@/lib/content/posts";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Resources" };
  return {
    title: post.title,
    description: post.description,
    openGraph: { type: "article", title: post.title, description: post.description },
  };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-14 md:py-16">
          <div className="mx-auto max-w-3xl">
            <Link href="/resources" className="inline-flex items-center gap-1 text-sm text-white/70 hover:text-white">
              <ArrowLeft className="size-4" /> All guides
            </Link>
            <span className="mt-6 block text-[12px] font-bold uppercase tracking-wider text-gold">
              {post.category}
            </span>
            <h1 className="mt-2 text-balance text-3xl text-white md:text-5xl">{post.title}</h1>
            <div className="mt-5 flex items-center gap-4 text-sm text-white/60">
              <span>{formatDate(post.date)}</span>
              <span className="inline-flex items-center gap-1"><Clock className="size-4" /> {post.readMinutes} min read</span>
            </div>
          </div>
        </div>
        <div className="rule-brand" />
      </section>

      <Section tone="light">
        <article className="mx-auto max-w-3xl">
          {post.body.map((block, i) => {
            if (block.type === "h2") {
              return (
                <h2 key={i} className="mt-10 text-2xl text-navy first:mt-0">
                  {block.text}
                </h2>
              );
            }
            if (block.type === "ul") {
              return (
                <ul key={i} className="mt-4 space-y-2">
                  {block.items?.map((it) => (
                    <li key={it} className="flex items-start gap-3 text-[15px] leading-relaxed text-muted-foreground">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet" /> {it}
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={i} className="mt-4 text-[15px] leading-relaxed text-muted-foreground first:mt-0">
                {block.text}
              </p>
            );
          })}
        </article>
      </Section>

      <CtaBand />
    </>
  );
}
