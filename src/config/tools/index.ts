export {
  CATEGORIES,
  INDUSTRY_VERTICALS,
  type IndustryVertical,
  type MicroTool,
  type ToolCategory,
  type ToolEngineKind,
  type FormulaInputField,
  type FormulaOutputField,
  type FormulaToolSpec,
  type ConverterUnitSpec,
  type ConverterToolSpec,
  type TextTransformFieldSpec,
  type TextTransformToolSpec,
  type PdfTemplateFieldSpec,
  type PdfTemplateToolSpec,
  type DeclarativeToolSpec,
} from './types';
export { IMAGE_MEDIA_TOOLS } from './image-media';
export { PDF_DOCUMENTS_TOOLS } from './pdf-documents';
export { DEVELOPER_CODE_TOOLS } from './developer-code';
export { CRYPTO_SECURITY_TOOLS } from './crypto-security';
export { FINANCIAL_TOOLS } from './financial';
export { TEXT_SEO_TOOLS } from './text-seo';
export { BATCH_TOOLS, DECLARATIVE_SPECS, getDeclarativeSpec } from './batches';

import {
  INDUSTRY_VERTICALS,
  type IndustryVertical,
  type MicroTool,
} from './types';
import { IMAGE_MEDIA_TOOLS } from './image-media';
import { PDF_DOCUMENTS_TOOLS } from './pdf-documents';
import { DEVELOPER_CODE_TOOLS } from './developer-code';
import { CRYPTO_SECURITY_TOOLS } from './crypto-security';
import { FINANCIAL_TOOLS } from './financial';
import { TEXT_SEO_TOOLS } from './text-seo';
import { BATCH_TOOLS } from './batches';

export const TOOLS: MicroTool[] = [
  ...IMAGE_MEDIA_TOOLS,
  ...PDF_DOCUMENTS_TOOLS,
  ...DEVELOPER_CODE_TOOLS,
  ...CRYPTO_SECURITY_TOOLS,
  ...FINANCIAL_TOOLS,
  ...TEXT_SEO_TOOLS,
  ...BATCH_TOOLS,
];

// Pre-indexed maps for O(1) lookup as catalog scales toward 1,000 tools
export const TOOL_MAP: Record<string, MicroTool> = {};

const TOOLS_BY_VERTICAL: Record<IndustryVertical, MicroTool[]> = {
  education: [],
  hospital: [],
  business: [],
  legal: [],
  developer: [],
  finance: [],
};

const TOOLS_BY_BATCH = new Map<number, MicroTool[]>();

for (const tool of TOOLS) {
  TOOL_MAP[tool.slug] = tool;
  for (const v of tool.verticals) {
    TOOLS_BY_VERTICAL[v].push(tool);
  }
  const bucket = TOOLS_BY_BATCH.get(tool.batch);
  if (bucket) {
    bucket.push(tool);
  } else {
    TOOLS_BY_BATCH.set(tool.batch, [tool]);
  }
}

const VERTICAL_COUNTS: Record<IndustryVertical, number> = INDUSTRY_VERTICALS.reduce(
  (acc, vertical) => {
    acc[vertical] = TOOLS_BY_VERTICAL[vertical].length;
    return acc;
  },
  {} as Record<IndustryVertical, number>
);

export function getToolBySlug(slug: string): MicroTool | undefined {
  return Object.prototype.hasOwnProperty.call(TOOL_MAP, slug) ? TOOL_MAP[slug] : undefined;
}

export function getToolsByVertical(vertical: IndustryVertical): MicroTool[] {
  return TOOLS_BY_VERTICAL[vertical];
}

export function getVerticalCounts(): Record<IndustryVertical, number> {
  return { ...VERTICAL_COUNTS };
}

export function getToolsByBatch(batch: number): MicroTool[] {
  return TOOLS_BY_BATCH.get(batch) ?? [];
}
