import { RequestHandler } from 'express';
import { ConversationService } from '../services/conversation/conversation.service.js';

export const listConversations =
  (c: ConversationService): RequestHandler =>
  () => c.list();

export const deleteConversation =
  (c: ConversationService): RequestHandler =>
  (req) => c.remove(String(req.params.id));
