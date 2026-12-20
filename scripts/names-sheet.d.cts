export const HEAD: string[]
export function build(names: Record<string, { name: string; sources: string[]; reviewed: boolean }>): string
export function apply(names: Record<string, { name: string; sources: string[]; reviewed: boolean }>, csv: string): { names: Record<string, { name: string; sources: string[]; reviewed: boolean }>; applied: number; skipped: number; errors: string[] }
