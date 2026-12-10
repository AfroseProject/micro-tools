import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import ToolWorkspace from '@/components/tools/ToolWorkspace';
import ToolActionBar from '@/components/tools/ToolActionBar';
import ToolKpiBar from '@/components/tools/ToolKpiBar';
import { TOOLS } from '@/config/tools';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';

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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/#tools"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to All Tools
          </Link>
          <span className="text-xs font-mono text-slate-500">
            #{String(tool.id).padStart(3, '0')} • {tool.category}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-white">{tool.name}</h1>
            <p className="text-sm text-slate-400">{tool.description}</p>
          </div>
          <ToolActionBar
            slug={tool.slug}
            name={tool.name}
            category={tool.category}
            description={tool.description}
            tech={tool.tech}
          />
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          <ToolWorkspace tool={tool} />
        </div>

        <ToolKpiBar
          slug={tool.slug}
          name={tool.name}
          description={tool.description}
          tech={tool.tech}
        />

        <section className="bg-emerald-950/20 border border-emerald-500/25 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="inline-flex items-center gap-2 text-emerald-300 font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Zero-External-Egress Route Isolation Active</span>
          </div>
          <span className="text-slate-400 font-mono text-[11px]">
            CSP: connect-src &apos;self&apos; • No third-party scripts, embeds, or external trackers
          </span>
        </section>

        <section className="pt-6 border-t border-slate-800/80 space-y-4">
          <h2 className="text-sm font-bold text-slate-300">More in {tool.category}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {relatedTools.map((rel) => (
              <Link
                key={rel.slug}
                href={`/tools/${rel.slug}`}
                className="group bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-4 flex flex-col justify-between gap-3 transition"
              >
                <div className="space-y-1">
                  <div className="text-xs font-bold text-white group-hover:text-indigo-300 transition">
                    {rel.name}
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{rel.description}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-indigo-400 font-semibold">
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