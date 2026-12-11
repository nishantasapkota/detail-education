/** The same chat link with its pre-filled message replaced. */
export function withWhatsAppText(chatUrl: string, message: string) {
  const url = new URL(chatUrl)
  url.search = "text=" + encodeURIComponent(message)
  return url.toString()
}
