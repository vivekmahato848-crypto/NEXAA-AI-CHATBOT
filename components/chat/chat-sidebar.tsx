import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, MessageSquarePlus } from "lucide-react"
import { Chat } from "@/types/chat"

interface ChatSidebarProps {
  chats: Chat[]
  currentChatId: string | null
  isSearching: boolean
  searchQuery: string
  onSearch: (query: string) => void
  onCreateChat: () => void
  onSelectChat: (chatId: string) => void
  onToggleSearch: () => void
}

export function ChatSidebar({
  chats,
  currentChatId,
  isSearching,
  searchQuery,
  onSearch,
  onCreateChat,
  onSelectChat,
  onToggleSearch,
}: ChatSidebarProps) {
  const displayedChats = isSearching
    ? chats.filter(
        (chat) =>
          chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          chat.messages.some((msg) => msg.content.toLowerCase().includes(searchQuery.toLowerCase())),
      )
    : chats

  return (
    <div className="flex-1 overflow-hidden">
      <div className="p-4">
        <div className="space-y-2">
          <Button
            onClick={onCreateChat}
            variant="ghost"
            className="w-full justify-start text-zinc-300 hover:text-white hover:bg-zinc-700/50"
          >
            <MessageSquarePlus className="w-4 h-4 mr-3" />
            New Chat
          </Button>

          <Button
            onClick={onToggleSearch}
            variant="ghost"
            className="w-full justify-start text-zinc-300 hover:text-white hover:bg-zinc-700/50"
          >
            <Search className="w-4 h-4 mr-3" />
            Search
          </Button>
        </div>

        {isSearching && (
          <div className="mt-3">
            <Input
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => onSearch(e.target.value)}
              className="bg-zinc-700/50 border-zinc-600 text-white placeholder:text-zinc-400"
            />
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-sm font-medium text-zinc-400 mb-3">Chat History</h3>
      </div>
      <ScrollArea className="flex-1 px-4">
        <div className="space-y-2 pb-4">
          {displayedChats.map((chat) => (
            <Button
              key={chat.id}
              onClick={() => onSelectChat(chat.id)}
              variant="ghost"
              className={`w-full justify-start text-left p-3 h-auto ${
                currentChatId === chat.id
                  ? "bg-zinc-700/50 text-white"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-700/30"
              }`}
            >
              <div className="truncate">
                <div className="font-medium text-sm">{chat.title}</div>
                <div className="text-xs text-zinc-500 mt-1">{chat.messages.length} messages</div>
              </div>
            </Button>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}