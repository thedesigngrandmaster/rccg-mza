import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Clock,
  User,
} from "lucide-react";
import { RelatedSermons } from "@/components/sermons/related-sermons";
import { SermonMedia } from "@/components/sermons/sermon-media";
import { ShareButton } from "@/components/sermons/share-button";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/site";
import { getContent } from "@/lib/content";
import { findSermon, relatedSermons } from "@/lib/content-utils";
import { formatDate, formatDuration } from "@/lib/utils";

type PageProps = { params: Promise<{ slug: string }> };

// Sermon pages render per request so admin edits and deletions are reflected
// immediately and a removed sermon returns a real 404 (not a cached soft 404).
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { sermons } = await getContent();
  const sermon = findSermon(sermons, slug);
  // Throwing before the response body streams lets Next send a real 404.
  if (!sermon) notFound();
  const description = `${sermon.description} ${sermon.speaker.name}. ${sermon.scripture}`.trim();
  return {
    title: sermon.title,
    description,
    alternates: { canonical: `/sermons/${sermon.slug}` },
    openGraph: {
      type: "video.other",
      title: `${sermon.title} — ${sermon.speaker.name}`,
      description,
      url: `/sermons/${sermon.slug}`,
      ...(sermon.coverImage ? { images: [sermon.coverImage] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${sermon.title} — ${sermon.speaker.name}`,
      description,
    },
  };
}

function MetaItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof User;
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-[12px] font-medium text-subtle">
        <Icon aria-hidden="true" className="size-3.5" />
        {label}
      </dt>
      <dd className="mt-1.5 text-pretty text-sm font-medium leading-snug text-foreground">
        {value}
      </dd>
    </div>
  );
}

export default async function SermonPage({ params }: PageProps) {
  const { slug } = await params;
  const { sermons } = await getContent();
  const sermon = findSermon(sermons, slug);
  if (!sermon) notFound();

  const related = relatedSermons(sermons, sermon, 3);
  const sharePath = `/sermons/${sermon.slug}`;

  const videoJsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: sermon.title,
    description: sermon.description,
    uploadDate: sermon.date,
    duration: `PT${sermon.durationMinutes}M`,
    ...(sermon.videoSrc
      ? { contentUrl: `${siteConfig.url}${sermon.videoSrc}` }
      : {}),
    ...(sermon.youtubeUrl || sermon.facebookUrl
      ? { embedUrl: sermon.youtubeUrl || sermon.facebookUrl }
      : {}),
    thumbnailUrl: [
      sermon.coverImage
        ? `${siteConfig.url}${sermon.coverImage}`
        : `${siteConfig.url}/rccg-mza-logo.png`,
    ],
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
  };

  return (
    <article className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 md:px-8 md:pt-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
      />

      <div className="mb-4 flex items-center justify-between gap-4 md:mb-6">
        <Link
          href="/sermons"
          className="-ml-1 inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Sermons
        </Link>
        <ShareButton
          title={sermon.title}
          text={`${sermon.title} — ${sermon.speaker.name} (Mount Zion Assembly)`}
          path={sharePath}
        />
      </div>

      <SermonMedia sermon={sermon} />

      <div className="mt-7 grid gap-10 md:mt-10 md:grid-cols-12 md:gap-10 lg:gap-14">
        <div className="md:col-span-7 lg:col-span-8">
          <p className="text-[13px] font-medium text-accent">
            {sermon.series}
            {sermon.topic ? (
              <span className="text-muted">, {sermon.topic}</span>
            ) : null}
          </p>
          <h1 className="mt-2 text-balance text-[1.875rem] font-semibold leading-[1.06] tracking-[-0.03em] text-foreground md:text-[2.5rem]">
            {sermon.title}
          </h1>

          <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-5 rounded-2xl border border-border bg-surface p-5 shadow-soft sm:grid-cols-4 md:mt-6">
            <MetaItem icon={User} label="Speaker" value={sermon.speaker.name} />
            <MetaItem
              icon={CalendarDays}
              label="Date"
              value={formatDate(sermon.date)}
            />
            <MetaItem
              icon={Clock}
              label="Duration"
              value={formatDuration(sermon.durationMinutes)}
            />
            <MetaItem
              icon={BookOpen}
              label="Scripture"
              value={sermon.scripture || "—"}
            />
          </dl>

          <div className="mt-8">
            <h2 className="text-[15px] font-semibold text-foreground">
              About this message
            </h2>
            <p className="mt-3 text-pretty text-[15px] leading-[1.8] text-muted md:text-base">
              {sermon.description || "Notes for this message are on the way."}
            </p>
            {sermon.scripture ? (
              <div className="mt-7 border-t border-border pt-5">
                <p className="text-[17px] font-medium leading-relaxed text-foreground">
                  {sermon.scripture}
                </p>
                <p className="mt-1 text-[13px] text-muted">
                  Preached by {sermon.speaker.name}
                  {sermon.speaker.role ? `, ${sermon.speaker.role}` : ""}
                </p>
              </div>
            ) : null}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
            <Button href="/sermons" variant="secondary" size="md">
              <ArrowLeft aria-hidden="true" className="size-4" />
              All sermons
            </Button>
            <ShareButton
              title={sermon.title}
              text={`${sermon.title} — ${sermon.speaker.name} (Mount Zion Assembly)`}
              path={sharePath}
            />
          </div>
        </div>

        <aside
          aria-labelledby="related-heading"
          className="md:col-span-5 lg:col-span-4"
        >
          <h2
            id="related-heading"
            className="text-xl font-semibold tracking-[-0.025em] text-foreground"
          >
            Related messages
          </h2>
          <div className="mt-4">
            {related.length > 0 ? (
              <RelatedSermons sermons={related} />
            ) : (
              <p className="text-sm leading-relaxed text-muted">
                More messages are on the way —{" "}
                <Link
                  href="/sermons"
                  className="font-medium text-brand underline decoration-brand/30 underline-offset-4"
                >
                  browse the archive
                </Link>
                .
              </p>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
