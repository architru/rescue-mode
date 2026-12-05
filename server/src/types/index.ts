export type Role = 'user' | 'assistant';
export interface ChatTurn {
  role: Role;
  content: string;
}
export type SafetyLevel = 'none' | 'elevated' | 'urgent';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      id: string;
    }
  }
}
