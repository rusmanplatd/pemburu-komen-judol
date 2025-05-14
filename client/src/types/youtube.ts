export interface ChannelStats {
    id: string;
    title: string;
    description: string;
    customUrl: string;
    publishedAt: string;
    thumbnailUrl: string;
    viewCount: string;
    subscriberCount: string;
    videoCount: string;
    country: string;
  }
  
  export interface Thumbnail {
    url: string;
    width: number;
    height: number;
  }
  
  export interface Thumbnails {
    default: Thumbnail;
    medium: Thumbnail;
    high: Thumbnail;
    standard?: Thumbnail;
    maxres?: Thumbnail;
  }
  
  export interface VideoSnippet {
    publishedAt: string;
    channelId: string;
    title: string;
    description: string;
    thumbnails: Thumbnails;
    channelTitle: string;
    tags?: string[];
    categoryId: string;
    liveBroadcastContent: string;
    defaultLanguage?: string;
    localized: {
      title: string;
      description: string;
    };
    defaultAudioLanguage?: string;
  }
  
  export interface VideoStatistics {
    viewCount: string;
    likeCount: string;
    dislikeCount: string;
    favoriteCount: string;
    commentCount: string;
  }
  
  export interface VideoContentDetails {
    duration: string;
    dimension: string;
    definition: string;
    caption: string;
    licensedContent: boolean;
    projection: string;
  }
  
  export interface VideoStatus {
    uploadStatus: string;
    privacyStatus: string;
    license: string;
    embeddable: boolean;
    publicStatsViewable: boolean;
  }
  
  export interface Video {
    kind: string;
    etag: string;
    id: string;
    snippet: VideoSnippet;
    contentDetails: VideoContentDetails;
    statistics: VideoStatistics;
    status: VideoStatus;
  }