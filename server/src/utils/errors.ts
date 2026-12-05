export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_JSON'
  | 'PAYLOAD_TOO_LARGE'
  | 'RATE_LIMITED'
  | 'NOT_FOUND'
  | 'NOT_CONFIGURED'
  | 'AI_NOT_CONFIGURED'
  | 'AI_PROVIDER_ERROR'
  | 'AI_RATE_LIMITED'
  | 'AI_EMPTY_RESPONSE'
  | 'REQUEST_TIMEOUT'
  | 'CLIENT_CANCELLED'
  | 'INTERNAL_ERROR';

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function mapProviderError(err: unknown): AppError {
  const e = err as { status?: number; code?: number | string } | undefined;
  const status = typeof e?.status === 'number' ? e.status : typeof e?.code === 'number' ? e.code : undefined;
  if (status === 429) {
    return new AppError('AI_RATE_LIMITED', 'The assistant is busy right now. Please try again shortly.', 429);
  }
  return new AppError('AI_PROVIDER_ERROR', 'The assistant is temporarily unavailable.', 502);
}
