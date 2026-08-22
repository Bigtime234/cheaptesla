import { MessageCircle } from "lucide-react"

// TODO: replace with NSA's real WhatsApp number (digits only, country code, no leading zero)
const WHATSAPP_NUMBER = "2348000000000"
const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hi NSA, I have a question about an order."
)
const WHATSAPP_HREF = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`

export default function WhatsappFloat() {
  return (
    <a
      href={WHATSAPP_HREF}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with NSA support on WhatsApp"
      className="group fixed bottom-6 right-6 z-50 flex items-center"
    >
      <span className="hidden sm:block mr-3 whitespace-nowrap bg-black text-white text-xs font-semibold uppercase tracking-[0.15em] px-4 py-2 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 pointer-events-none">
        Customer Support
      </span>

      <span className="absolute inset-0 rounded-full bg-black opacity-20 animate-ping" />

      <span className="relative flex items-center justify-center h-14 w-14 rounded-full bg-black text-white shadow-lg shadow-black/25 transition-transform duration-300 group-hover:scale-105">
        <MessageCircle size={24} strokeWidth={2} />
      </span>
    </a>
  )
}