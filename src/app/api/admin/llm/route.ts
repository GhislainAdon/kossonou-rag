import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getAvailableProviders, callLLM } from '@/lib/llm';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const providers = await getAvailableProviders();
    return NextResponse.json({ success: true, data: providers });
  } catch (error) {
    console.error('Get LLM providers error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { message } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ success: false, error: 'Message is required' }, { status: 400 });
    }

    const response = await callLLM([
      { role: 'system', content: 'You are a helpful assistant. Respond concisely.' },
      { role: 'user', content: message },
    ]);

    return NextResponse.json({ success: true, data: response });
  } catch (error) {
    console.error('Test LLM error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to call LLM';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
