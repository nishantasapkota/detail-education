import { WhatsAppIcon } from "@/components/marketing/whatsapp-icon"
import { getBusiness } from "@/services/content.service"

/** Floating "chat with us" button shown on every public page. */
export async function WhatsAppButton() {
  const { whatsappUrl } = await getBusiness()

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex size-14 items-center justify-center rounded-full bg-brand-forest text-white shadow-lg ring-1 ring-white/25 transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold active:scale-95 sm:right-6"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  )
}
