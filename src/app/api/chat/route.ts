import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { semanticSearch, buildPrompt } from '@/lib/rag';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { conversationId, message, workspaceId } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ success: false, error: 'Message is required' }, { status: 400 });
    }

    // Get or create conversation
    let conversation;
    if (conversationId) {
      conversation = await db.conversation.findUnique({
        where: { id: conversationId },
      });
      if (!conversation || conversation.userId !== user.id) {
        return NextResponse.json({ success: false, error: 'Conversation not found' }, { status: 404 });
      }
    } else {
      // Create new conversation
      conversation = await db.conversation.create({
        data: {
          title: message.substring(0, 100) || 'New Chat',
          userId: user.id,
          workspaceId: workspaceId || null,
        },
      });
    }

    // Store user message
    await db.message.create({
      data: {
        conversationId: conversation.id,
        role: 'user',
        content: message,
      },
    });

    // Get workspace context if available
    let context: string[] = [];
    let sources: { content: string; documentId: string; score: number }[] = [];

    if (workspaceId) {
      const searchResults = await semanticSearch(message, workspaceId, 5);
      context = searchResults.map(r => r.content);
      sources = searchResults.map(r => ({
        content: r.content.substring(0, 200),
        documentId: r.documentId,
        score: r.score,
      }));
    }

    // Build RAG prompt
    const systemPrompt = buildPrompt(message, context);

    // Get previous messages for context (last 10)
    const previousMessages = await db.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'asc' },
      take: 10,
    });

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...previousMessages.map(m => ({
        role: (m.role as 'user' | 'assistant' | 'system'),
        content: m.content,
      })),
    ];

    // Call AI SDK
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages,
      temperature: 0.3,
      max_tokens: 2048,
    });

    const assistantMessage = completion.choices?.[0]?.message?.content || 'I apologize, but I could not generate a response.';

    // Estimate token count (rough estimate: 1 token ≈ 4 chars)
    const tokenCount = Math.ceil(assistantMessage.length / 4);

    // Store assistant message
    await db.message.create({
      data: {
        conversationId: conversation.id,
        role: 'assistant',
        content: assistantMessage,
        sources: sources.length > 0 ? JSON.stringify(sources) : null,
        tokenCount,
      },
    });

    // Update conversation timestamp
    await db.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({
      success: true,
      data: {
        conversationId: conversation.id,
        message: {
          role: 'assistant',
          content: assistantMessage,
          sources: sources.length > 0 ? sources : undefined,
          tokenCount,
        },
      },
    });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate response' },
      { status: 500 }
    );
  }
}
