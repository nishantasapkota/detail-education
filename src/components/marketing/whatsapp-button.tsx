import { ChatHelp } from "@/components/marketing/chat-help"
import { WhatsAppIcon } from "@/components/marketing/whatsapp-icon"
import { getBusiness, getChatHelp } from "@/services/content.service"

const FLOATING =
  "fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] flex size-14 cursor-pointer items-center justify-center rounded-full bg-brand-forest text-white shadow-lg ring-1 ring-white/25 transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold active:scale-95 sm:right-6"

/**
 * Floating chat button shown on every public page. It opens the ready-made
 * questions, or goes straight to WhatsApp when there are none.
 */
export async function WhatsAppButton() {
  const [{ whatsappUrl }, { greeting, faqs }] = await Promise.all([
    getBusiness(),
    getChatHelp(),
  ])

  if (faqs.length > 0) {
    return (
      <ChatHelp
        greeting={greeting}
        faqs={faqs}
        whatsappUrl={whatsappUrl}
        buttonClassName={`${FLOATING} z-50`}
      />
    )
  }

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={`${FLOATING} z-40`}
    >
      <WhatsAppIcon className="size-7" />
    </a>
  )
}
