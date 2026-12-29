import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import ToolWorkspace from '@/components/workspace/ToolWorkspace';
import ToolActionBar from '@/components/workspace/ToolActionBar';
import ToolKpiBar from '@/components/workspace/ToolKpiBar';
import { VerticalIcon } from '@/components/discovery/VerticalIcon';
import { Badge } from '@/components/ui/Badge';
import { TOOLS } from '@/config/tools';
import { VERTICAL_MAP } from '@/config/verticals';
import { ArrowLeft, ArrowRight, ShieldCheck, ChevronRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) return { title: 'Tool Not Found' };

  const title = `${tool.name} — Zero-Egress Browser-Local Tool`;
  const description = `${tool.description}. Enforced by strict browser CSP (connect-src 'self') via ${tool.tech} with 0 bytes uploaded.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/tools/${tool.slug}`,
    },
    openGraph: {
      title: `${tool.name} | QuickTools Vault`,
      description,
      url: `/tools/${tool.slug}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${tool.name} | QuickTools Vault`,
      description,
    },
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) notFound();

  const nonce = (await headers()).get('x-nonce') ?? undefined;

  const relatedTools = TOOLS.filter(
    (t) => t.category === tool.category && t.slug !== tool.slug
  ).slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    description: tool.description,
    applicationCategory: tool.category,
    operatingSystem: 'Any (Browser-based)',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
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

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-6 py-8 sm:py-10 space-y-6">
        <nav className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5 min-w-0">
            <Link
              href="/#tools"
              className="inline-flex items-center gap-1 hover:text-foreground transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Tools
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50 shrink-0" />
            <span className="truncate text-muted-foreground">{tool.category}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="success">
              <ShieldCheck className="w-3 h-3" /> Local Only
            </Badge>
            <span className="text-[11px] font-mono text-muted-foreground">
              #{String(tool.id).padStart(3, '0')}
            </span>
          </div>
        </nav>

        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2 border-b border-border/80">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {tool.name}
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl">{tool.description}</p>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {tool.verticals.map((vSlug) => {
                const v = VERTICAL_MAP[vSlug];
                return (
                  <Link key={v.slug} href={`/categories/${v.slug}`}>
                    <Badge
                      variant="outline"
                      className={`hover:opacity-85 transition cursor-pointer ${v.pillClass}`}
                    >
                      <VerticalIcon iconName={v.iconName} className="w-3 h-3" />
                      {v.shortName}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          </div>
          <ToolActionBar
            slug={tool.slug}
            name={tool.name}
            category={tool.category}
            description={tool.description}
            tech={tool.tech}
          />
        </header>

        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-8 shadow-sm">
          <ToolWorkspace tool={tool} />
        </div>

        <ToolKpiBar
          slug={tool.slug}
          name={tool.name}
          description={tool.description}
          tech={tool.tech}
        />

        <section className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 dark:bg-emerald-500/5 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Zero-External-Egress Route Isolation Active</span>
          </div>
          <span className="text-muted-foreground font-mono text-[11px]">
            CSP: connect-src &apos;self&apos; · frame-src &apos;none&apos; · 0 external trackers
          </span>
        </section>

        <section className="pt-4 border-t border-border/80 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            More in {tool.category}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {relatedTools.map((rel) => (
              <Link
                key={rel.slug}
                href={`/tools/${rel.slug}`}
                className="group rounded-xl border border-border bg-surface hover:bg-surface-hover hover:border-border-strong p-4 flex flex-col justify-between gap-3 transition"
              >
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                    {rel.name}
                  </div>
                  <p className="text-[11px] text-muted-foreground line-clamp-2">{rel.description}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                  Open <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}