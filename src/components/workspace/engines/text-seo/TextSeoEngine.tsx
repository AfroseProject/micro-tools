'use client';

import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import ToolLoadingFallback from '../ToolLoadingFallback';

const TEXT_SEO_TOOL_COMPONENTS: Record<string, ComponentType> = {
  'word-character-counter': dynamic(() => import('./tools/WordCharacterCounter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'case-converter': dynamic(() => import('./tools/CaseConverter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'lorem-ipsum-generator': dynamic(() => import('./tools/LoremIpsumGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'meta-tag-opengraph-previewer': dynamic(
    () => import('./tools/MetaTagOpenGraphPreviewer'),
    { ssr: false, loading: () => <ToolLoadingFallback /> }
  ),
  'slug-permalink-generator': dynamic(() => import('./tools/SlugPermalinkGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'duplicate-line-remover': dynamic(() => import('./tools/DuplicateLineRemover'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'text-to-speech-reader': dynamic(() => import('./tools/TextToSpeechReader'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'speech-to-text-dictation': dynamic(() => import('./tools/SpeechToTextDictation'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'email-extractor': dynamic(() => import('./tools/EmailExtractor'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'url-domain-extractor': dynamic(() => import('./tools/UrlDomainExtractor'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'robots-txt-generator': dynamic(() => import('./tools/RobotsTxtGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'xml-sitemap-builder': dynamic(() => import('./tools/XmlSitemapBuilder'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'qr-code-generator': dynamic(() => import('./tools/QrCodeGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'qr-code-reader': dynamic(() => import('./tools/QrCodeReader'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'barcode-generator': dynamic(() => import('./tools/BarcodeGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
};

export default function TextSeoEngine({ slug }: { slug: string }) {
  const ToolComponent =
    TEXT_SEO_TOOL_COMPONENTS[slug] ?? TEXT_SEO_TOOL_COMPONENTS['barcode-generator'];
  return <ToolComponent />;
}
