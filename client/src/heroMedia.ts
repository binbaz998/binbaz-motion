/**
 * Hero card media pairs.
 * Edit these paths if you replace the hero images or matching videos.
 * Paths are relative to the media root and are served as /media/...
 */
export const HERO_MEDIA = {
  portrait: {
    image: "videos/3d-animation/pixar.poster.webp",
    videoId: "3d-animation/pixar",
    videoFile: "videos/3d-animation/pixar.mp4",
    ratioLabel: "9:16",
  },
  landscape: {
    image: "videos/showreel/binbaz-motion-showreel.poster.webp",
    videoId: "showreel/binbaz-motion-showreel",
    videoFile: "videos/showreel/binbaz-motion-showreel.mp4",
    ratioLabel: "16:9",
  },
} as const;

export function mediaUrl(relativePath: string): string {
  return (
    "/media/" +
    relativePath
      .split("/")
      .filter(Boolean)
      .map((segment) => encodeURIComponent(segment))
      .join("/")
  );
}
