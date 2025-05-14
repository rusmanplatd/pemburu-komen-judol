import { useEffect, useState } from "react";
import { videosAPI } from "../lib/api";
import { ShortCard } from "@/components/video/ShortCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Search } from "lucide-react";
import { PageTitle } from "@/components/ui/PageTitle";

export function ShortsPage() {
  const [shorts, setShorts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextPageToken, setNextPageToken] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const fetchShorts = async (pageToken = "") => {
    try {
      setIsLoading(pageToken === "");
      setIsLoadingMore(pageToken !== "");

      const response = await videosAPI.getShorts(pageToken, 18);
      const newShorts = response.data;
      const newNextPageToken = response.meta.nextPageToken;

      if (pageToken === "") {
        setShorts(newShorts);
      } else {
        setShorts((prevShorts) => [...prevShorts, ...newShorts]);
      }

      setNextPageToken(newNextPageToken);
      setError(null);
    } catch (error) {
      console.error("Error fetching shorts:", error);
      setError(
        error instanceof Error ? error.message : "Failed to load shorts"
      );
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchShorts();
  }, []);

  // Filter shorts based on search query
  const filteredShorts = shorts.filter((short) =>
    short.snippet?.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLoadMore = () => {
    if (nextPageToken) {
      fetchShorts(nextPageToken);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading shorts...</span>
      </div>
    );
  }

  return (
    <>
      <PageTitle title="shorts" />
      <div className="flex flex-col space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Your Shorts</h1>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search shorts..."
              className="pl-8 w-[200px] md:w-[300px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {error ? (
          <div className="text-center py-10">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={() => fetchShorts()}>Try Again</Button>
          </div>
        ) : (
          <>
            {filteredShorts.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-muted-foreground mb-4">No shorts found</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {filteredShorts.map((short) => (
                  <ShortCard key={short.id} short={short} />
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
                      Loading...
                    </>
                  ) : (
                    "Load More"
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
