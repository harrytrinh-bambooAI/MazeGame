export function makeOriginAllowed(env?: Record<string, string | undefined>): (origin: unknown, req?: any) => boolean;
export function vercelClientIp(req: any): string;
export function makeHandler(withId: boolean, deps?: { env?: Record<string, string | undefined>; fetch?: typeof fetch; store?: import('../../tools/relay/accounts-store.mjs').AccountStore; now?: () => number }): (req: any, res: any) => Promise<void>;
export function limitsFromEnv(env?: Record<string, string | undefined>): { maxAccounts?: number; maxTotalBytes?: number; registerPerMin?: number; registerPerHour?: number };
