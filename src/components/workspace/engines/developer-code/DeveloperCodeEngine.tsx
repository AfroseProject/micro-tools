'use client';

import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import ToolLoadingFallback from '../ToolLoadingFallback';

const DEV_CODE_TOOL_COMPONENTS: Record<string, ComponentType> = {
  'json-formatter-validator': dynamic(() => import('./tools/JsonFormatterValidator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'jwt-decoder': dynamic(() => import('./tools/JwtDecoder'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'regex-tester': dynamic(() => import('./tools/RegexTester'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'base64-encoder-decoder': dynamic(() => import('./tools/Base64EncoderDecoder'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'url-encoder-decoder': dynamic(() => import('./tools/UrlEncoderDecoder'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'html-css-js-beautifier': dynamic(() => import('./tools/HtmlCssJsBeautifier'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'sql-query-formatter': dynamic(() => import('./tools/SqlQueryFormatter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'curl-converter': dynamic(() => import('./tools/CurlConverter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'uuid-ulid-generator': dynamic(() => import('./tools/UuidUlidGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'json-csv-converter': dynamic(() => import('./tools/JsonCsvConverter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'json-to-typescript': dynamic(() => import('./tools/JsonToTypeScript'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'crontab-generator': dynamic(() => import('./tools/CrontabGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'htaccess-nginx-builder': dynamic(() => import('./tools/HtaccessNginxBuilder'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'graphql-prettifier': dynamic(() => import('./tools/GraphqlPrettifier'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'css-flexbox-grid-playground': dynamic(() => import('./tools/CssFlexboxGridPlayground'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'js-keycode-finder': dynamic(() => import('./tools/JsKeycodeFinder'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'diff-checker': dynamic(() => import('./tools/DiffChecker'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'git-command-generator': dynamic(() => import('./tools/GitCommandGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'chmod-calculator': dynamic(() => import('./tools/ChmodCalculator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'ip-subnet-cidr-calculator': dynamic(() => import('./tools/IpSubnetCidrCalculator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'css-box-shadow-visualizer': dynamic(() => import('./tools/CssBoxShadowVisualizer'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'xml-to-json-converter': dynamic(() => import('./tools/XmlToJsonConverter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'yaml-json-converter': dynamic(() => import('./tools/YamlJsonConverter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'js-obfuscator-deobfuscator': dynamic(() => import('./tools/JsObfuscatorDeobfuscator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'markdown-live-editor': dynamic(() => import('./tools/MarkdownLiveEditor'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
};

export default function DeveloperCodeEngine({ slug }: { slug: string }) {
  const ToolComponent =
    DEV_CODE_TOOL_COMPONENTS[slug] ?? DEV_CODE_TOOL_COMPONENTS['markdown-live-editor'];
  return <ToolComponent />;
}
