'use client';

import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import ToolLoadingFallback from '../ToolLoadingFallback';

const PDF_TOOL_COMPONENTS: Record<string, ComponentType> = {
  'pdf-merger': dynamic(() => import('./tools/PdfMerger'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'pdf-splitter-page-extractor': dynamic(() => import('./tools/PdfSplitterExtractor'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'pdf-page-reorder-rotator': dynamic(() => import('./tools/PdfPageReorderRotator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'pdf-watermark-stamp-adder': dynamic(() => import('./tools/PdfWatermarkStampAdder'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'pdf-page-numberer': dynamic(() => import('./tools/PdfPageNumberer'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'pdf-to-images': dynamic(() => import('./tools/PdfToImages'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'images-to-pdf-creator': dynamic(() => import('./tools/ImagesToPdfCreator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'pdf-password-protector': dynamic(() => import('./tools/PdfPasswordProtector'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'pdf-metadata-editor': dynamic(() => import('./tools/PdfMetadataEditor'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'markdown-to-pdf-exporter': dynamic(() => import('./tools/MarkdownToPdfExporter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'txt-csv-to-pdf-generator': dynamic(() => import('./tools/TxtCsvToPdfGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'pdf-redactor': dynamic(() => import('./tools/PdfRedactor'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'extract-text-from-pdf': dynamic(() => import('./tools/ExtractTextFromPdf'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'invoices-receipt-generator': dynamic(() => import('./tools/InvoicesReceiptGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'certificates-generator-bulk': dynamic(() => import('./tools/CertificatesGeneratorBulk'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
};

export default function PdfDocumentsEngine({ slug }: { slug: string }) {
  const ToolComponent =
    PDF_TOOL_COMPONENTS[slug] ?? PDF_TOOL_COMPONENTS['certificates-generator-bulk'];
  return <ToolComponent />;
}
