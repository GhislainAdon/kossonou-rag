import { create } from "zustand";
import type { Conversation, Message, Source } from "@/types";

function authHeaders(): Record<string, string> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

interface ChatState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Message[];
  isLoading: boolean;
  isSending: boolean;
  streamingContent: string;
  sources: Source[];
  fetchConversations: () => Promise<void>;
  createConversation: (title?: string) => Promise<Conversation>;
  selectConversation: (id: string) => Promise<void>;
  sendMessage: (content: string, workspaceId?: string) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  setStreamingContent: (content: string) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  currentConversation: null,
  messages: [],
  isLoading: false,
  isSending: false,
  streamingContent: "",
  sources: [],

  fetchConversations: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/conversations", {
        headers: authHeaders(),
      });
      if (res.status === 401) {
        // Token expired - trigger logout
        if (typeof window !== "undefined") localStorage.removeItem("token");
        set({ isLoading: false, conversations: [], currentConversation: null, messages: [] });
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch conversations");
      const json = await res.json();
      // API returns { success: true, data: [...] }
      const data = json.data || [];
      set({ conversations: data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createConversation: async (title?: string) => {
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ title: title || "New Chat" }),
    });
    if (!res.ok) throw new Error("Failed to create conversation");
    const json = await res.json();
    const conversation = json.data; // API returns { success: true, data: conversation }
    set((state) => ({
      conversations: [conversation, ...state.conversations],
      currentConversation: conversation,
      messages: [],
      sources: [],
    }));
    return conversation;
  },

  selectConversation: async (id: string) => {
    set({ isLoading: true });
    try {
      // Use the correct endpoint: /api/conversations/{id}
      const res = await fetch(`/api/conversations/${id}`, {
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Failed to fetch messages");
      const json = await res.json();
      const conversation = json.data; // { success: true, data: { ...conversation, messages: [...] } }
      const messages: Message[] = (conversation.messages || []).map((m: any) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        sources: m.sources ? JSON.parse(m.sources) : undefined,
        createdAt: m.createdAt,
      }));
      // Update conversation in list
      set((state) => ({
        messages,
        currentConversation: conversation,
        sources: [],
        isLoading: false,
        conversations: state.conversations.map(c =>
          c.id === id ? { ...c, messageCount: messages.length } : c
        ),
      }));
    } catch {
      set({ isLoading: false });
    }
  },

  sendMessage: async (content: string, workspaceId?: string) => {
    const { currentConversation, createConversation } = get();
    let convId = currentConversation?.id;

    if (!convId) {
      const conv = await createConversation(content.slice(0, 80));
      convId = conv.id;
    }

    // Add optimistic user message
    const userMessage: Message = {
      id: `temp-user-${Date.now()}`,
      role: "user",
      content,
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      isSending: true,
      streamingContent: "",
      sources: [],
    }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          message: content,  // IMPORTANT: field is "message", not "content"
          conversationId: convId,
          workspaceId: workspaceId || null,
        }),
      });

      if (!res.ok) throw new Error("Failed to send message");

      // API returns JSON (not a stream)
      const json = await res.json();
      const responseData = json.data;
      const assistantContent = responseData?.message?.content || "No response generated.";
      const responseSources = responseData?.message?.sources || [];

      const assistantMessage: Message = {
        id: responseData?.message?.id || `resp-${Date.now()}`,
        role: "assistant",
        content: assistantContent,
        sources: responseSources,
        createdAt: new Date().toISOString(),
      };

      // Update conversation in list (it might have been created)
      if (responseData.conversationId && !get().currentConversation) {
        const newConv: Conversation = {
          id: responseData.conversationId,
          title: content.slice(0, 80),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          workspaceId: workspaceId || null,
          messageCount: 2,
        };
        set((state) => ({
          conversations: [newConv, ...state.conversations.filter(c => c.id !== newConv.id)],
          currentConversation: newConv,
        }));
      }

      set((state) => ({
        messages: [...state.messages, assistantMessage],
        isSending: false,
        streamingContent: "",
        sources: responseSources,
      }));
    } catch {
      const errorMessage: Message = {
        id: `err-${Date.now()}`,
        role: "assistant",
        content: "Sorry, an error occurred while processing your request. Please try again.",
        createdAt: new Date().toISOString(),
      };
      set((state) => ({
        messages: [...state.messages, errorMessage],
        isSending: false,
        streamingContent: "",
      }));
    }
  },

  deleteConversation: async (id: string) => {
    try {
      const res = await fetch(`/api/conversations/${id}`, {
        method: "DELETE",
        headers: authHeaders(), // IMPORTANT: was missing auth header
      });
      if (!res.ok) throw new Error("Failed to delete");
      set((state) => ({
        conversations: state.conversations.filter((c) => c.id !== id),
        currentConversation:
          state.currentConversation?.id === id ? null : state.currentConversation,
        messages:
          state.currentConversation?.id === id ? [] : state.messages,
      }));
    } catch {
      // silent fail
    }
  },

  setStreamingContent: (content) => set({ streamingContent: content }),
  clearMessages: () =>
    set({ messages: [], currentConversation: null, sources: [] }),
}));
