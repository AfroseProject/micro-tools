export type ToolCategory =
  | 'Image, Media & Graphics'
  | 'PDF & Document Processing'
  | 'Developer, API & Code'
  | 'Cryptography & Security'
  | 'Financial & Calculators'
  | 'Text, Writing & SEO';

export type IndustryVertical =
  | 'education'
  | 'hospital'
  | 'business'
  | 'legal'
  | 'developer'
  | 'finance';

export type ToolEngineKind =
  | 'custom'
  | 'formula'
  | 'converter'
  | 'text-transform'
  | 'pdf-template';

export interface FormulaInputField {
  key: string;
  label: string;
  type: 'number' | 'select';
  defaultValue: number | string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: Array<{ label: string; value: number | string }>;
}

export interface FormulaOutputField {
  key: string;
  label: string;
  formula: string;
  unit?: string;
  decimals?: number;
  highlight?: boolean;
}

export interface FormulaToolSpec {
  kind: 'formula';
  disclaimer?: string;
  inputs: FormulaInputField[];
  outputs: FormulaOutputField[];
  formulaNotes?: string;
}

export interface ConverterUnitSpec {
  id: string;
  label: string;
  symbol: string;
  toBaseFactor: number;
  toBaseOffset?: number;
}

export interface ConverterToolSpec {
  kind: 'converter';
  disclaimer?: string;
  defaultFrom: string;
  defaultTo: string;
  defaultValue: number;
  units: ConverterUnitSpec[];
}

export interface TextTransformFieldSpec {
  key: string;
  label: string;
  placeholder?: string;
  defaultValue?: string;
  multiline?: boolean;
  options?: string[];
}

export interface TextTransformToolSpec {
  kind: 'text-transform';
  disclaimer?: string;
  mode: 'template' | 'citation' | 'line-ops' | 'checklist';
  fields?: TextTransformFieldSpec[];
  template?: string;
  downloadFilename?: string;
  downloadExt?: 'txt' | 'md' | 'csv' | 'json';
}

export interface PdfTemplateFieldSpec {
  key: string;
  label: string;
  placeholder?: string;
  defaultValue?: string;
  multiline?: boolean;
  section?: string;
}

export interface PdfTemplateToolSpec {
  kind: 'pdf-template';
  disclaimer?: string;
  documentTitle: string;
  subtitle?: string;
  filename: string;
  fields: PdfTemplateFieldSpec[];
  footerNote?: string;
}

export type DeclarativeToolSpec =
  | FormulaToolSpec
  | ConverterToolSpec
  | TextTransformToolSpec
  | PdfTemplateToolSpec;

export interface MicroTool {
  id: number;
  slug: string;
  name: string;
  category: ToolCategory;
  tech: string;
  description: string;
  verticals: IndustryVertical[];
  batch: number;
  engineKind?: ToolEngineKind;
}

export const CATEGORIES: ToolCategory[] = [
  'Image, Media & Graphics',
  'PDF & Document Processing',
  'Developer, API & Code',
  'Cryptography & Security',
  'Financial & Calculators',
  'Text, Writing & SEO',
];

export const INDUSTRY_VERTICALS: IndustryVertical[] = [
  'education',
  'hospital',
  'business',
  'legal',
  'developer',
  'finance',
];
