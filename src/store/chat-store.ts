import { create } from "zustand";
import type { Conversation, Message, Source } from "@/types";

interface ChatState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Message[];
  isLoading: boolean;
  isSending: boolean;
  streamingContent: string;
  sources: Source[];
  fetchConversations: () => Promise<void>;
  createConversation: (title: string) => Promise<Conversation>;
  selectConversation: (id: string) => Promise<void>;
  sendMessage: (content: string, workspaceId: string) => Promise<void>;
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
      const res = await fetch("/api/conversations");
      if (!res.ok) throw new Error("Failed to fetch conversations");
      const data = await res.json();
      set({ conversations: data.conversations || [], isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createConversation: async (title: string) => {
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    if (!res.ok) throw new Error("Failed to create conversation");
    const data = await res.json();
    const conversation = data.conversation;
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
      const res = await fetch(`/api/conversations/${id}/messages`);
      if (!res.ok) throw new Error("Failed to fetch messages");
      const data = await res.json();
      const conversation = get().conversations.find((c) => c.id === id) || null;
      set({
        messages: data.messages || [],
        currentConversation: conversation,
        sources: [],
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  sendMessage: async (content: string, workspaceId: string) => {
    const { currentConversation, createConversation } = get();
    let conversationId = currentConversation?.id;

    if (!conversationId) {
      const conv = await createConversation(content.slice(0, 50));
      conversationId = conv.id;
    }

    const userMessage: Message = {
      id: `temp-${Date.now()}`,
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          conversationId,
          workspaceId,
        }),
      });

      if (!res.ok) throw new Error("Failed to send message");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";
      let responseSources: Source[] = [];

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          try {
            const parsed = JSON.parse(chunk);
            if (parsed.type === "content") {
              fullContent += parsed.content;
              set({ streamingContent: fullContent });
            } else if (parsed.type === "sources") {
              responseSources = parsed.sources;
            } else if (parsed.type === "done") {
              break;
            }
          } catch {
            fullContent += chunk;
            set({ streamingContent: fullContent });
          }
        }
      }

      const assistantMessage: Message = {
        id: `resp-${Date.now()}`,
        role: "assistant",
        content: fullContent,
        sources: responseSources,
        createdAt: new Date().toISOString(),
      };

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
      await fetch(`/api/conversations/${id}`, { method: "DELETE" });
      set((state) => ({
        conversations: state.conversations.filter((c) => c.id !== id),
        currentConversation:
          state.currentConversation?.id === id
            ? null
            : state.currentConversation,
        messages:
          state.currentConversation?.id === id ? [] : state.messages,
      }));
    } catch {
      // silently fail
    }
  },

  setStreamingContent: (content) => set({ streamingContent: content }),
  clearMessages: () =>
    set({ messages: [], currentConversation: null, sources: [] }),
}));
