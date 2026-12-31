export type LanguageId = "en" | "es" | "ar";

export type CategoryId =
  | "ugc"
  | "claymation"
  | "3d-animation"
  | "drama"
  | "music-videos"
  | "skeleton-explainers"
  | "youtube-long-form"
  | "short-form";

export type CollaborationId = "per-video" | "weekly" | "monthly";

export interface VideoSource {
  type: string;
  src: string;
}

export interface CaptionTrack {
  lang: string;
  label: string;
  src: string;
}

export interface PortfolioVideo {
  id: string;
  title: string;
  description: string | null;
  category: string;
  categoryLabel: string;
  language: LanguageId | null;
  languageLabel: string | null;
  languageDir: "ltr" | "rtl";
  duration: number | null;
  width: number | null;
  height: number | null;
  aspect: "landscape" | "portrait" | "square" | "unknown";
  featured: boolean;
  sortOrder: number | null;
  tags: string[];
  poster: string | null;
  preview: string | null;
  captions: CaptionTrack[];
  sources: VideoSource[];
  updatedAt: number;
}

export interface MediaIndex {
  generatedAt: string;
  categories: { id: string; label: string; filterLabel: string }[];
  languages: { id: LanguageId; label: string; dir: "ltr" | "rtl" }[];
  showreel: PortfolioVideo | null;
  videos: PortfolioVideo[];
}

export interface InquiryState {
  name: string;
  videoType: string;
  collaboration: CollaborationId | "";
  language: string;
  length: string;
  brief: string;
}
