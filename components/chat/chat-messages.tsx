import { ScrollArea } from "@/components/ui/scroll-area"
import { Message } from "@/types/chat"

interface ChatMessagesProps {
  messages: Message[]
}

export function ChatMessages({ messages }: ChatMessagesProps) {
  return (
    <ScrollArea className="w-full max-w-4xl">
      <div className="space-y-4 lg:space-y-6 p-2 lg:p-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] lg:max-w-[70%] p-3 lg:p-4 rounded-lg ${
                msg.sender === "user" ? "bg-blue-600 text-white" : "bg-zinc-700/50 text-zinc-100"
              }`}
            >
              <p className="text-sm leading-relaxed">{msg.content}</p>
              <div className="text-xs opacity-70 mt-2">{msg.timestamp.toLocaleTimeString()}</div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}