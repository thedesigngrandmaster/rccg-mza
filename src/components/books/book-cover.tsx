import Image from "next/image";
import type { Book } from "@/lib/content-types";
import { bookCoverTone } from "@/lib/books";
import { cn } from "@/lib/utils";

/**
 * Book cover: the uploaded cover image when present, otherwise a flat typographic
 * cover (solid colour, title and author) that scales with the card width.
 */
export function BookCover({
  book,
  className,
}: {
  book: Pick<Book, "id" | "title" | "author" | "coverImage">;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[2/3] overflow-hidden rounded-lg bg-[#1a1468] text-white shadow-soft ring-1 ring-black/10 [container-type:inline-size]",
        !book.coverImage && bookCoverTone(book.id),
        className,
      )}
    >
      {book.coverImage ? (
        <Image
          src={book.coverImage}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 640px) 150px, 220px"
          className="object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col justify-between p-[9cqw]"
        >
          <span className="text-[7cqw] font-medium leading-none text-white/70">
            Youth Reads
          </span>
          <span className="line-clamp-4 text-balance text-[13cqw] font-semibold leading-[1.14] tracking-[-0.02em]">
            {book.title}
          </span>
          <span className="truncate text-[7cqw] font-medium leading-none text-white/70">
            {book.author}
          </span>
        </div>
      )}
    </div>
  );
}
