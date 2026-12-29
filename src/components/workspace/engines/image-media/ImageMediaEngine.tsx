'use client';

import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import ToolLoadingFallback from '../ToolLoadingFallback';

const IMAGE_MEDIA_TOOL_COMPONENTS: Record<string, ComponentType> = {
  'jpg-png-to-webp-converter': dynamic(() => import('./tools/JpgPngToWebpConverter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'svg-optimizer-cleaner': dynamic(() => import('./tools/SvgOptimizerCleaner'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'image-background-remover': dynamic(() => import('./tools/ImageBackgroundRemover'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'client-side-image-compressor': dynamic(() => import('./tools/ClientSideImageCompressor'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'favicon-app-icon-generator': dynamic(() => import('./tools/FaviconAppIconGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'css-glassmorphism-neumorphism-builder': dynamic(
    () => import('./tools/CssGlassmorphismNeumorphismBuilder'),
    { ssr: false, loading: () => <ToolLoadingFallback /> }
  ),
  'exif-data-remover-viewer': dynamic(() => import('./tools/ExifDataRemoverViewer'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'color-palette-generator': dynamic(() => import('./tools/ColorPaletteGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'image-watermark-adder': dynamic(() => import('./tools/ImageWatermarkAdder'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'image-resizer-crop-tool': dynamic(() => import('./tools/ImageResizerCropTool'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'animated-gif-to-mp4-converter': dynamic(() => import('./tools/AnimatedGifToMp4Converter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'screen-recorder-canvas-grabber': dynamic(() => import('./tools/ScreenRecorderCanvasGrabber'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'ascii-art-generator': dynamic(() => import('./tools/AsciiArtGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'css-mesh-gradient-generator': dynamic(() => import('./tools/CssMeshGradientGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'sprite-sheet-splitter-generator': dynamic(
    () => import('./tools/SpriteSheetSplitterGenerator'),
    { ssr: false, loading: () => <ToolLoadingFallback /> }
  ),
  'meme-generator-text-overlay': dynamic(() => import('./tools/MemeGeneratorTextOverlay'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'blur-censor-image-regions': dynamic(() => import('./tools/BlurCensorImageRegions'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'webp-to-png-jpg-converter': dynamic(() => import('./tools/WebpToPngJpgConverter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'base64-image-converter': dynamic(() => import('./tools/Base64ImageConverter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'svg-to-png-pdf-exporter': dynamic(() => import('./tools/SvgToPngPdfExporter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
};

export default function ImageMediaEngine({ slug }: { slug: string }) {
  const ToolComponent =
    IMAGE_MEDIA_TOOL_COMPONENTS[slug] ?? IMAGE_MEDIA_TOOL_COMPONENTS['svg-to-png-pdf-exporter'];
  return <ToolComponent />;
}
