import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';
import { prisma } from './prisma';

// Initialize the Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Configure the model
const generationConfig = {
  temperature: 0.7,
  topK: 40,
  topP: 0.95,
  maxOutputTokens: 1000,
};

// Set safety settings
const safetySettings = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
];

// Get the generative model
const model = genAI.getGenerativeModel({
  model: 'gemini-pro',
  generationConfig,
  safetySettings,
});

export async function createChat(messages: { role: 'user' | 'assistant'; content: string }[]) {
  try {
    const firstMessage = messages[0];
    const title = firstMessage.content.slice(0, 100);

    const chat = await prisma.chat.create({
      data: {
        title,
        messages: {
          create: messages.map((msg) => ({
            content: msg.content,
            role: msg.role,
          })),
        },
      },
      include: {
        messages: true,
      },
    });

    return chat;
  } catch (error) {
    console.error('Error creating chat:', error);
    throw error;
  }
}

export async function generateAIResponse(chatId: string, userMessage: string) {
  try {
    // Get chat history
    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
      include: { messages: true },
    });

    if (!chat) {
      throw new Error('Chat not found');
    }

    // Start a chat
    const chat_history = chat.messages.map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: msg.content,
    }));

    // Create a new chat instance
    const chatInstance = model.startChat({
      history: chat_history,
      generationConfig,
      safetySettings,
    });

    try {
      // Generate a response
      const result = await chatInstance.sendMessage(userMessage);
      const response = await result.response;
      const aiResponse = response.text();

      if (!aiResponse) {
        throw new Error('No response from AI');
      }
      
      // Save messages to database
      const [userMsg, aiMsg] = await prisma.$transaction([
        prisma.message.create({
          data: {
            chatId,
            content: userMessage,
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

      return { userMessage: userMsg, aiMessage: aiMsg };
    } catch (error: any) {
      console.error('Error generating response:', error);
      
      // Handle potential content safety blocks
      if (error.message?.includes('blocked')) {
        throw new Error('The message was blocked due to safety concerns. Please try rephrasing your question.');
      }
      
      throw error;
    }

    // Save both messages to the database
    const [userMsg, aiMsg] = await prisma.$transaction([
      prisma.message.create({
        data: {
          chatId,
          content: userMessage,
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

    return { userMessage: userMsg, aiMessage: aiMsg };
  } catch (error) {
    console.error('Error generating AI response:', error);
    throw error;
  }
}

export async function getChats() {
  return prisma.chat.findMany({
    include: {
      messages: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function deleteChat(chatId: string) {
  return prisma.chat.delete({
    where: { id: chatId },
  });
}

export async function getChatById(chatId: string) {
  return prisma.chat.findUnique({
    where: { id: chatId },
    include: {
      messages: true,
    },
  });
}