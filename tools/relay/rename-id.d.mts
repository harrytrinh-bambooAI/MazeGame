type Cmd = (cmds: (string | number)[][]) => Promise<unknown[]>;
export function listAccounts(cmd: Cmd, letter: string): Promise<{ id: string; name: string; level: number }[]>;
export function renameId(cmd: Cmd, from: string, to: string, o?: { apply?: boolean }): Promise<{ from: string; to: string; name: string; level: number; tokens: number; applied: boolean }>;
export function main(argv: string[], deps?: { env?: Record<string, string | undefined>; fetch?: typeof fetch; out?: (s: string) => void; err?: (s: string) => void }): Promise<number>;
