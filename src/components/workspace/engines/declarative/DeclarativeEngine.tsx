'use client';

import { getDeclarativeSpec } from '@/config/tools';
import FormulaEngine from './FormulaEngine';
import UnitConverterEngine from './UnitConverterEngine';
import TextTransformEngine from './TextTransformEngine';
import PdfTemplateEngine from './PdfTemplateEngine';
import { Card } from '@/components/ui/Card';

export default function DeclarativeEngine({
  slug,
  toolName,
}: {
  slug: string;
  toolName: string;
}) {
  const spec = getDeclarativeSpec(slug);

  if (!spec) {
    return (
      <Card className="p-6 text-center text-xs text-muted-foreground">
        No declarative specification registered for <code className="font-mono">{slug}</code>.
      </Card>
    );
  }

  switch (spec.kind) {
    case 'formula':
      return <FormulaEngine toolName={toolName} spec={spec} />;
    case 'converter':
      return <UnitConverterEngine spec={spec} />;
    case 'text-transform':
      return <TextTransformEngine slug={slug} spec={spec} />;
    case 'pdf-template':
      return <PdfTemplateEngine spec={spec} />;
  }
}
