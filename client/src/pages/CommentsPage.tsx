import { useState, useEffect, KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import {
  CalendarIcon,
  MessageSquareX,
  Loader2,
  Flag,
  MoreVertical,
  Check,
  X,
  Search,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { commentsAPI } from "../lib/api";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useLanguageStore } from "@/store/languageStore";
import { useTranslation } from "@/lib/translations";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAuthStore } from "@/store/authStore";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { PageTitle } from "@/components/ui/PageTitle";

interface Comment {
  id: number;
  video_channel_id?: string;
  video_id: string;
  author_channel_id?: string;
  author_name?: string;
  author_profile_image?: string;
  comment_id: string;
  comment_text: string;
  comment_display: string;
  moderation_status: string;
  is_spam: boolean;
  is_stylized_text: boolean;
  is_obfuscated_text: boolean;
  is_blacklisted_words: boolean;
  is_similar: boolean;
  moderated_at: string;
  published_at: string;
  replies?: CommentReply[];
  hasReplies?: boolean;
  reply_count?: number;
  totalReplyCount?: number;
}

interface CommentReply {
  id: string;
  author_name: string;
  author_profile_image?: string;
  text_display: string;
  published_at: string;
}

interface PaginationMeta {
  total: number;
  page: number;
  page_size: number;
  pages: number;
}
interface CommentActionState {
  id: number | null;
  submitting: boolean;
  editing: boolean;
  editText: string;
}

// Augment the commentsAPI type to include getCommentReplies
declare module "../lib/api" {
  interface CommentsAPI {
    getCommentReplies: (
      commentId: string,
      pageToken?: string,
      maxResults?: number
    ) => Promise<any>;
  }
}

