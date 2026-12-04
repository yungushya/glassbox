import type { Metadata } from 'next';

import { buildWorkflowMetadata, WorkflowRoute } from '@/screens';

export const generateMetadata = (): Promise<Metadata> =>
  buildWorkflowMetadata('ru');

export default function WorkflowPage() {
  return <WorkflowRoute />;
}
