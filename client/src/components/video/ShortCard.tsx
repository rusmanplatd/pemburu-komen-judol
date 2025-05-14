import { Link } from "react-router-dom";
import { Card } from "../ui/card";
import { formatDistanceToNow } from "date-fns";

interface ShortCardProps {
  short: any;
}

export function ShortCard({ short }: ShortCardProps) {
  const thumbnailUrl =
    short.snippet?.thumbnails?.medium?.url ||
    short.snippet?.thumbnails?.default?.url;

  const title = short.snippet?.title || "Untitled Short";

  const publishedAt = short.snippet?.publishedAt
    ? formatDistanceToNow(new Date(short.snippet.publishedAt), {
        addSuffix: true,
      })
    : "Unknown date";

  return (
    <Link to={`/videos/${short.id}`}>
      <Card className="overflow-hidden h-full transition-all hover:shadow-md">
        <div className="aspect-[9/16] relative">
          <img
            src={thumbnailUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
            <p className="text-white text-xs font-medium line-clamp-1">
              {title}
            </p>
            <p className="text-white/70 text-xs">{publishedAt}</p>
          </div>
        </div>
      </Card>
    </Link>
  );
}