const CommentsPage = () => {
  const { user } = useAuthStore();
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedComments, setSelectedComments] = useState<number[]>([]);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    page_size: 20,
    pages: 0,
  });
  const [filter, setFilter] = useState({
    moderation_status: "all",
    video_id: "",
    channel_id: user?.youtube_channel_id || "all",
    page_size: 20,
    is_spam: false,
    keyword: "",
    is_stylized_text: false,
    is_obfuscated_text: false,
    is_blacklisted_words: false,
    is_similar: false,
    start_date: "",
    end_date: "",
  });
  const [actionState, setActionState] = useState<CommentActionState>({
    id: null,
    submitting: false,
    editing: false,
    editText: "",
  });
  const [channels, setChannels] = useState<
    { id: string; title: string; picture?: string }[]
  >([]);
  const [channelSearch, setChannelSearch] = useState("");
  const [filteredChannels, setFilteredChannels] = useState<
    { id: string; title: string; picture?: string }[]
  >([]);
  const [isChannelPopoverOpen, setIsChannelPopoverOpen] = useState(false);
  const [highlightedChannelIndex, setHighlightedChannelIndex] =
    useState<number>(-1);
  const [videos, setVideos] = useState<
    { id: string; title: string; thumbnail?: string }[]
  >([]);
  const [videoSearch, setVideoSearch] = useState("");
  const [filteredVideos, setFilteredVideos] = useState<
    { id: string; title: string; thumbnail?: string }[]
  >([]);
  const [isVideoPopoverOpen, setIsVideoPopoverOpen] = useState(false);
  const [highlightedVideoIndex, setHighlightedVideoIndex] =
    useState<number>(-1);
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);

  const { toast } = useToast();
  const navigate = useNavigate();

  const fetchComments = async (page = 1) => {
    setLoading(true);
    try {
      let response;

      if (filter.moderation_status === "all") {
        const channelId = filter.channel_id === "all" ? "" : filter.channel_id;
        response = await commentsAPI.getAllComments(
          page,
          filter.video_id,
          filter.page_size,
          channelId,
          filter.is_spam,
          filter.keyword,
          filter.is_stylized_text,
          filter.is_obfuscated_text,
          filter.is_blacklisted_words,
          filter.is_similar,
          filter.start_date,
          filter.end_date
        );
      } else {
        response = await commentsAPI.getModeratedComments(
          page,
          filter.moderation_status,
          filter.video_id,
          filter.page_size,
          filter.keyword,
          filter.is_stylized_text,
          filter.is_obfuscated_text,
          filter.is_blacklisted_words,
          filter.is_similar,
          filter.start_date,
          filter.end_date
        );
      }

      // Process comments to check for replies
      const processedComments = response.data.map((comment: Comment) => {
        // In the YouTube API, comments with replies have a 'totalReplyCount' property > 0
        // Add debugging to see what's in the comment object
        // console.log("Comment data:", comment);

        // Check if the comment has replies based on various indicators
        const hasReplies =
          comment.hasReplies ||
          // If the comment already has loaded replies
          (comment.replies && comment.replies.length > 0) ||
          // If the comment has a reply_count property
          (comment.reply_count && comment.reply_count > 0) ||
          // If the comment has totalReplyCount from YouTube API
          (comment.totalReplyCount && comment.totalReplyCount > 0);

        return {
          ...comment,
          hasReplies,
        };
      });

      setComments(processedComments);
      setMeta(response.meta);
    } catch (error) {
      console.error("Error fetching moderated comments:", error);
      toast({
        title: "Error",
        description: "Failed to load moderated comments. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchChannels = async () => {
    try {
      // This is a placeholder - you'll need to create an actual API endpoint for this
      // Example implementation could be to fetch your subscribed channels
      const response = await commentsAPI.getChannels();
      setChannels(response.data || []);
    } catch (error) {
      console.error("Error fetching channels:", error);
      toast({
        title: "Error",
        description: "Failed to load channels. Please try again.",
        variant: "destructive",
      });
    } finally {
    }
  };

  const fetchVideos = async () => {
    try {
      // Only fetch videos for the selected channel
      const channelId = filter.channel_id === "all" ? "" : filter.channel_id;
      const response = await commentsAPI.getVideos(channelId);
      setVideos(response.data || []);
    } catch (error) {
      console.error("Error fetching videos:", error);
      toast({
        title: "Error",
        description: "Failed to load videos. Please try again.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchComments(1);
  }, [filter]);

  useEffect(() => {
    if (
      filter.moderation_status === "all" ||
      filter.moderation_status === "spam"
    ) {
      fetchChannels();
    }
  }, [filter.moderation_status]);

  useEffect(() => {
    if (
      filter.moderation_status !== "all" &&
      filter.moderation_status !== "spam" &&
      filter.channel_id !== user?.youtube_channel_id
    ) {
      setFilter((prev) => ({
        ...prev,
        channel_id: user?.youtube_channel_id || "all",
      }));
    }
  }, [filter.moderation_status, user?.youtube_channel_id]);

  // Fetch videos when channel changes
  useEffect(() => {
    if (filter.channel_id) {
      fetchVideos();
      // Reset video selection when channel changes
      setFilter((prev) => ({ ...prev, video_id: "" }));
    }
  }, [filter.channel_id]);

  useEffect(() => {
    if (channels.length > 0) {
      setFilteredChannels(
        channels.filter((channel) =>
          channel.title.toLowerCase().includes(channelSearch.toLowerCase())
        )
      );
      setHighlightedChannelIndex(-1);
    }
  }, [channelSearch, channels]);

  useEffect(() => {
    if (videos.length > 0) {
      setFilteredVideos(
        videos.filter((video) =>
          video.title.toLowerCase().includes(videoSearch.toLowerCase())
        )
      );
      setHighlightedVideoIndex(-1);
    }
  }, [videoSearch, videos]);

  const handlePageChange = (page: number) => {
    fetchComments(page);
  };

  const handleStatusChange = (value: string) => {
    setFilter((prev: any) => ({ ...prev, moderation_status: value }));
  };

  const handleChannelChange = (value: string) => {
    setFilter((prev: any) => ({ ...prev, channel_id: value }));
  };

  const handleSpamFilterChange = (checked: boolean) => {
    setFilter((prev: any) => ({ ...prev, is_spam: checked }));
  };

  const handlePageSizeChange = (value: string) => {
    const pageSize = parseInt(value, 10);
    setFilter((prev: any) => ({ ...prev, page_size: pageSize }));
  };

  const handleChannelKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isChannelPopoverOpen) return;

    // Add all channels plus the "All Channels" option
    const options = [{ id: "all", title: "All Channels" }, ...filteredChannels];

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedChannelIndex((prev) =>
          prev < options.length - 1 ? prev + 1 : 0
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedChannelIndex((prev) =>
          prev > 0 ? prev - 1 : options.length - 1
        );
        break;
      case "Enter":
        e.preventDefault();
        if (
          highlightedChannelIndex >= 0 &&
          highlightedChannelIndex < options.length
        ) {
          handleChannelChange(options[highlightedChannelIndex].id);
          setIsChannelPopoverOpen(false);
        }
        break;
      case "Escape":
        e.preventDefault();
        setIsChannelPopoverOpen(false);
        break;
    }
  };

  const handleVideoChange = (value: string) => {
    setFilter((prev: any) => ({ ...prev, video_id: value }));
  };

  const handleVideoKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isVideoPopoverOpen) return;

    // Add all videos plus the "All Videos" option
    const options = [{ id: "", title: "All Videos" }, ...filteredVideos];

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedVideoIndex((prev) =>
          prev < options.length - 1 ? prev + 1 : 0
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedVideoIndex((prev) =>
          prev > 0 ? prev - 1 : options.length - 1
        );
        break;
      case "Enter":
        e.preventDefault();
        if (
          highlightedVideoIndex >= 0 &&
          highlightedVideoIndex < options.length
        ) {
          handleVideoChange(options[highlightedVideoIndex].id);
          setIsVideoPopoverOpen(false);
        }
        break;
      case "Escape":
        e.preventDefault();
        setIsVideoPopoverOpen(false);
        break;
    }
  };

  const navigateToVideo = (videoId: string) => {
    navigate(`/videos/${videoId}`);
  };

  const handleReport = async (commentId: string) => {
    try {
      await commentsAPI.reportComment(commentId);
      toast({
        title: "Success",
        description: "Comment reported successfully",
      });
    } catch (error) {
      console.error("Error reporting comment:", error);
      toast({
        title: "Error",
        description: "Failed to report comment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleToggleSelectAll = () => {
    const commentsFiltered = comments.filter(
      (comment) => comment.author_channel_id != user?.youtube_channel_id
    );
    if (selectedComments.length === commentsFiltered.length) {
      // If all commentsFiltered are selected, deselect all
      setSelectedComments([]);
    } else {
      // Otherwise, select all commentsFiltered
      setSelectedComments(commentsFiltered.map((comment) => comment.id));
    }
  };

  const handleToggleComment = (id: number) => {
    if (selectedComments.includes(id)) {
      setSelectedComments(
        selectedComments.filter((commentId) => commentId !== id)
      );
    } else {
      setSelectedComments([...selectedComments, id]);
    }
  };

  const bulkModerateComments = async (reject: boolean) => {
    if (selectedComments.length === 0) {
      toast({
        title: "No comments selected",
        description: "Please select at least one comment to moderate.",
        variant: "destructive",
      });
      return;
    }

    try {
      setBulkActionLoading(true);

      // Filter selected comments to only include those the user can moderate
      const moderatableComments = comments.filter(
        (comment) =>
          selectedComments.includes(comment.id) && canModerate(comment)
      );

      if (moderatableComments.length === 0) {
        toast({
          title: "No moderatable comments",
          description:
            "You don't have permission to moderate any of the selected comments.",
          variant: "destructive",
        });
        setBulkActionLoading(false);
        return;
      }

      // Create array of selected comment details
      const selectedCommentDetails = moderatableComments.map((comment) => ({
        commentId: comment.comment_id,
      }));

      // Get the comment IDs
      const commentIds = selectedCommentDetails.map(
        (detail) => detail.commentId
      );

      // Use the first comment's video ID for all (since they're typically from the same video in bulk operations)
      const videoId = moderatableComments[0]?.video_id || "";

      console.log("Bulk moderating comments:", {
        commentIds,
        reject,
        videoId,
        selectedCommentDetails,
      });

      await commentsAPI.bulkModerateComments(
        commentIds,
        reject,
        videoId,
        selectedCommentDetails
      );

      toast({
        title: "Success",
        description: `${moderatableComments.length} comments ${
          reject ? "rejected" : "approved"
        } successfully`,
      });

      // Refresh the comments list
      setSelectedComments([]);
      fetchComments(meta.page);
    } catch (error) {
      console.error("Error in bulk moderation:", error);
      toast({
        title: "Error",
        description: "Failed to moderate comments. Please try again.",
        variant: "destructive",
      });
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleEditCancel = () => {
    setActionState((prev) => ({
      ...prev,
      editing: false,
      editText: "",
    }));
  };

  const handleEditSubmit = async (commentId: string) => {
    if (!actionState.editText.trim()) return;

    try {
      setActionState((prev: any) => ({ ...prev, submitting: true }));
      await commentsAPI.updateComment(commentId, actionState.editText);

      toast({
        title: "Success",
        description: "Comment updated successfully",
      });

      setActionState((prev) => ({
        ...prev,
        editing: false,
        editText: "",
        submitting: false,
      }));

      // Refresh the comments
      fetchComments(meta.page);
    } catch (error) {
      console.error("Error updating comment:", error);
      toast({
        title: "Error",
        description: "Failed to update comment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setActionState((prev: any) => ({ ...prev, submitting: false }));
    }
  };

  const handleModerate = async (comment: Comment, reject: boolean) => {
    try {
      await commentsAPI.moderateComment(comment.comment_id, reject);

      toast({
        title: "Success",
        description: `Comment ${reject ? "rejected" : "approved"} successfully`,
      });

      // Refresh comments
      fetchComments(meta.page);
    } catch (error) {
      console.error("Error moderating comment:", error);
      toast({
        title: "Error",
        description: `Failed to ${
          reject ? "reject" : "approve"
        } comment. Please try again.`,
        variant: "destructive",
      });
    }
  };

  // Function to check if the user can moderate the comment
  const canModerate = (comment: Comment) => {
    // If comment doesn't have video_channel_id, we can't determine ownership
    if (!comment.video_channel_id) {
      return false;
    }
    if (user?.youtube_channel_id === comment.author_channel_id) {
      return false;
    }
    return user?.youtube_channel_id === comment.video_channel_id;
  };

  const handleKeywordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter((prev: any) => ({ ...prev, keyword: e.target.value }));
  };

  const handleKeywordSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchComments(1);
  };

  const handleCheckboxChange = (field: string, checked: boolean) => {
    setFilter((prev: any) => ({ ...prev, [field]: checked }));
  };

  // if (loading) {
  //   return (
  //     <div className="flex items-center justify-center h-[calc(100vh-200px)]">
  //       <Loader2 className="h-8 w-8 animate-spin text-primary" />
  //       <span className="ml-2">{t("loadingComments")}</span>
  //     </div>
  //   );
  // }

  return (
    <>
      <PageTitle title="comments" />
      <div className="flex flex-col space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">{t("comments")}</h1>
          <div className="flex items-center space-x-2"></div>
        </div>

        <div className="flex flex-wrap gap-4">
          <Select
            value={filter.moderation_status}
            onValueChange={handleStatusChange}
          >
            <SelectTrigger className="w-[110px]">
              <SelectValue placeholder={t("filterByStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("all")}</SelectItem>
              <SelectItem value="pending">{t("pending")}</SelectItem>
              <SelectItem value="spam">{t("spam")}</SelectItem>
              <SelectItem value="rejected">{t("rejected")}</SelectItem>
              <SelectItem value="approved">{t("approved")}</SelectItem>
            </SelectContent>
          </Select>

          <Popover
            open={isChannelPopoverOpen && filter.moderation_status === "all"}
            onOpenChange={(open) => {
              if (filter.moderation_status === "all") {
                setIsChannelPopoverOpen(open);
              }
            }}
          >
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-[200px] justify-between"
                role="combobox"
                disabled={filter.moderation_status !== "all"}
              >
                {filter.channel_id === "all" ? (
                  "All Channels"
                ) : (
                  <div className="flex items-center">
                    {channels.find(
                      (channel) => channel.id === filter.channel_id
                    )?.picture && (
                      <Avatar className="h-5 w-5 mr-2">
                        <AvatarImage
                          src={
                            channels.find(
                              (channel) => channel.id === filter.channel_id
                            )?.picture
                          }
                        />
                        <AvatarFallback>
                          {channels
                            .find((channel) => channel.id === filter.channel_id)
                            ?.title?.charAt(0)
                            .toUpperCase() || "C"}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <span className="truncate">
                      {channels.find(
                        (channel) => channel.id === filter.channel_id
                      )?.title || t("selectChannel")}
                    </span>
                  </div>
                )}
                <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0" align="start">
              <div className="p-2 border-b">
                <Input
                  placeholder="Search channels..."
                  value={channelSearch}
                  onChange={(e) => setChannelSearch(e.target.value)}
                  onKeyDown={handleChannelKeyDown}
                  className="h-8"
                />
              </div>
              <div className="max-h-[300px] overflow-auto">
                <div
                  className={`px-2 py-1.5 text-sm cursor-pointer ${
                    highlightedChannelIndex === 0
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-accent hover:text-accent-foreground"
                  }`}
                  onClick={() => {
                    handleChannelChange("all");
                    setIsChannelPopoverOpen(false);
                  }}
                >
                  All Channels
                </div>
                <DropdownMenuSeparator />
                {filteredChannels.length === 0 ? (
                  <div className="px-2 py-1.5 text-sm text-muted-foreground">
                    No channels found
                  </div>
                ) : (
                  filteredChannels.map((channel, index) => (
                    <div
                      key={channel.id}
                      className={`px-2 py-1.5 text-sm cursor-pointer flex items-center ${
                        highlightedChannelIndex === index + 1
                          ? "bg-accent text-accent-foreground"
                          : "hover:bg-accent hover:text-accent-foreground"
                      }`}
                      onClick={() => {
                        handleChannelChange(channel.id);
                        setIsChannelPopoverOpen(false);
                      }}
                    >
                      {channel.picture && (
                        <Avatar className="h-5 w-5 mr-2">
                          <AvatarImage
                            src={channel.picture}
                            alt={channel.title}
                          />
                          <AvatarFallback>
                            {channel.title.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <span className="truncate">{channel.title}</span>
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          <Popover
            open={isVideoPopoverOpen}
            onOpenChange={setIsVideoPopoverOpen}
          >
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-[400px] justify-between"
                role="combobox"
              >
                {filter.video_id === "" ? (
                  t("allVideos")
                ) : (
                  <div className="flex items-center w-full overflow-hidden">
                    {videos.find((video) => video.id === filter.video_id)
                      ?.thumbnail && (
                      <div className="h-5 w-8 mr-2 flex-shrink-0">
                        <img
                          src={
                            videos.find((video) => video.id === filter.video_id)
                              ?.thumbnail
                          }
                          alt=""
                          className="h-full w-full object-cover rounded"
                        />
                      </div>
                    )}
                    <span className="truncate">
                      {videos.find((video) => video.id === filter.video_id)
                        ?.title || t("selectVideo")}
                    </span>
                  </div>
                )}
                <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[400px] p-0" align="start">
              <div className="p-2 border-b">
                <Input
                  placeholder={t("searchVideos")}
                  value={videoSearch}
                  onChange={(e) => setVideoSearch(e.target.value)}
                  onKeyDown={handleVideoKeyDown}
                  className="h-8"
                />
              </div>
              <div className="max-h-[400px] overflow-auto">
                <div
                  className={`px-2 py-1.5 text-sm cursor-pointer flex items-center ${
                    highlightedVideoIndex === 0
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-accent hover:text-accent-foreground"
                  }`}
                  onClick={() => {
                    handleVideoChange("");
                    setIsVideoPopoverOpen(false);
                  }}
                >
                  {t("allVideos")}
                </div>
                <DropdownMenuSeparator />
                {filteredVideos.length === 0 ? (
                  <div className="px-2 py-1.5 text-sm text-muted-foreground">
                    {t("noVideosFound")}
                  </div>
                ) : (
                  filteredVideos.map((video, index) => (
                    <div
                      key={video.id}
                      className={`px-2 py-1.5 text-sm cursor-pointer flex items-center ${
                        highlightedVideoIndex === index + 1
                          ? "bg-accent text-accent-foreground"
                          : "hover:bg-accent hover:text-accent-foreground"
                      }`}
                      onClick={() => {
                        handleVideoChange(video.id);
                        setIsVideoPopoverOpen(false);
                      }}
                    >
                      {video.thumbnail && (
                        <div className="h-8 w-12 mr-2 flex-shrink-0">
                          <img
                            src={video.thumbnail}
                            alt={video.title}
                            className="h-full w-full object-cover rounded"
                          />
                        </div>
                      )}
                      <span className="truncate">{video.title}</span>
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          <form onSubmit={handleKeywordSearch} className="flex gap-2">
            <Input
              type="text"
              placeholder={t("searchByKeyword")}
              value={filter.keyword}
              onChange={handleKeywordChange}
              className="max-w-sm"
            />
          </form>
        </div>
        {/* Date Range Filter */}
        <div className="flex flex-wrap gap-4">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-[180px] justify-start">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filter.start_date ? (
                  format(new Date(filter.start_date), "PP")
                ) : (
                  <span>{t("fromDate")}</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <DayPicker
                mode="single"
                selected={startDate}
                onSelect={(date) => {
                  setStartDate(date);
                  if (date) {
                    const formattedDate = format(date, "yyyy-MM-dd");
                    setFilter((prev) => ({
                      ...prev,
                      start_date: formattedDate,
                    }));
                  } else {
                    setFilter((prev) => ({ ...prev, start_date: "" }));
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-[180px] justify-start">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filter.end_date ? (
                  format(new Date(filter.end_date), "PP")
                ) : (
                  <span>{t("toDate")}</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <DayPicker
                mode="single"
                selected={endDate}
                onSelect={(date) => {
                  setEndDate(date);
                  if (date) {
                    // Set to end of day for end date
                    const endOfDay = new Date(date);
                    endOfDay.setHours(23, 59, 59, 999);
                    const formattedDate = format(endOfDay, "yyyy-MM-dd");
                    setFilter((prev) => ({ ...prev, end_date: formattedDate }));
                  } else {
                    setFilter((prev) => ({ ...prev, end_date: "" }));
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {(filter.start_date || filter.end_date) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setStartDate(undefined);
                setEndDate(undefined);
                setFilter((prev) => ({
                  ...prev,
                  start_date: "",
                  end_date: "",
                }));
              }}
            >
              <X className="h-4 w-4" />
              <span className="ml-1">{t("clearDate")}</span>
            </Button>
          )}
        </div>
        <div className="flex flex-wrap gap-4">
          {
            <div className="flex items-center space-x-2">
              <Checkbox
                id="spam-filter"
                checked={filter.is_spam}
                onCheckedChange={handleSpamFilterChange}
              />
              <label
                htmlFor="spam-filter"
                className="text-sm font-medium cursor-pointer"
              >
                {t("spamOnly")}
              </label>
            </div>
          }
          <div className="flex items-center space-x-2">
            <Checkbox
              id="stylized-text-filter"
              checked={filter.is_stylized_text}
              onCheckedChange={(checked) =>
                handleCheckboxChange("is_stylized_text", checked === true)
              }
            />
            <label
              htmlFor="stylized-text-filter"
              className="text-sm font-medium cursor-pointer"
            >
              {t("stylizedText")}
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="obfuscated-text-filter"
              checked={filter.is_obfuscated_text}
              onCheckedChange={(checked) =>
                handleCheckboxChange("is_obfuscated_text", checked === true)
              }
            />
            <label
              htmlFor="obfuscated-text-filter"
              className="text-sm font-medium cursor-pointer"
            >
              Obfuscated Text
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="blacklisted-words-filter"
              checked={filter.is_blacklisted_words}
              onCheckedChange={(checked) =>
                handleCheckboxChange("is_blacklisted_words", checked === true)
              }
            />
            <label
              htmlFor="blacklisted-words-filter"
              className="text-sm font-medium cursor-pointer"
            >
              {t("blacklistedWords")}
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="similar-filter"
              checked={filter.is_similar}
              onCheckedChange={(checked) =>
                handleCheckboxChange("is_similar", checked === true)
              }
            />
            <label
              htmlFor="similar-filter"
              className="text-sm font-medium cursor-pointer"
            >
              {t("similarComments")}
            </label>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">{t("loadingComments")}</span>
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-10">
            <MessageSquareX className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">
              {t("noModeratedComments")}
            </h3>
            <p className="text-muted-foreground">{t("noCommentsToDisplay")}</p>
          </div>
        ) : (
          <>
            {filter.channel_id === user?.youtube_channel_id && (
              <>
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center">
                    <div
                      className="flex items-center mr-2 h-9 rounded-md px-3 border border-input bg-background hover:bg-accent hover:text-accent-foreground text-sm font-medium cursor-pointer"
                      onClick={handleToggleSelectAll}
                    >
                      <Checkbox
                        checked={
                          selectedComments.length > 0 &&
                          selectedComments.length === comments.length
                        }
                        className="mr-2"
                        id="select-all"
                        disabled={true}
                      />
                      <label htmlFor="select-all" className="cursor-pointer">
                        {selectedComments.length > 0 &&
                        selectedComments.length === comments.length
                          ? t("deselectAll")
                          : t("selectAll")}
                      </label>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {selectedComments.length} {t("selected")}{" "}
                      {comments.length}
                    </span>
                  </div>

                  {selectedComments.length > 0 && (
                    <div className="flex space-x-2">
                      {selectedComments.some((id) => {
                        const comment = comments.find((c) => c.id === id);
                        return comment && canModerate(comment);
                      }) ? (
                        <>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="destructive"
                                size="sm"
                                disabled={
                                  bulkActionLoading ||
                                  selectedComments.length === 0
                                }
                              >
                                {bulkActionLoading ? (
                                  <>
                                    <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                    {t("reject")}
                                    ing...
                                  </>
                                ) : (
                                  <>
                                    <X className="h-3 w-3 mr-1" />
                                    {t("rejectSelected")}
                                  </>
                                )}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  {t("bulkRejectComments")}
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  {t("bulkRejectConfirmation")}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>
                                  {t("cancel")}
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => bulkModerateComments(true)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  {t("rejectComments")}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="default"
                                size="sm"
                                disabled={
                                  bulkActionLoading ||
                                  selectedComments.length === 0
                                }
                              >
                                {bulkActionLoading ? (
                                  <>
                                    <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                    Approving...
                                  </>
                                ) : (
                                  <>
                                    <Check className="h-3 w-3 mr-1" />
                                    {t("approveSelected")}
                                  </>
                                )}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  {t("bulkApproveComments")}
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  {t("bulkApproveConfirmation")}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>
                                  {t("cancel")}
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => bulkModerateComments(false)}
                                >
                                  {t("approveComments")}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </>
                      ) : null}
                    </div>
                  )}
                </div>
              </>
            )}

            {meta.pages > 1 && (
              <div className="flex justify-between items-center mt-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">
                    {t("itemsPerPage")}:
                  </span>
                  <Select
                    value={filter.page_size.toString()}
                    onValueChange={handlePageSizeChange}
                  >
                    <SelectTrigger className="w-[100px]">
                      <SelectValue placeholder="Page size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <CustomPagination
                  currentPage={meta.page}
                  totalPages={meta.pages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {comments.map((comment) => {
                return (
                  <Card
                    key={comment.id}
                    className={`shadow-sm h-full flex flex-col ${
                      selectedComments.includes(comment.id)
                        ? "border-primary"
                        : ""
                    } hover:shadow-md transition-shadow duration-200`}
                  >
                    <CardHeader className="pb-2 space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center space-x-2">
                          {filter.channel_id === user?.youtube_channel_id &&
                            user?.youtube_channel_id !==
                              comment.author_channel_id && (
                              <div className="flex items-center">
                                <Checkbox
                                  checked={selectedComments.includes(
                                    comment.id
                                  )}
                                  onCheckedChange={() =>
                                    handleToggleComment(comment.id)
                                  }
                                  className="mr-2 cursor-pointer"
                                  id={`comment-${comment.id}`}
                                />
                                <label
                                  htmlFor={`comment-${comment.id}`}
                                  className="text-xs text-muted-foreground cursor-pointer"
                                >
                                  {t("select")}
                                </label>
                              </div>
                            )}
                          <Avatar className="h-9 w-9 border ml-1">
                            <AvatarImage
                              src={comment.author_profile_image}
                              alt={comment.author_name || "User"}
                            />
                            <AvatarFallback className="bg-gradient-to-br from-primary/80 to-primary text-white">
                              {comment.author_name
                                ? comment.author_name.charAt(0).toUpperCase()
                                : "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <a
                              href={
                                "https://youtube.com/" + comment.author_name
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                            >
                              <CardTitle className="text-base font-medium">
                                {comment.author_name || "Unknown User"}
                              </CardTitle>
                              <CardDescription className="flex items-center text-xs">
                                <CalendarIcon className="mr-1 h-3 w-3" />
                                {formatDistanceToNow(
                                  new Date(comment.published_at),
                                  {
                                    addSuffix: true,
                                  }
                                )}
                              </CardDescription>
                            </a>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className="text-xs text-muted-foreground">
                            {t("status")}
                          </span>
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              comment.moderation_status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : comment.moderation_status === "spam"
                                ? "bg-amber-100 text-amber-800"
                                : comment.moderation_status === "pending"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {comment.moderation_status}
                          </span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2 flex-grow">
                      {actionState.editing && actionState.id === comment.id ? (
                        <div className="mt-1">
                          <Textarea
                            value={actionState.editText}
                            onChange={(e) =>
                              setActionState((prev: any) => ({
                                ...prev,
                                editText: e.target.value,
                              }))
                            }
                            className="resize-none text-sm"
                            rows={2}
                          />
                          <div className="flex space-x-2 mt-2">
                            <Button
                              size="sm"
                              onClick={() =>
                                handleEditSubmit(comment.comment_id)
                              }
                              disabled={actionState.submitting}
                            >
                              {actionState.submitting ? (
                                <>
                                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                  Saving...
                                </>
                              ) : (
                                "Save"
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={handleEditCancel}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div
                          className="text-sm whitespace-pre-line prose-sm max-w-none prose-p:my-1 prose-a:text-primary"
                          dangerouslySetInnerHTML={{
                            __html: comment.comment_display,
                          }}
                        ></div>
                      )}

                      {(comment.is_obfuscated_text ||
                        comment.is_stylized_text ||
                        comment.is_blacklisted_words ||
                        comment.is_similar) && (
                        <div className="mt-2 text-xs bg-red-50 p-2 rounded-md border border-red-200">
                          <ul className="list-disc list-inside pl-2 space-y-1 text-red-600">
                            {comment.is_obfuscated_text && (
                              <li>{t("obfuscatedTextDetection")}</li>
                            )}
                            {comment.is_stylized_text && (
                              <li>{t("containsStylizedText")}</li>
                            )}
                            {comment.is_blacklisted_words && (
                              <li>{t("containsBlacklistedWords")}</li>
                            )}
                            {comment.is_similar && (
                              <li>{t("containsSimilarWords")}</li>
                            )}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                    <Separator />
                    <CardFooter className="flex justify-between pt-4">
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => navigateToVideo(comment.video_id)}
                        >
                          {t("viewVideo")}
                        </Button>
                      </div>

                      <div className="flex items-center space-x-2">
                        {/* Action buttons */}
                        {(user?.youtube_channel_id !==
                          comment.author_channel_id ||
                          canModerate(comment)) && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-7">
                                <MoreVertical className="h-3 w-3" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {user?.youtube_channel_id !==
                                comment.author_channel_id && (
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleReport(comment.comment_id)
                                  }
                                >
                                  <Flag className="h-3 w-3 mr-2" />
                                  {t("report")}
                                </DropdownMenuItem>
                              )}
                              {canModerate(comment) &&
                                user?.youtube_channel_id !==
                                  comment.author_channel_id && (
                                  <>
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleModerate(comment, true)
                                      }
                                      className="text-red-600"
                                    >
                                      <X className="h-3 w-3 mr-2" />
                                      {t("reject")}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleModerate(comment, false)
                                      }
                                      className="text-green-600"
                                    >
                                      <Check className="h-3 w-3 mr-2" />
                                      {t("approve")}
                                    </DropdownMenuItem>
                                  </>
                                )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default CommentsPage;
