import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address').max(254),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address').max(254),
  name: z.string().min(1, 'Name is required').max(100).trim(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
});

export const chatMessageSchema = z.object({
  message: z.string().min(1, 'Message is required').max(10000),
  conversationId: z.string().optional(),
  workspaceId: z.string().optional(),
});

export const createConversationSchema = z.object({
  title: z.string().max(200).optional(),
  workspaceId: z.string().optional(),
});

export const processDocumentSchema = z.object({
  documentId: z.string().min(1),
});

export const updateSettingsSchema = z.object({
  settings: z.record(z.string(), z.string().max(10000)),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type CreateConversationInput = z.infer<typeof createConversationSchema>;
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
