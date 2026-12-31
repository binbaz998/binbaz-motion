export function formatDuration(seconds: number | null): string | null {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function whatsappHref(message: string): string {
  return `https://wa.me/923162627405?text=${encodeURIComponent(message)}`;
}

export function projectInquiryMessage(title: string, style: string): string {
  return `Hello Shahbaz, I'd like to create something like "${title}" (${style}).`;
}

export function collaborationLabel(id: string): string {
  if (id === "per-video") return "Per Video";
  if (id === "weekly") return "Weekly Video Bundles";
  if (id === "monthly") return "Monthly Collaboration";
  return id;
}
