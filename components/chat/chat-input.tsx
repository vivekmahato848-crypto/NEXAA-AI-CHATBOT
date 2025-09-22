import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Send } from "lucide-react"

interface ChatInputProps {
  message: string
  onChange: (value: string) => void
  onSend: () => void
  onKeyPress: (e: React.KeyboardEvent) => void
  inputRef: React.RefObject<HTMLInputElement>
}

export function ChatInput({ message, onChange, onSend, onKeyPress, inputRef }: ChatInputProps) {
  return (
    <div className="p-4 lg:p-6 border-t border-zinc-700/50">
      <div className="max-w-4xl mx-auto">
        <div className="relative">
          <Input
            ref={inputRef}
            value={message}
            onChange={(e) => onChange(e.target.value)}
            onKeyPress={onKeyPress}
            placeholder="Ask anything to nexxa ai..."
            className="w-full bg-zinc-800/50 border-zinc-600 text-white placeholder:text-zinc-400 pr-12 py-4 lg:py-6 text-sm lg:text-base rounded-full"
          />
          <Button
            onClick={onSend}
            disabled={!message.trim()}
            size="sm"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full w-8 h-8 p-0 bg-zinc-600 hover:bg-zinc-500 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}