import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent, CardFooter } from "../ui/card";
import { Eye, ThumbsUp, MessageSquare } from "lucide-react";

interface VideoCardProps {
  video: any;
}

export function VideoCard({ video }: VideoCardProps) {
  const thumbnailUrl =
    video.snippet?.thumbnails?.medium?.url ||
    video.snippet?.thumbnails?.default?.url;

  const title = video.snippet?.title || "Untitled Video";
  const viewCount = Number(video.statistics?.viewCount || 0).toLocaleString();
  const likeCount = Number(video.statistics?.likeCount || 0).toLocaleString();
  const commentCount = Number(
    video.statistics?.commentCount || 0
  ).toLocaleString();

  const publishedAt = video.snippet?.publishedAt
    ? formatDistanceToNow(new Date(video.snippet.publishedAt), {
        addSuffix: true,
      })
    : "Unknown date";

  return (
    <Link to={`/videos/${video.id}`}>
      <Card className="overflow-hidden h-full transition-all hover:shadow-md">
        <div className="aspect-video relative">
          <img
            src={thumbnailUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold line-clamp-2 mb-2">{title}</h3>
          <p className="text-xs text-muted-foreground">{publishedAt}</p>
        </CardContent>
        <CardFooter className="p-4 pt-0 flex justify-between text-xs text-muted-foreground">
          <div className="flex items-center">
            <Eye className="h-3 w-3 mr-1" />
            {viewCount}
          </div>
          <div className="flex items-center">
            <ThumbsUp className="h-3 w-3 mr-1" />
            {likeCount}
          </div>
          <div className="flex items-center">
            <MessageSquare className="h-3 w-3 mr-1" />
            {commentCount}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
