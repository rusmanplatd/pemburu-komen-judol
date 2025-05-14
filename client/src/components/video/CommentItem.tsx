import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { commentsAPI } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import {
  Loader2,
  Reply,
  ThumbsUp,
  Flag,
  MoreVertical,
  Check,
  X,
  Edit,
  Trash,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { useToast } from "../ui/use-toast";
import { cn } from "../../lib/utils";

// Define the extended user type
interface ExtendedUser {
  id: string;
  email: string;
  name: string;
  picture: string;
  youtube_channel_id?: string;
}

// Comment interfaces
interface CommentSnippet {
  authorDisplayName?: string;
  authorProfileImageUrl?: string;
  authorChannelId?: {
    value: string;
  };
  videoId: string;
  textDisplay?: string;
  textOriginal?: string;
  publishedAt?: string;
  likeCount?: number;
}

interface Comment {
  id?: string;
  snippet?: CommentSnippet;
}

interface CommentThread {
  id?: string;
  snippet?: {
    topLevelComment?: Comment;
    totalReplyCount?: number;
    authorChannelId?: {value:string};
    videoId?: string;
    authorDisplayName?: string;
    authorProfileImageUrl?: string;
    textDisplay?: string;
    textOriginal?: string;
    likeCount?: number;
    publishedAt?: string;
  };
  replies?: {
    comments?: Comment[];
  };
}

interface CommentItemProps {
  comment: Comment | CommentThread;
  onReplyClick?: () => void;
  onSuccessfulAction?: () => void;
  hideActions?: boolean;
  isReply?: boolean;
  onRefresh?: () => void;
}

export function CommentItem({
  comment,
  isReply = false,
  onRefresh,
}: CommentItemProps) {
  const { toast } = useToast();
  const { user } = useAuthStore();

  const [isReplying, setIsReplying] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState("");

  // Type guard to check if comment is a CommentThread
  const isCommentThread = (obj: Comment | CommentThread): obj is CommentThread => {
    return !!(obj && 'snippet' in obj && obj.snippet && 'topLevelComment' in obj.snippet);
  };

  // Get the actual comment safely
  const commentObj = isCommentThread(comment) && comment.snippet?.topLevelComment
    ? comment.snippet.topLevelComment
    : comment;

  // Safely get comment ID
  const commentId = commentObj?.id || '';

  // Check if user is the comment author by comparing channel IDs
  const typedUser = user as ExtendedUser | null;
  const authorChannelId = commentObj?.snippet?.authorChannelId?.value;
  const userChannelId = typedUser?.youtube_channel_id;

  console.log({
    typedUser,
    authorChannelId,
    userChannelId,
  });
  const isCommentAuthor = !!(
    typedUser &&
    authorChannelId &&
    userChannelId &&
    authorChannelId === userChannelId
  );

  // Safe access to comment properties
  const authorName = commentObj?.snippet?.authorDisplayName || "Anonymous";
  const authorProfileImage = commentObj?.snippet?.authorProfileImageUrl;
  const commentText = commentObj?.snippet?.textDisplay || commentObj?.snippet?.textOriginal || "";
  const likeCount = commentObj?.snippet?.likeCount || 0;
  const publishedAt = commentObj?.snippet?.publishedAt
    ? formatDistanceToNow(new Date(commentObj.snippet.publishedAt), { addSuffix: true })
    : "some time ago";

  // Get replies safely
  const replies = isCommentThread(comment) ? comment.replies?.comments || [] : [];
  const hasReplies = replies.length > 0;

  const handleReply = async () => {
    if (!replyText.trim()) return;

    try {
      setSubmitting(true);
      await commentsAPI.replyToComment(commentId, replyText);

      toast({
        title: "Success",
        description: "Reply posted successfully",
      });

      setIsReplying(false);
      setReplyText("");

      // Notify parent component about successful action
      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      console.error("Error replying to comment:", error);
      toast({
        title: "Error",
        description: "Failed to post reply. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async () => {
    try {
      setSubmitting(true);
      await commentsAPI.reportComment(commentId);

      toast({
        title: "Success",
        description: "Comment reported successfully",
      });

      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      console.error("Error reporting comment:", error);
      toast({
        title: "Error",
        description: "Failed to report comment",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditStart = () => {
    if (commentObj?.snippet?.textOriginal) {
      setEditText(commentObj.snippet.textOriginal);
      setEditing(true);
    }
  };

  const handleEditCancel = () => {
    setEditing(false);
    setEditText("");
  };

  const handleEditSubmit = async () => {
    if (!editText.trim()) return;

    try {
      setSubmitting(true);
      await commentsAPI.updateComment(commentId, editText);

      toast({
        title: "Success",
        description: "Comment updated successfully",
      });

      setEditing(false);
      setEditText("");

      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      console.error("Error updating comment:", error);
      toast({
        title: "Error",
        description: "Failed to update comment",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSubmitting(true);
      await commentsAPI.deleteComment(commentId);

      toast({
        title: "Success",
        description: "Comment deleted successfully",
      });

      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      console.error("Error deleting comment:", error);
      toast({
        title: "Error",
        description: "Failed to delete comment",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleModerate = async (reject: boolean) => {
    try {
      // Get video ID from the snippet
      let videoId = "";

      if (isCommentThread(comment)) {
        videoId = comment.snippet?.videoId || "";
      } else if (commentObj.snippet?.videoId) {
        videoId = commentObj.snippet.videoId;
      }

      if (!videoId) {
        console.error("Error: No video ID found for comment");
        alert("Could not moderate comment: Missing video ID");
        return;
      }

      await commentsAPI.moderateComment(
        commentId,
        reject,
      );

      alert(`Comment ${reject ? "rejected" : "approved"} successfully`);
      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      console.error("Error moderating comment:", error);
    }
  };

  return (
    <div className={cn(
      "flex p-3 rounded-lg transition-all duration-200",
      isReply ? "ml-8 mt-3" : "border border-border/40 hover:bg-accent/10 hover:shadow-sm"
    )}>
      <Avatar className="h-10 w-10 mr-4 flex-shrink-0 ring-2 ring-primary/10">
        <AvatarImage src={authorProfileImage} alt={authorName} />
        <AvatarFallback className="bg-primary/10 text-primary">
          {authorName.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex items-center">
          <span className="font-semibold text-sm">{authorName}</span>
          <span className="text-xs text-muted-foreground ml-2 opacity-80">
            {publishedAt}
          </span>
        </div>

        {editing ? (
          <div className="mt-2">
            <Textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="resize-none text-sm min-h-[80px] focus:ring-1 focus:ring-primary/30"
              rows={2}
            />
            <div className="flex space-x-2 mt-2">
              <Button size="sm" onClick={handleEditSubmit} disabled={submitting} className="h-8">
                {submitting ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin mr-2" />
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
                className="h-8"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div
            className="mt-1.5 text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: commentText }}
          ></div>
        )}

        <div className="flex items-center mt-2">
          <div className="flex items-center text-xs text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full transition-colors hover:bg-muted/80">
            <ThumbsUp className="h-3 w-3 mr-1.5" />
            {likeCount > 0 ? likeCount : "0"}
          </div>

          {!isReply && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs ml-2 hover:bg-primary/10 rounded-full px-3 transition-colors"
              onClick={() => setIsReplying(!isReplying)}
            >
              <Reply className="h-3 w-3 mr-1.5" />
              Reply
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 ml-1 rounded-full hover:bg-primary/10 p-1 transition-colors">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              {isCommentAuthor && (
                <>
                  <DropdownMenuItem onClick={handleEditStart} className="cursor-pointer">
                    <Edit className="h-3.5 w-3.5 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleDelete} className="cursor-pointer text-destructive">
                    <Trash className="h-3.5 w-3.5 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </>
              )}
              {!isCommentAuthor && (
                <>
                  <DropdownMenuItem onClick={handleReport} className="cursor-pointer">
                    <Flag className="h-3.5 w-3.5 mr-2" />
                    Report
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleModerate(false)} className="cursor-pointer text-green-600">
                    <Check className="h-3.5 w-3.5 mr-2" />
                    Approve
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleModerate(true)} className="cursor-pointer text-destructive">
                    <X className="h-3.5 w-3.5 mr-2" />
                    Reject
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {isReplying && (
          <div className="mt-4 pl-3 border-l-2 border-primary/20 transition-all">
            <Textarea
              placeholder="Write a reply..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="resize-none text-sm min-h-[80px] focus:ring-1 focus:ring-primary/30 transition-all"
              rows={2}
            />
            <div className="flex space-x-2 mt-2">
              <Button
                size="sm"
                onClick={handleReply}
                disabled={submitting || !replyText.trim()}
                className="h-8 transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin mr-2" />
                    Replying...
                  </>
                ) : (
                  "Reply"
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsReplying(false)}
                className="h-8 transition-colors"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {hasReplies && (
          <div className="mt-3">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground hover:bg-primary/10 rounded-full px-3 transition-colors"
              onClick={() => setShowReplies(!showReplies)}
            >
              {showReplies ? "Hide" : "Show"} {replies.length}{" "}
              {replies.length === 1 ? "reply" : "replies"}
            </Button>

            {showReplies && (
              <div className="mt-2 space-y-2 pl-1 border-l border-primary/10">
                {replies.map((reply: Comment) => (
                  <CommentItem
                    key={reply.id}
                    comment={reply}
                    onRefresh={onRefresh}
                    isReply={true}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
