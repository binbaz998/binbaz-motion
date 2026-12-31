import type { CategoryId, CollaborationId } from "./types";

export const BRAND = {
  name: "BINBAZ MOTION",
  descriptor: "AI Video Studio",
  tagline: "From imagination to screen.",
  founder: "Shahbaz Mushtaq",
  whatsappDisplay: "+92 316 2627405",
  whatsappUrl: "https://wa.me/923162627405",
  email: "binbaz998@gmail.com",
  emailUrl: "mailto:binbaz998@gmail.com",
};

export const NAV_LINKS = [
  { href: "#work", label: "Work" },
  { href: "#services", label: "Services" },
  { href: "#packages", label: "Packages" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export const CATEGORY_FILTERS: { id: "all" | CategoryId; label: string }[] = [
  { id: "all", label: "All Work" },
  { id: "ugc", label: "AI UGC & Product Ads" },
  { id: "claymation", label: "Claymation" },
  { id: "3d-animation", label: "3D Animation" },
  { id: "drama", label: "Drama & Storytelling" },
  { id: "music-videos", label: "Music Videos" },
  { id: "skeleton-explainers", label: "Skeleton Explainers" },
  { id: "youtube-long-form", label: "YouTube Videos" },
  { id: "short-form", label: "Short-Form" },
];

export const LANGUAGE_FILTERS = [
  { id: "all", label: "All Languages" },
  { id: "en", label: "English" },
  { id: "es", label: "Spanish" },
  { id: "ar", label: "Arabic" },
] as const;

export const SERVICES: {
  id: CategoryId | "multilingual";
  title: string;
  description: string;
  filter?: CategoryId;
}[] = [
  {
    id: "ugc",
    title: "AI UGC & Product Ads",
    description: "Creator-style videos and product stories for e-commerce brands.",
    filter: "ugc",
  },
  {
    id: "claymation",
    title: "Claymation",
    description: "Tactile, playful stories with a handcrafted animation feel.",
    filter: "claymation",
  },
  {
    id: "3d-animation",
    title: "Cinematic 3D Animation",
    description: "Expressive characters and imaginative worlds brought to the screen.",
    filter: "3d-animation",
  },
  {
    id: "drama",
    title: "Drama & Storytelling",
    description: "Character-led scenes, cinematic moments, and narrative videos.",
    filter: "drama",
  },
  {
    id: "music-videos",
    title: "Music & Song Videos",
    description: "Visual storytelling built around music and performance.",
    filter: "music-videos",
  },
  {
    id: "youtube-long-form",
    title: "YouTube Videos",
    description: "Explain complex ideas through clear scripts, visuals, narration, and editing.",
    filter: "youtube-long-form",
  },
  {
    id: "skeleton-explainers",
    title: "Skeleton & Anatomy Explainers",
    description: "Distinctive character-based visuals for educational storytelling.",
    filter: "skeleton-explainers",
  },
  {
    id: "multilingual",
    title: "Short-Form & Multilingual Content",
    description: "Social videos in formats and languages suited to your audience.",
    filter: "short-form",
  },
];

export const VIDEO_TYPES = [
  "AI UGC & Product Ads",
  "Claymation",
  "Cinematic 3D Animation",
  "Drama & Storytelling",
  "Music & Song Videos",
  "YouTube Videos",
  "Skeleton & Anatomy Explainers",
  "Short-Form & Multilingual Content",
];

export const COLLABORATIONS: {
  id: CollaborationId;
  title: string;
  description: string;
  button: string;
}[] = [
  {
    id: "per-video",
    title: "Per Video",
    description: "For individual ads, explainers, product launches, or creative projects.",
    button: "Discuss a Video",
  },
  {
    id: "weekly",
    title: "Weekly Video Bundles",
    description: "For creators and brands that need a regular batch of content.",
    button: "Plan a Weekly Bundle",
  },
  {
    id: "monthly",
    title: "Monthly Collaboration",
    description: "For ongoing video production across a channel, brand, or campaign.",
    button: "Discuss Monthly Content",
  },
];

export const PROCESS_STEPS = [
  {
    number: "01",
    title: "Share Your Idea",
    copy: "Tell me about your audience, goal, and preferred style.",
  },
  {
    number: "02",
    title: "Shape the Direction",
    copy: "Define the format, script, visual approach, and language.",
  },
  {
    number: "03",
    title: "Create the Video",
    copy: "Bring together the visuals, narration, captions, and editing.",
  },
  {
    number: "04",
    title: "Deliver for Your Platform",
    copy: "Prepare the finished video for the intended channel and format.",
  },
];

export const FAQS = [
  {
    question: "What types of videos can you create?",
    answer:
      "I create AI UGC and product ads, claymation, cinematic 3D animation, drama and storytelling, music videos, skeleton and anatomy-style explainers, YouTube videos, and short-form content.",
  },
  {
    question: "Can you make both short and long videos?",
    answer:
      "Yes. I work on short-form videos such as Shorts and Reels, as well as longer YouTube videos and explainers.",
  },
  {
    question: "Can I provide a script or reference?",
    answer:
      "Yes. You can share a script, references, product details, or a rough idea, and we can shape the direction from there.",
  },
  {
    question: "Which languages do you work with?",
    answer:
      "I create multilingual videos, including English, Spanish, and Arabic. Language is planned with the format and audience for each project.",
  },
  {
    question: "Can we work together weekly or monthly?",
    answer:
      "Yes. Collaboration can be per video, weekly video bundles, or a monthly collaboration, depending on the content schedule you need.",
  },
  {
    question: "How is a project quoted?",
    answer:
      "Each project is quoted from its scope. We discuss complexity, length, and deliverables before a custom quote is prepared.",
  },
];

export const PLACEHOLDERS = [
  { id: "ph-1", title: "Portrait preview", aspect: "portrait" as const, category: "AI UGC & Product Ads" },
  { id: "ph-2", title: "Landscape preview", aspect: "landscape" as const, category: "Cinematic 3D Animation" },
  { id: "ph-3", title: "Square preview", aspect: "square" as const, category: "Claymation" },
  { id: "ph-4", title: "Story preview", aspect: "landscape" as const, category: "Drama & Storytelling" },
  { id: "ph-5", title: "Short-form preview", aspect: "portrait" as const, category: "Short-Form" },
  { id: "ph-6", title: "Explainer preview", aspect: "landscape" as const, category: "YouTube Videos" },
];
