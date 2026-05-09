import { db } from '@/lib/db';
import ZAI from 'z-ai-web-dev-sdk';

export interface LLMConfig {
  provider: 'openai' | 'claude' | 'ollama' | 'zai';
  apiUrl: string;
  apiKey?: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMResponse {
  content: string;
  provider: string;
  model: string;
  usage?: { promptTokens: number; completionTokens: number };
}

async function getLLMConfig(): Promise<LLMConfig> {
  try {
    const settings = await db.appSettings.findMany();
    const map: Record<string, string> = {};
    for (const s of settings) map[s.key] = s.value;

    const provider = (map['llm_provider'] || 'zai') as LLMConfig['provider'];

    const config: LLMConfig = {
      provider,
      apiUrl: '',
      model: '',
      temperature: parseFloat(map['llm_temperature'] || '0.3'),
      maxTokens: parseInt(map['llm_max_tokens'] || '2048'),
    };

    switch (provider) {
      case 'openai':
        config.apiUrl = map['openai_api_url'] || 'https://api.openai.com/v1';
        config.apiKey = map['openai_api_key'] || '';
        config.model = map['openai_model'] || 'gpt-4';
        break;
      case 'claude':
        config.apiUrl = map['claude_api_url'] || 'https://api.anthropic.com/v1';
        config.apiKey = map['claude_api_key'] || '';
        config.model = map['claude_model'] || 'claude-sonnet-4-20250514';
        break;
      case 'ollama':
        config.apiUrl = map['ollama_api_url'] || 'http://localhost:11434';
        config.model = map['ollama_model'] || 'llama3';
        break;
      default: // zai
        config.provider = 'zai';
        break;
    }

    return config;
  } catch {
    return { provider: 'zai', apiUrl: '', model: '', temperature: 0.3, maxTokens: 2048 };
  }
}

async function callOpenAI(messages: LLMMessage[], config: LLMConfig): Promise<LLMResponse> {
  const response = await fetch(`${config.apiUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      temperature: config.temperature,
      max_tokens: config.maxTokens,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenAI API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return {
    content: data.choices?.[0]?.message?.content || '',
    provider: 'openai',
    model: config.model,
    usage: data.usage ? {
      promptTokens: data.usage.prompt_tokens,
      completionTokens: data.usage.completion_tokens,
    } : undefined,
  };
}

async function callClaude(messages: LLMMessage[], config: LLMConfig): Promise<LLMResponse> {
  // Anthropic Claude API
  const systemMessage = messages.find(m => m.role === 'system');
  const nonSystemMessages = messages.filter(m => m.role !== 'system');

  const response = await fetch(`${config.apiUrl}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey || '',
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: config.model,
      max_tokens: config.maxTokens,
      system: systemMessage?.content || '',
      messages: nonSystemMessages.map(m => ({ role: m.role, content: m.content })),
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Claude API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return {
    content: data.content?.[0]?.text || '',
    provider: 'claude',
    model: config.model,
    usage: data.usage ? {
      promptTokens: data.usage.input_tokens,
      completionTokens: data.usage.output_tokens,
    } : undefined,
  };
}

async function callOllama(messages: LLMMessage[], config: LLMConfig): Promise<LLMResponse> {
  const response = await fetch(`${config.apiUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.model,
      messages,
      stream: false,
      options: {
        temperature: config.temperature,
        num_predict: config.maxTokens,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Ollama API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return {
    content: data.message?.content || '',
    provider: 'ollama',
    model: config.model,
  };
}

async function callZAI(messages: LLMMessage[], config: LLMConfig): Promise<LLMResponse> {
  const zai = await ZAI.create();
  const completion = await zai.chat.completions.create({
    messages: messages.map(m => ({ role: m.role, content: m.content })),
    temperature: config.temperature,
    max_tokens: config.maxTokens,
  });
  return {
    content: completion.choices?.[0]?.message?.content || '',
    provider: 'zai',
    model: 'z-ai-default',
  };
}

export async function callLLM(messages: LLMMessage[]): Promise<LLMResponse> {
  const config = await getLLMConfig();

  try {
    switch (config.provider) {
      case 'openai':
        return await callOpenAI(messages, config);
      case 'claude':
        return await callClaude(messages, config);
      case 'ollama':
        return await callOllama(messages, config);
      default:
        return await callZAI(messages, config);
    }
  } catch (error) {
    // Fallback to ZAI if configured provider fails
    if (config.provider !== 'zai') {
      console.error(`LLM provider ${config.provider} failed, falling back to ZAI:`, error);
      return await callZAI(messages, config);
    }
    throw error;
  }
}

export async function getAvailableProviders(): Promise<{ id: string; name: string; models: string[]; configured: boolean }[]> {
  try {
    const settings = await db.appSettings.findMany();
    const map: Record<string, string> = {};
    for (const s of settings) map[s.key] = s.value;

    return [
      {
        id: 'zai',
        name: 'Z.AI (Built-in)',
        models: ['default'],
        configured: true,
      },
      {
        id: 'openai',
        name: 'OpenAI',
        models: ['gpt-4', 'gpt-4-turbo', 'gpt-4o', 'gpt-4o-mini', 'gpt-3.5-turbo'],
        configured: !!(map['openai_api_key']),
      },
      {
        id: 'claude',
        name: 'Anthropic Claude',
        models: ['claude-sonnet-4-20250514', 'claude-3-5-sonnet-20241022', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'],
        configured: !!(map['claude_api_key']),
      },
      {
        id: 'ollama',
        name: 'Ollama (Local)',
        models: ['llama3', 'llama3.1', 'mistral', 'codellama', 'phi3', 'gemma2'],
        configured: !!(map['ollama_api_url']),
      },
    ];
  } catch {
    return [
      { id: 'zai', name: 'Z.AI (Built-in)', models: ['default'], configured: true },
      { id: 'openai', name: 'OpenAI', models: ['gpt-4', 'gpt-4o', 'gpt-3.5-turbo'], configured: false },
      { id: 'claude', name: 'Anthropic Claude', models: ['claude-sonnet-4-20250514'], configured: false },
      { id: 'ollama', name: 'Ollama (Local)', models: ['llama3', 'mistral'], configured: false },
    ];
  }
}
