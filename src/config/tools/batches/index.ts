import type { DeclarativeToolSpec, MicroTool } from '../types';

// Future incremental +100 batches plug in here without touching the 6 Batch 100 files:
//   import { BATCH_0200_TOOLS, BATCH_0200_SPECS } from './batch-0200';
//   ...
//   import { BATCH_1000_TOOLS, BATCH_1000_SPECS } from './batch-1000';

export const BATCH_TOOLS: MicroTool[] = [];

export const DECLARATIVE_SPECS: Record<string, DeclarativeToolSpec> = {};

export function getDeclarativeSpec(slug: string): DeclarativeToolSpec | undefined {
  return Object.prototype.hasOwnProperty.call(DECLARATIVE_SPECS, slug)
    ? DECLARATIVE_SPECS[slug]
    : undefined;
}
