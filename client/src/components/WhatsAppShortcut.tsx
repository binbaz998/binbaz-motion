import { BRAND } from "../data";

interface WhatsAppShortcutProps {
  hidden: boolean;
}

export function WhatsAppShortcut({ hidden }: WhatsAppShortcutProps) {
  if (hidden) return null;
  return (
    <a
      className="whatsapp-shortcut"
      href={BRAND.whatsappUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
    >
      WhatsApp
    </a>
  );
}
