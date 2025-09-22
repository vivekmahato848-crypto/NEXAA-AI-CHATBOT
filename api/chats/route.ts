import { type NextRequest, NextResponse } from "next/server"

// In-memory storage for demo purposes
let chats: any[] = []

export async function GET() {
  return NextResponse.json({ chats })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const newChat = {
    id: Date.now().toString(),
    ...body,
    createdAt: new Date().toISOString(),
  }
  chats.unshift(newChat)
  return NextResponse.json({ chat: newChat })
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  const { id, ...updates } = body

  chats = chats.map((chat) => (chat.id === id ? { ...chat, ...updates } : chat))

  const updatedChat = chats.find((chat) => chat.id === id)
  return NextResponse.json({ chat: updatedChat })
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")

  chats = chats.filter((chat) => chat.id !== id)
  return NextResponse.json({ success: true })
}
