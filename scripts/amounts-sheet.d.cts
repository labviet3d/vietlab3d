export function build(cfg: any, lib: any[]): string
export function apply(cfg: any, csv: string): { cfg: any; applied: number; skipped: number; errors: string[] }
export function paramsOf(cfg: any): { code: string; p: any }[]
export const HEAD: string[]
export const CAP: Record<string, number>
