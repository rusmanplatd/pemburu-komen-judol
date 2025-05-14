import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { videosAPI, commentsAPI } from "../lib/api";
import { formatDistanceToNow, format } from "date-fns";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "../components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { CommentItem } from "@/components/video/CommentItem";
import {
  Loader2,
  Calendar,
  ThumbsUp,
  ThumbsDown,
  Eye,
  MessageSquare,
  Clock,
  Tag,
  Globe,
  User,
  Share2,
  Bookmark,
  Info,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../components/ui/tooltip";
import { PageTitle } from '@/components/ui/PageTitle';
import { useLanguageStore } from "../store/languageStore";
import { useTranslation } from "../lib/translations";

export function VideoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [video, setVideo] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingComments, setIsLoadingComments] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [nextPageToken, setNextPageToken] = useState<string>("");

  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  const fetchVideoDetails = async () => {
    if (!id) return;

    try {
      setIsLoading(true);
      const response = await videosAPI.getVideoDetails(id);
      setVideo(response.data);
      setError(null);
    } catch (error) {
      console.error("Error fetching video details:", error);
      setError(
        error instanceof Error ? error.message : "Failed to load video details"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const fetchComments = async (pageToken = "") => {
    if (!id) return;

    try {
      setIsLoadingComments(pageToken === "");
      const response = await commentsAPI.getComments(id, pageToken);

      if (pageToken === "") {
        setComments(response.data);
      } else {
        setComments((prevComments) => [...prevComments, ...response.data]);
      }

      setNextPageToken(response.meta.nextPageToken);
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setIsLoadingComments(false);
    }
  };

  useEffect(() => {
    fetchVideoDetails();

    // Add timeout before fetching comments to prioritize video loading
    const timer = setTimeout(() => {
      fetchComments();
    }, 666); // 666 millisecond delay

    // Cleanup function to clear the timeout if component unmounts
    return () => clearTimeout(timer);
  }, [id]);

  const handleSubmitComment = async () => {
    if (!id || !commentText.trim()) return;

    try {
      setSubmittingComment(true);
      await commentsAPI.addComment(id, commentText);
      setCommentText("");
      // Refresh comments
      fetchComments();
    } catch (error) {
      console.error("Error submitting comment:", error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleLoadMoreComments = () => {
    if (nextPageToken) {
      fetchComments(nextPageToken);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading video...</span>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="text-center py-10">
        <p className="text-red-500 mb-4">{error || "Video not found"}</p>
        <Button onClick={fetchVideoDetails}>Try Again</Button>
      </div>
    );
  }

  const isShort =
    video.contentDetails?.duration &&
    parseInt(video.contentDetails.duration.replace(/PT(\d+)S/, "$1")) < 60;

  const title = video.snippet?.title || "Untitled Video";
  const description = video.snippet?.description || "No description";
  const channelTitle = video.snippet?.channelTitle || "Unknown Channel";
  const publishedAt = video.snippet?.publishedAt
    ? formatDistanceToNow(new Date(video.snippet.publishedAt), {
      addSuffix: true,
    })
    : "Unknown date";
  const exactDate = video.snippet?.publishedAt
    ? format(new Date(video.snippet.publishedAt), "MMMM d, yyyy")
    : "Unknown date";

  // Format duration from ISO 8601 format (PT#M#S)
  const formatDuration = (duration: string) => {
    if (!duration) return "Unknown";

    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return duration;

    const hours = match[1] ? parseInt(match[1]) : 0;
    const minutes = match[2] ? parseInt(match[2]) : 0;
    const seconds = match[3] ? parseInt(match[3]) : 0;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
  };

  const viewCount = Number(video.statistics?.viewCount || 0).toLocaleString();
  const likeCount = Number(video.statistics?.likeCount || 0).toLocaleString();
  const dislikeCount = Number(
    video.statistics?.dislikeCount || 0
  ).toLocaleString();
  const commentCount = Number(
    video.statistics?.commentCount || 0
  ).toLocaleString();
  const duration = formatDuration(video.contentDetails?.duration || "");
  const definition = video.contentDetails?.definition?.toUpperCase() || "SD";
  const dimension = video.contentDetails?.dimension || "2d";
  const licensedContent = video.contentDetails?.licensedContent ? "Licensed" : "Not Licensed";
  const uploadStatus = video.status?.uploadStatus || "Unknown";
  const embeddable = video.status?.embeddable ? "Allowed" : "Not Allowed";

  return (
    <>
      <PageTitle title={`${video?.snippet?.title || t("untitledVideo")} | ${t("appName")}`} />
      <div className="flex flex-col gap-6">
        {/* Video and Details */}
        <Card className="overflow-hidden border-none shadow-md">
          <div
            className={`aspect-video ${isShort ? "max-w-[400px] mx-auto" : "w-full"
              }`}
          >
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${id}`}
              title={title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="rounded-t-xl"
            ></iframe>
          </div>

          <CardContent className="pt-4">
            <div className="space-y-2">
              <div className="flex justify-between items-start gap-4">
                <h1 className="text-2xl font-bold">{title}</h1>
                <div className="flex gap-2">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <Share2 className="h-5 w-5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Share</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <Bookmark className="h-5 w-5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Save</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-primary/10 text-primary">
                  {definition}
                </Badge>
                {dimension === "3d" && (
                  <Badge variant="outline" className="bg-primary/10 text-primary">
                    3D
                  </Badge>
                )}
                <Badge variant="outline" className="bg-primary/10 text-primary">
                  {duration}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground mt-2">
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-1" />
                  {channelTitle}
                </div>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {publishedAt}
                </div>
                <div className="flex items-center">
                  <Eye className="h-4 w-4 mr-1" />
                  {viewCount} views
                </div>
                <div className="flex items-center">
                  <ThumbsUp className="h-4 w-4 mr-1" />
                  {likeCount}
                </div>
                {dislikeCount !== "0" && (
                  <div className="flex items-center">
                    <ThumbsDown className="h-4 w-4 mr-1" />
                    {dislikeCount}
                  </div>
                )}
                <div className="flex items-center">
                  <MessageSquare className="h-4 w-4 mr-1" />
                  {commentCount} comments
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="description" className="w-full">
          <TabsList className="grid grid-cols-3 mb-4">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="technical">Technical Info</TabsTrigger>
          </TabsList>

          <TabsContent value="description">
            <Card>
              <CardContent className="pt-6">
                <pre className="whitespace-pre-wrap font-sans">{description}</pre>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="details">
            <Card>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-1 flex items-center">
                        <Calendar className="h-4 w-4 mr-2" /> Published on
                      </h4>
                      <p className="text-sm text-muted-foreground">{exactDate}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1 flex items-center">
                        <Tag className="h-4 w-4 mr-2" /> Category
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {video.snippet?.categoryId
                          ? `Category ${video.snippet.categoryId}`
                          : "Uncategorized"}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1 flex items-center">
                        <Globe className="h-4 w-4 mr-2" /> Privacy Status
                      </h4>
                      <p className="text-sm text-muted-foreground capitalize">
                        {video.status?.privacyStatus || "Unknown"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-1 flex items-center">
                        <Info className="h-4 w-4 mr-2" /> License
                      </h4>
                      <p className="text-sm text-muted-foreground">{licensedContent}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1 flex items-center">
                        <Clock className="h-4 w-4 mr-2" /> Duration
                      </h4>
                      <p className="text-sm text-muted-foreground">{duration}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Tags</h4>
                      <div className="flex flex-wrap gap-1">
                        {video.snippet?.tags?.map(
                          (tag: string, index: number) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          )
                        ) || (
                            <p className="text-sm text-muted-foreground">No tags</p>
                          )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="technical">
            <Card>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-1">Definition</h4>
                      <p className="text-sm text-muted-foreground">{definition}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Dimension</h4>
                      <p className="text-sm text-muted-foreground">{dimension}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Upload Status</h4>
                      <p className="text-sm text-muted-foreground">{uploadStatus}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-1">Embeddable</h4>
                      <p className="text-sm text-muted-foreground">{embeddable}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Video ID</h4>
                      <p className="text-sm text-muted-foreground font-mono">{id}</p>
                    </div>
                    {video.contentDetails?.projection && (
                      <div>
                        <h4 className="font-semibold mb-1">Projection</h4>
                        <p className="text-sm text-muted-foreground">
                          {video.contentDetails.projection}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Comments Section */}
        <div className="w-full mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MessageSquare className="h-5 w-5 mr-2" />
                Comments ({commentCount})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-w-2xl">
                <Textarea
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="resize-none"
                  rows={3}
                />
                <div className="flex justify-end mt-2">
                  <Button
                    onClick={handleSubmitComment}
                    disabled={!commentText.trim() || submittingComment}
                  >
                    {submittingComment ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Posting...
                      </>
                    ) : (
                      "Comment"
                    )}
                  </Button>
                </div>
              </div>

              <Separator className="my-6" />

              {isLoadingComments ? (
                <div className="flex justify-center items-center h-32">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <span className="ml-2">Loading comments...</span>
                </div>
              ) : comments.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">
                  No comments yet
                </p>
              ) : (
                <div className="space-y-4 max-w-3xl">
                  {comments.map((comment) => (
                    <CommentItem
                      key={comment.id}
                      comment={comment}
                      onRefresh={fetchComments}
                    />
                  ))}

                  {nextPageToken && (
                    <div className="flex justify-center mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleLoadMoreComments}
                      >
                        Load More Comments
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
