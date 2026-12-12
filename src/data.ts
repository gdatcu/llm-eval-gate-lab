import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { GoldenCase, KbPassage } from './types';

export const DATA_DIR = fileURLToPath(new URL('../data/', import.meta.url));

function readJson<T>(fileName: string): T {
  return JSON.parse(readFileSync(join(DATA_DIR, fileName), 'utf8')) as T;
}

export function loadGolden(): GoldenCase[] {
  return readJson<GoldenCase[]>('golden.json');
}

export function loadKb(): KbPassage[] {
  return readJson<KbPassage[]>('kb.json');
}

export function loadResponses(model: string): Record<string, string | string[]> {
  return readJson<Record<string, string | string[]>>(`responses.${model}.json`);
}
