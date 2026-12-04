import type { Metadata } from 'next';

import { buildWorkflowMetadata, WorkflowRoute } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildWorkflowMetadata('en');

export default function WorkflowPage() {
  return <WorkflowRoute />;
}
