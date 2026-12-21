import { Download } from "lucide-react";
import type { Book } from "@/lib/content-types";
import {
  bookDownloadHref,
  bookFileLabel,
  isExternalBookDownload,
} from "@/lib/books";
import { cn } from "@/lib/utils";
import { BookCover } from "./book-cover";

/**
 * One entry on the public reading list (Community → Books): cover, month,
 * title, author, description and a download link when a file is available.
 */
export function BookCard({
  book,
  className,
}: {
  book: Book;
  className?: string;
}) {
  const href = bookDownloadHref(book);
  const fileLabel = bookFileLabel(book);
  const external = isExternalBookDownload(book);

  return (
    <article
      className={cn(
        "flex gap-4 border-t border-border pt-5 sm:gap-5",
        className,
      )}
    >
      <BookCover book={book} className="w-[84px] shrink-0 sm:w-[104px]" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h4 className="text-balance text-[1.0625rem] font-semibold leading-snug tracking-[-0.015em] text-foreground">
          {book.title}
        </h4>
        <p className="mt-1 text-[13.5px] text-muted">{book.author}</p>
        {book.description ? (
          <p className="mt-2 line-clamp-4 text-pretty text-[13.5px] leading-relaxed text-muted">
            {book.description}
          </p>
        ) : null}
        <div className="mt-auto pt-3">
          {href ? (
            <a
              href={href}
              {...(external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : { download: true })}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-cta px-3.5 text-[13px] font-medium text-cta-foreground shadow-soft transition-[background-color,transform] duration-200 hover:bg-cta-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Download aria-hidden="true" className="size-3.5" />
              Download
              {fileLabel ? (
                <span className="text-cta-foreground/70">{fileLabel}</span>
              ) : null}
            </a>
          ) : (
            <span className="inline-flex rounded-md bg-surface-muted px-2 py-1 text-[12px] font-medium text-muted">
              File coming soon
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
