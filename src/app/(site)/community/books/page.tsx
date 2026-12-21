import type { Metadata } from "next";
import { Download } from "lucide-react";
import { BookCard } from "@/components/books/book-card";
import { BookCover } from "@/components/books/book-cover";
import { CommunityTabs } from "@/components/community/community-tabs";
import {
  bookDownloadHref,
  bookFileLabel,
  featuredBook,
  groupBooksByYear,
  isCurrentMonth,
  isExternalBookDownload,
  monthLabel,
} from "@/lib/books";
import { getContent } from "@/lib/content";
import type { Book } from "@/lib/content-types";

// Always render from the live content store so edits in /adb show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Books",
  description:
    "The Mount Zion Assembly youth reading list: one book each month, grouped by year and month, with copies to download.",
  alternates: { canonical: "/community/books" },
};

/** Groups a year's books (already newest-first) by calendar month. */
function byMonth(books: Book[]) {
  const groups: { month: number; books: Book[] }[] = [];
  for (const book of books) {
    const last = groups[groups.length - 1];
    if (last && last.month === book.month) last.books.push(book);
    else groups.push({ month: book.month, books: [book] });
  }
  return groups;
}

export default async function CommunityBooksPage() {
  const { books } = await getContent();
  const featured = featuredBook(books);
  const years = groupBooksByYear(books)
    .map((group) => ({
      year: group.year,
      books: group.books.filter((book) => book.id !== featured?.id),
    }))
    .filter((group) => group.books.length > 0);

  const featuredHref = featured ? bookDownloadHref(featured) : null;
  const featuredFile = featured ? bookFileLabel(featured) : "";
  const featuredExternal = featured ? isExternalBookDownload(featured) : false;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-12">
      <header className="max-w-2xl">
        <h1 className="text-balance text-[2.125rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground md:text-[2.75rem]">
          Books
        </h1>
        <p className="mt-3.5 text-pretty text-[15px] leading-relaxed text-muted md:text-base">
          The youth community reads one book each month. Browse the picks by
          year and month, and download a copy to read along with us.
        </p>
        <div className="mt-6">
          <CommunityTabs />
        </div>
      </header>

      {featured ? (
        <section
          aria-labelledby="featured-book-title"
          className="mt-10 md:mt-12"
        >
          <div className="flex flex-col gap-7 sm:flex-row sm:gap-9 md:gap-11">
            <BookCover
              book={featured}
              className="w-[148px] shrink-0 sm:w-[190px] md:w-[220px]"
            />
            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <p className="text-[13px] font-medium text-accent">
                {isCurrentMonth(featured)
                  ? "This month's book"
                  : "Latest pick"}
                , {monthLabel(featured.month)} {featured.year}
              </p>
              <h2
                id="featured-book-title"
                className="mt-2 text-balance text-[1.875rem] font-semibold leading-[1.08] tracking-[-0.03em] text-foreground md:text-[2.4rem]"
              >
                {featured.title}
              </h2>
              <p className="mt-2 text-[15px] font-medium text-muted">
                {featured.author}
              </p>
              {featured.description ? (
                <p className="mt-3 max-w-xl text-pretty text-[15px] leading-relaxed text-muted">
                  {featured.description}
                </p>
              ) : null}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {featuredHref ? (
                  <a
                    href={featuredHref}
                    {...(featuredExternal
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : { download: true })}
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-cta px-5 text-[15px] font-medium text-cta-foreground shadow-soft transition-[background-color,transform] duration-200 hover:bg-cta-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Download aria-hidden="true" className="size-[18px]" />
                    Download the book
                  </a>
                ) : (
                  <span className="inline-flex h-10 items-center rounded-lg bg-surface-muted px-3 text-[13px] font-medium text-muted">
                    File coming soon
                  </span>
                )}
                {featuredFile ? (
                  <span className="text-[13px] text-subtle">{featuredFile}</span>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {books.length === 0 ? (
        <div className="mt-12 border-t border-border pt-8">
          <p className="text-[15px] font-medium text-foreground">
            The reading list is being prepared
          </p>
          <p className="mt-1 max-w-md text-[14px] leading-relaxed text-muted">
            The next book of the month will be posted here soon. Check back
            again, or join our WhatsApp community for updates.
          </p>
        </div>
      ) : null}

      {years.length > 0 ? (
        <div className="mt-14 space-y-14 md:mt-20 md:space-y-16">
          {years.map((group) => (
            <section
              key={group.year}
              aria-labelledby={`books-year-${group.year}`}
            >
              <h2
                id={`books-year-${group.year}`}
                className="flex items-baseline gap-3 text-[1.625rem] font-semibold tracking-[-0.03em] text-foreground md:text-[1.875rem]"
              >
                {group.year}
                <span className="text-[13px] font-medium tracking-normal text-subtle">
                  {group.books.length}{" "}
                  {group.books.length === 1 ? "book" : "books"}
                </span>
              </h2>

              <div className="mt-6 space-y-9">
                {byMonth(group.books).map((monthGroup) => (
                  <div key={monthGroup.month}>
                    <h3 className="text-[13px] font-semibold text-foreground">
                      {monthLabel(monthGroup.month)}
                    </h3>
                    <div className="mt-3 grid gap-x-10 gap-y-7 md:grid-cols-2">
                      {monthGroup.books.map((book) => (
                        <BookCard key={book.id} book={book} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : null}
    </div>
  );
}
