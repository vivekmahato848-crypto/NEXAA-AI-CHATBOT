import { NextResponse } from 'next/server';
import { createChat, getChats, deleteChat, getChatById } from '@/lib/chat';
import { generateChatResponse } from '@/lib/ai';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Schema for chat validation
const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1),
});

const createChatSchema = z.object({
  messages: z.array(messageSchema),
});

const sendMessageSchema = z.object({
  message: z.string().min(1),
});

export async function GET() {
  try {
    const chats = await getChats();
    return NextResponse.json({ chats });
  } catch (error) {
    console.error('Error fetching chats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch chats' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages } = createChatSchema.parse(body);

    const chat = await createChat(messages);
    return NextResponse.json({ chat });
  } catch (error) {
    console.error('Error creating chat:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create chat' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const chatId = searchParams.get('chatId');
    
    if (!chatId) {
      return NextResponse.json(
        { error: 'Chat ID is required' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { message } = sendMessageSchema.parse(body);

    const chat = await getChatById(chatId);
    if (!chat) {
      return NextResponse.json(
        { error: 'Chat not found' },
        { status: 404 }
      );
    }

    // Generate AI response
    const aiResponse = await generateChatResponse(
      chat.messages.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      message
    );

    // Save messages to database
    const [userMsg, aiMsg] = await prisma.$transaction([
      prisma.message.create({
        data: {
          chatId,
          content: message,
          role: 'user',
        },
      }),
      prisma.message.create({
        data: {
          chatId,
          content: aiResponse,
          role: 'assistant',
        },
      }),
    ]);

    return NextResponse.json({ userMessage: userMsg, aiMessage: aiMsg });
  } catch (error) {
    console.error('Error processing message:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const chatId = searchParams.get('chatId');
    
    if (!chatId) {
      return NextResponse.json(
        { error: 'Chat ID is required' },
        { status: 400 }
      );
    }

    await deleteChat(chatId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting chat:', error);
    return NextResponse.json(
      { error: 'Failed to delete chat' },
      { status: 500 }
    );
  }
}