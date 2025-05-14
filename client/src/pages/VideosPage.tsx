import { useEffect, useState } from "react";
import { videosAPI } from "../lib/api";
import { VideoCard } from "@/components/video/VideoCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Filter } from "lucide-react";
import { useLanguageStore } from "../store/languageStore";
import { useTranslation } from "../lib/translations";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageTitle } from '@/components/ui/PageTitle';

export function VideosPage() {
  const [videos, setVideos] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextPageToken, setNextPageToken] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  const fetchVideos = async (pageToken = "") => {
    try {
      setIsLoading(pageToken === "");
      setIsLoadingMore(pageToken !== "");

      const response = await videosAPI.getVideos(pageToken, 12);
      const newVideos = response.data;
      const newNextPageToken = response.meta.nextPageToken;

      if (pageToken === "") {
        setVideos(newVideos);
      } else {
        setVideos((prevVideos) => [...prevVideos, ...newVideos]);
      }

      setNextPageToken(newNextPageToken);
      setError(null);
    } catch (error) {
      console.error("Error fetching videos:", error);
      setError(
        error instanceof Error ? error.message : t('failedToLoadVideos')
      );
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  // Filter and sort videos based on search query and sort option
  const filteredVideos = videos.filter((video) =>
    video.snippet?.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedVideos = [...filteredVideos].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return (
          new Date(b.snippet?.publishedAt).getTime() -
          new Date(a.snippet?.publishedAt).getTime()
        );
      case "oldest":
        return (
          new Date(a.snippet?.publishedAt).getTime() -
          new Date(b.snippet?.publishedAt).getTime()
        );
      case "most-viewed":
        return (
          Number(b.statistics?.viewCount || 0) -
          Number(a.statistics?.viewCount || 0)
        );
      case "most-liked":
        return (
          Number(b.statistics?.likeCount || 0) -
          Number(a.statistics?.likeCount || 0)
        );
      default:
        return 0;
    }
  });

  const handleLoadMore = () => {
    if (nextPageToken) {
      fetchVideos(nextPageToken);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">{t('loadingVideos')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10">
        <p className="text-red-500 mb-4">{error}</p>
        <Button onClick={() => fetchVideos()}>{t('tryAgain')}</Button>
      </div>
    );
  }

  return (
    <>
      <PageTitle title="videos" />
      <div className="flex flex-col space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">{t('yourVideos')}</h1>
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder={t('searchVideos')}
                className="pl-8 w-[200px] md:w-[300px]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[130px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder={t('sortBy')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">{t('newest')}</SelectItem>
                <SelectItem value="oldest">{t('oldest')}</SelectItem>
                <SelectItem value="most-viewed">{t('mostViewed')}</SelectItem>
                <SelectItem value="most-liked">{t('mostLiked')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {sortedVideos.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-muted-foreground mb-4">{t('noVideosFound')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}

        {nextPageToken && (
          <div className="flex justify-center mt-6">
            <Button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              variant="outline"
            >
              {isLoadingMore ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  {t('loading')}
                </>
              ) : (
                t('loadMore')
              )}
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
