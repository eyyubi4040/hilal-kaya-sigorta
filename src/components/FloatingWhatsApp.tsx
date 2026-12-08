import { BRAND } from "../config/brand";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function FloatingWhatsApp() {
  return (
    <a
      href={BRAND.whatsappHref}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp üzerinden Hilal Kaya Sigorta ile iletişime geç"
      className="fixed bottom-5 right-5 z-40 inline-flex h-13 items-center gap-2.5 rounded-full bg-[#25D366] px-4 text-sm font-bold text-white shadow-[0_12px_32px_rgba(37,211,102,0.42)] transition-all hover:-translate-y-0.5 hover:bg-[#20BD5A] active:scale-95 sm:px-5"
    >
      <WhatsAppIcon className="h-6 w-6 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Teklif</span>
    </a>
  );
}
