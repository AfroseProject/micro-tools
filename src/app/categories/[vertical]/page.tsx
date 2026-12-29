import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import VerticalCatalogView from '@/components/discovery/VerticalCatalogView';
import { VerticalIcon } from '@/components/discovery/VerticalIcon';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { getToolsByVertical, getVerticalCounts } from '@/config/tools';
import { VERTICALS, getVerticalMeta } from '@/config/verticals';
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ vertical: string }>;
}): Promise<Metadata> {
  const { vertical } = await params;
  const meta = getVerticalMeta(vertical);
  if (!meta) return { title: 'Industry Not Found' };

  const count = getToolsByVertical(meta.slug).length;
  const title = `${meta.name} Tools (${count} Browser-Local Utilities)`;
  const description = `${meta.description} Every tool runs 100% locally in your browser with 0 bytes uploaded.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/categories/${meta.slug}`,
    },
    openGraph: {
      title: `${meta.name} | QuickTools Vault`,
      description,
      url: `/categories/${meta.slug}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${meta.name} | QuickTools Vault`,
      description,
    },
  };
}

export default async function VerticalCategoryPage({
  params,
}: {
  params: Promise<{ vertical: string }>;
}) {
  const { vertical } = await params;
  const meta = getVerticalMeta(vertical);
  if (!meta) notFound();

  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const tools = getToolsByVertical(meta.slug);
  const counts = getVerticalCounts();
  const otherVerticals = VERTICALS.filter((v) => v.slug !== meta.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${meta.name} — QuickTools Vault`,
    description: meta.description,
    numberOfItems: tools.length,
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />

      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1 hover:text-foreground transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50 shrink-0" aria-hidden="true" />
            <Link href="/#industries" className="hover:text-foreground transition shrink-0">
              Industries
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50 shrink-0" aria-hidden="true" />
            <span className="truncate font-medium text-foreground">{meta.name}</span>
          </div>

          <Badge variant="success">
            <ShieldCheck className="w-3 h-3" aria-hidden="true" />
            0 Bytes Uploaded
          </Badge>
        </nav>

        {/* Industry Hero Card */}
        <Card className={`p-6 sm:p-8 space-y-5 ${meta.cardBg} ${meta.cardBorder}`}>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl border shrink-0 shadow-2xs ${meta.iconBox}`}
              >
                <VerticalIcon iconName={meta.iconName} className={`w-6 h-6 ${meta.iconColor}`} />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                    {meta.name}
                  </h1>
                  <Badge variant="outline" className={`font-mono tabular-nums ${meta.pillClass}`}>
                    {tools.length} Tools
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">
                  {meta.description}
                </p>
              </div>
            </div>
          </div>

          {/* Zero-Egress Compliance Banner */}
          <div className="rounded-xl border border-emerald-500/25 bg-surface/85 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="inline-flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{meta.complianceBadge}</span>
            </div>
            <Link
              href="/intranet"
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              Self-Host on Intranet <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </Link>
          </div>
        </Card>

        {/* Interactive Client Filter + Tool Grid */}
        <VerticalCatalogView vertical={meta} tools={tools} />

        {/* Quick Switch Strip for Other 5 Industry Verticals */}
        <section aria-label="Explore other industries" className="pt-6 border-t border-border/80 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Switch Industry Vertical
            </h2>
            <Link
              href="/#tools"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View all 100 tools <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {otherVerticals.map((other) => (
              <Link
                key={other.slug}
                href={`/categories/${other.slug}`}
                className={`group rounded-xl border border-border bg-surface p-3.5 shadow-2xs hover:shadow-sm transition flex items-center justify-between gap-2 ${other.cardHoverBorder}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border shrink-0 ${other.iconBox}`}
                  >
                    <VerticalIcon iconName={other.iconName} className={`w-4 h-4 ${other.iconColor}`} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                      {other.shortName}
                    </div>
                    <div className="text-[11px] font-mono text-muted-foreground tabular-nums">
                      {counts[other.slug]} tools
                    </div>
                  </div>
                </div>
                <ArrowRight
                  className="w-3.5 h-3.5 text-muted-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shrink-0 transition"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
