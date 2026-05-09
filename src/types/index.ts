export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  avatar: string | null;  // FIX: was avatarUrl
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  workspaceId: string | null;  // FIX: can be null
  workspace?: { id: string; name: string } | null;
  messageCount: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  sources?: Source[];
  createdAt: string;
}

export interface Source {
  id: string;
  documentId: string;
  documentName?: string;
  relevanceScore: number;
  excerpt: string;
  content?: string;
  score?: number;
}

export interface Document {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  status: "pending" | "processing" | "indexed" | "error";
  content?: string;
  chunkCount: number;
  workspaceId: string;
  uploadedBy: string;
  uploader?: { id: string; name: string; email: string };
  createdAt: string;
  updatedAt: string;
  errorMessage?: string | null;
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  memberCount?: number;
}

export interface MonitoringStats {
  totalConversations: number;
  messagesToday: number;
  avgResponseTime: number;
  activeUsers: number;
}

export interface ConversationTimeData {
  date: string;
  count: number;
}

export interface DocumentUsageData {
  name: string;
  usage: number;
}

export interface ResponseTimeData {
  time: string;
  duration: number;
}
