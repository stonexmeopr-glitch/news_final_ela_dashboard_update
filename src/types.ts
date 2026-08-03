export type NewsCategory = 
  | "All"
  | "Movies & TV Shows"
  | "Music & Podcasts"
  | "Gaming & Live Streaming"
  | "Celebrity & Pop Culture"
  | "Live Events & Shows"
  | "Football"
  | "Gaming"
  | "Pan-India"
  | "Red Carpet"
  | "Fashion"
  | "Mollywood"
  | "Hollywood";

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface PollData {
  id: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  userVotedOptionId?: string;
  category?: string;
  badge?: string;
}

export type Poll = PollData;

export type CardType = "article" | "poll" | "video" | "gallery" | "movie";

export interface CastMember {
  name: string;
  character: string;
  avatar?: string;
}

export interface StreamingPlatform {
  platform: string;
  logoUrl?: string;
  quality?: string;
}

export interface MovieDetails {
  rating: number;
  voteCount?: string;
  releaseYear?: string;
  duration?: string;
  genres?: string[];
  synopsis: string;
  languages: string[];
  cast: CastMember[];
  director: string;
  streamingOn: StreamingPlatform[];
  trailerUrl?: string;
  posterUrl?: string;
  userRating?: number;
}

export interface Article {
  id: string;
  cardType?: CardType;
  title: string;
  subtitle: string;
  category: NewsCategory;
  author: {
    name: string;
    avatar: string;
    role: string;
  };
  publisher: string;
  publisherLogo?: string;
  publishedAt: string;
  readTime: string;
  imageUrl: string;
  imageCaption?: string;
  galleryImages?: string[];
  galleryCaptions?: string[];
  movieDetails?: MovieDetails;
  summary: string;
  keyTakeaways: string[];
  content: string[]; // Array of paragraphs for granular text selection & reading
  likesCount: number;
  sharesCount: number;
  isBookmarked?: boolean;
  isLiked?: boolean;
  poll?: PollData;
  videoUrl?: string;
  videoDuration?: string;
  userInterest?: "interested" | "not_interested";
}

export interface TextHighlight {
  id: string;
  articleId: string;
  articleTitle: string;
  text: string;
  paragraphIndex: number;
  color: "yellow" | "teal" | "purple" | "coral";
  timestamp: string;
}

export type ThemePalette = "teal" | "peach" | "violet" | "forest" | "monet";

export interface ThemeConfig {
  palette: ThemePalette;
  darkMode: boolean;
  useDeviceFrame: boolean;
  deviceModel: "pixel" | "galaxy" | "edge";
}
