import type { Metadata } from 'next';

import {
  buildWorkflowEntryMetadata,
  listEntryParams,
  WorkflowEntryRoute
} from '@/screens';

interface IEntryPageProps {
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = listEntryParams;

export const generateMetadata = async ({
  params
}: IEntryPageProps): Promise<Metadata> => {
  const { id } = await params;

  return buildWorkflowEntryMetadata('ru', id);
};

export default async function WorkflowEntryPage({ params }: IEntryPageProps) {
  const { id } = await params;

  return <WorkflowEntryRoute id={id} />;
}
