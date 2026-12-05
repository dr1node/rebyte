import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import ToolDetailClient from '../../../../components/ToolDetailClient';
import ToolStructuredData from '../../../../components/ToolStructuredData';
import { getLocaleAlternates } from '../../../../lib/localeRouting';
import { getToolSeoMetadata } from '../../../../lib/toolSeoMetadata';
import { tools } from '../../../../lib/tools';

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const tool = tools.find((item) => item.slug === params.slug);
  if (!tool) return { title: 'Tool not found', description: 'Requested tool is not available.' };
  const alternates = getLocaleAlternates(`/id/tools/${tool.slug}`, 'id');
  return {
    ...getToolSeoMetadata(tool, 'id', alternates.canonical),
    alternates,
  };
}

export default function LocalizedToolDetailPage({ params }: Props) {
  if (params.slug === 'sha-256-generator') redirect('/id/tools/hash-generator');
  if (!tools.some((tool) => tool.slug === params.slug)) notFound();
  return (
    <>
      <ToolStructuredData slug={params.slug} language="id" />
      <ToolDetailClient slug={params.slug} />
    </>
  );
}
