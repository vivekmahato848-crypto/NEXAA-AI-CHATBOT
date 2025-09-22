"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Search, MessageSquarePlus, Send, User, Menu, X } from "lucide-react"

interface Message {
  id: string
  content: string
  sender: "user" | "ai"
  timestamp: Date
}

interface Chat {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
}

export default function ChatApp() {
  const [chats, setChats] = useState<Chat[]>([])
  const [currentChatId, setCurrentChatId] = useState<string | null>(null)
  const [message, setMessage] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const currentChat = chats.find((chat) => chat.id === currentChatId)

  const createNewChat = () => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
      createdAt: new Date(),
    }
    setChats((prev) => [newChat, ...prev])
    setCurrentChatId(newChat.id)
    setIsSearching(false)
    setSearchQuery("")
    setIsSidebarOpen(false) // Close sidebar on mobile after creating chat
  }

  const sendMessage = async () => {
    if (!message.trim()) return

    let chatToUpdate = currentChat
    if (!chatToUpdate) {
      // Create new chat if none exists
      const newChat: Chat = {
        id: Date.now().toString(),
        title: message.slice(0, 30) + (message.length > 30 ? "..." : ""),
        messages: [],
        createdAt: new Date(),
      }
      setChats((prev) => [newChat, ...prev])
      setCurrentChatId(newChat.id)
      chatToUpdate = newChat
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      content: message,
      sender: "user",
      timestamp: new Date(),
    }

    // Update chat title if it's the first message
    if (chatToUpdate.messages.length === 0) {
      const title = message.slice(0, 30) + (message.length > 30 ? "..." : "")
      setChats((prev) =>
        prev.map((chat) => (chat.id === chatToUpdate!.id ? { ...chat, title, messages: [userMessage] } : chat)),
      )
    } else {
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatToUpdate!.id ? { ...chat, messages: [...chat.messages, userMessage] } : chat,
        ),
      )
    }

    setMessage("")

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `I understand you're asking about "${message}". This is a simulated response from NEXXA AI. In a real implementation, this would connect to an AI service.`,
        sender: "ai",
        timestamp: new Date(),
      }

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatToUpdate!.id ? { ...chat, messages: [...chat.messages, aiMessage] } : chat,
        ),
      )
    }, 1000)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const filteredChats = chats.filter(
    (chat) =>
      chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.messages.some((msg) => msg.content.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const displayedChats = isSearching ? filteredChats : chats

  const selectChat = (chatId: string) => {
    setCurrentChatId(chatId)
    setIsSearching(false)
    setSearchQuery("")
    setIsSidebarOpen(false) // Close sidebar on mobile after selecting chat
  }

  useEffect(() => {
    inputRef.current?.focus()
  }, [currentChatId])

  return (
    <div className="flex h-screen bg-zinc-900 text-white relative">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div
        className={`
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} 
        lg:translate-x-0 fixed lg:relative z-50 lg:z-auto
        w-80 bg-zinc-800/50 border-r border-zinc-700/50 flex flex-col
        transition-transform duration-300 ease-in-out
        h-full
      `}
      >
        {/* Header */}
        <div className="p-4 border-b border-zinc-700/50">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl lg:text-2xl font-light tracking-wider text-center flex-1">NEXXA AI</h1>
            <div className="flex items-center gap-2">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-zinc-700 text-zinc-300">
                  <User className="w-4 h-4" />
                </AvatarFallback>
              </Avatar>
              {/* Close button for mobile */}
              <Button
                onClick={() => setIsSidebarOpen(false)}
                variant="ghost"
                size="sm"
                className="lg:hidden p-1 h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <Button
              onClick={createNewChat}
              variant="ghost"
              className="w-full justify-start text-zinc-300 hover:text-white hover:bg-zinc-700/50"
            >
              <MessageSquarePlus className="w-4 h-4 mr-3" />
              New Chat
            </Button>

            <Button
              onClick={() => setIsSearching(!isSearching)}
              variant="ghost"
              className="w-full justify-start text-zinc-300 hover:text-white hover:bg-zinc-700/50"
            >
              <Search className="w-4 h-4 mr-3" />
              Search
            </Button>
          </div>

          {/* Search Input */}
          {isSearching && (
            <div className="mt-3">
              <Input
                placeholder="Search chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-zinc-700/50 border-zinc-600 text-white placeholder:text-zinc-400"
              />
            </div>
          )}
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-hidden">
          <div className="p-4">
            <h3 className="text-sm font-medium text-zinc-400 mb-3">Chat History</h3>
          </div>
          <ScrollArea className="flex-1 px-4">
            <div className="space-y-2 pb-4">
              {displayedChats.map((chat) => (
                <Button
                  key={chat.id}
                  onClick={() => selectChat(chat.id)}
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

        {/* Premium Badge */}
        <div className="p-4 border-t border-zinc-700/50">
          <div className="text-sm text-zinc-400">Premium-$5</div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-zinc-700/50">
          <Button onClick={() => setIsSidebarOpen(true)} variant="ghost" size="sm" className="p-2">
            <Menu className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-light tracking-wider">NEXXA AI</h1>
          <div className="w-9" /> {/* Spacer for centering */}
        </div>

        {/* Chat Messages */}
        <div className="flex-1 flex flex-col justify-center items-center p-4 lg:p-8">
          {!currentChat || currentChat.messages.length === 0 ? (
            <div className="text-center max-w-2xl px-4">
              <h2 className="text-xl lg:text-2xl font-light text-zinc-300 mb-8">What's on your mind today?</h2>
            </div>
          ) : (
            <ScrollArea className="w-full max-w-4xl">
              <div className="space-y-4 lg:space-y-6 p-2 lg:p-4">
                {currentChat.messages.map((msg) => (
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
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 lg:p-6 border-t border-zinc-700/50">
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <Input
                ref={inputRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask anything to nexxa ai..."
                className="w-full bg-zinc-800/50 border-zinc-600 text-white placeholder:text-zinc-400 pr-12 py-4 lg:py-6 text-sm lg:text-base rounded-full"
              />
              <Button
                onClick={sendMessage}
                disabled={!message.trim()}
                size="sm"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full w-8 h-8 p-0 bg-zinc-600 hover:bg-zinc-500 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
