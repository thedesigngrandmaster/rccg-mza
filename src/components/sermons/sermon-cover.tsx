import type { Sermon } from "@/types";
import Image from "next/image";
import logo from "../../../public/rccg-mza-logo.png";
import { initialsOf, sermonReadingLabel } from "@/lib/content-utils";
import { FacebookIcon, YouTubeIcon } from "@/components/ui/social-icons";
import { cn } from "@/lib/utils";

/**
 * Default sermon cover — the "Medium-article" format from the design brief:
 * reading-time row over a rule, bold serif-free headline, short excerpt, a
 * vertical rail (where "medium.com/@…" sat) carrying the YouTube Live and
 * Facebook Live icons, and a footer with the preacher's monogram, name, role
 * and the parish crest. Pure HTML/CSS in container-query units — crisp at any
 * card size and zero network cost. Replaced automatically when an admin
 * uploads a cover image (`sermon.coverImage`).
 */
export function SermonCover({
  sermon,
  className,
}: {
  sermon: Sermon;
  className?: string;
}) {
  const name = sermon.speaker.name?.trim() || "Mount Zion Assembly";
  const role = sermon.speaker.role?.trim() || "Preacher";
  return (
    <div className={cn("sermon-cover", className)} aria-hidden="true">
      <div className="sc-top">
        <span className="sc-read">{sermonReadingLabel(sermon.durationMinutes)}</span>
        {sermon.series ? <span className="sc-series">{sermon.series}</span> : null}
      </div>

      <div className="sc-body">
        <div className="sc-main">
          <p className="sc-title">{sermon.title}</p>
          {sermon.description ? (
            <p className="sc-excerpt">{sermon.description}</p>
          ) : null}
        </div>

        {/* Where "medium.com/@handle" ran vertically — now the live icons */}
        <div className="sc-rail">
          <YouTubeIcon className="sc-yt" />
          <FacebookIcon className="sc-fb" />
        </div>
      </div>

      <div className="sc-foot">
        <div className="sc-author">
          <span className="sc-avatar">{initialsOf(name) || "MZ"}</span>
          <span className="sc-who">
            <span className="sc-name">{name}</span>
            <span className="sc-role">{role}</span>
          </span>
        </div>
        <Image
          src={logo}
          alt=""
          width={64}
          height={64}
          sizes="48px"
          className="sc-crest"
        />
      </div>
    </div>
  );
}
