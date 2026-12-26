export const MAX_SAVE_BYTES: number;
export function idLetter(name: string): string;
export function createAccountApi(o: {
  dir: string;
  now?: () => number;
  maxBytes?: number;
  allowedOrigins?: string[];
  clientIp: (req: any) => string;
  originAllowed: (origin: unknown) => boolean;
  guessFails?: number;
  guessWindowMs?: number;
  guessLockMs?: number;
  registerPerMin?: number;
}): { handle(req: any, res: any, path: string): Promise<boolean> };
