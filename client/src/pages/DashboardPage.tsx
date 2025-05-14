import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { videosAPI } from "../lib/api";
import { VideoCard } from "@/components/video/VideoCard";
import { ShortCard } from "@/components/video/ShortCard";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { StatisticsCard } from "@/components/dashboard/StatisticsCard";
import { ChannelStats, Video } from "../types/youtube";
import { Loader2, ArrowRight, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useLanguageStore } from "../store/languageStore";
import { useTranslation } from "../lib/translations";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageTitle } from '@/components/ui/PageTitle';

export function DashboardPage() {
  const [channelStats, setChannelStats] = useState<ChannelStats | null>(null);
  const [recentVideos, setRecentVideos] = useState<Video[]>([]);
  const [recentShorts, setRecentShorts] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showProcessingAlert, setShowProcessingAlert] = useState(true);
  const { logout } = useAuthStore();
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);
  const navigate = useNavigate();

  // Hide the processing notification after 20 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowProcessingAlert(false);
    }, 20000);

    return () => clearTimeout(timer);
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch channel statistics
      const statsResponse = await videosAPI.getStatistics();
      if (!statsResponse.success) {
        throw new Error(statsResponse.error || t('failedToLoadStatistics'));
      }
      setChannelStats(statsResponse.data);

      // Fetch recent videos
      const videosResponse = await videosAPI.getVideos("", 4);
      if (!videosResponse.success) {
        throw new Error(videosResponse.error || t('failedToLoadVideos'));
      }
      setRecentVideos(videosResponse.data);

      // Fetch recent shorts
      const shortsResponse = await videosAPI.getShorts("", 4);
      if (!shortsResponse.success) {
        throw new Error(shortsResponse.error || t('failedToLoadShorts'));
      }
      setRecentShorts(shortsResponse.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError(
        error instanceof Error ? error.message : t('failedToLoadDashboardData')
      );

      // If the error is related to missing token, redirect to login
      if (
        error instanceof Error &&
        (error.message.includes("token") ||
          error.message.includes("unauthorized"))
      ) {
        logout();
        navigate("/login");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">{t('loadingDashboard')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10">
        <p className="text-red-500 mb-4">{error}</p>
        <Button onClick={() => window.location.reload()}>{t('tryAgain')}</Button>
      </div>
    );
  }

  return (
    <>
      <PageTitle title="dashboard" />
      {/* Processing Notification */}
      {showProcessingAlert && (
        <Alert className="mb-6">
          <Info className="h-4 w-4" />
          <AlertTitle>{t('processingVideos')}</AlertTitle>
          <AlertDescription>
            {t('processingDescription')}
          </AlertDescription>
        </Alert>
      )}

      {/* Channel Header */}
      {channelStats && (
        <div className="flex flex-col md:flex-row gap-4 items-center mb-8">
          <img
            src={channelStats.thumbnailUrl}
            alt={channelStats.title}
            className="w-24 h-24 rounded-full"
          />
          <div>
            <h1 className="text-2xl font-bold">{channelStats.title}</h1>
            <p className="text-muted-foreground">
              {channelStats.customUrl ? `${channelStats.customUrl}` : ""}
            </p>
            <p className="text-sm mt-1">{channelStats.description}</p>
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {channelStats && (
          <>
            <StatisticsCard
              title={t('subscribers')}
              value={Number(channelStats.subscriberCount).toLocaleString()}
              icon="users"
            />
            <StatisticsCard
              title={t('totalViews')}
              value={Number(channelStats.viewCount).toLocaleString()}
              icon="eye"
            />
            <StatisticsCard
              title={t('videos')}
              value={Number(channelStats.videoCount).toLocaleString()}
              icon="video"
            />
          </>
        )}
      </div>

      {/* Recent Content */}
      <Tabs defaultValue="videos" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="videos">{t('recentVideos')}</TabsTrigger>
          <TabsTrigger value="shorts">{t('recentShorts')}</TabsTrigger>
        </TabsList>

        <TabsContent value="videos">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('recentVideos')}</CardTitle>
                <CardDescription>{t('latestYoutubeVideos')}</CardDescription>
              </div>
              <Link to="/videos">
                <Button variant="ghost" size="sm">
                  {t('viewAll')} <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {recentVideos.length > 0 ? (
                  recentVideos.map((video) => (
                    <VideoCard key={video.id} video={video} />
                  ))
                ) : (
                  <p className="text-muted-foreground col-span-full text-center py-4">
                    {t('noVideosFound')}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="shorts">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('recentShorts')}</CardTitle>
                <CardDescription>{t('latestYoutubeShorts')}</CardDescription>
              </div>
              <Link to="/shorts">
                <Button variant="ghost" size="sm">
                  {t('viewAll')} <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {recentShorts.length > 0 ? (
                  recentShorts.map((short) => (
                    <ShortCard key={short.id} short={short} />
                  ))
                ) : (
                  <p className="text-muted-foreground col-span-full text-center py-4">
                    {t('noShortsFound')}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
