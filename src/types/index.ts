export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  avatarUrl?: string;
  createdAt?: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  workspaceId: string;
  messageCount: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  createdAt: string;
}

export interface Source {
  id: string;
  documentName: string;
  relevanceScore: number;
  excerpt: string;
  pageNumber?: number;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  status: "pending" | "processing" | "indexed" | "error";
  uploadedAt: string;
  workspaceId: string;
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
