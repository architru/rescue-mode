import { z } from 'zod';

export const historyItemSchema = z.object({
  role: z.enum(['user', 'assistant']), // 'system' is deliberately not accepted
  content: z.string().max(4000),
});

export const chatRequestSchema = z.object({
  conversationId: z.string().max(128).optional(),
  message: z.string().trim().min(1, 'message is required').max(4000),
  history: z.array(historyItemSchema).max(100).default([]),
  country: z
    .string()
    .length(2)
    .transform((s) => s.toUpperCase())
    .optional(),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
