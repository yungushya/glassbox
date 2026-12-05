import type { TMessagePath } from '@/types/intl';

export const AI_MODELS = [
  {
    id: 'claude-sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    role: 'workflow.tools.models.sonnet'
  },
  {
    id: 'claude-opus-5-5',
    name: 'Claude Opus 5.5',
    role: 'workflow.tools.models.opus'
  }
] as const satisfies readonly {
  id: string;
  name: string;
  role: TMessagePath;
}[];

export const DEV_ENVIRONMENTS = [
  {
    id: 'claudeCode',
    name: 'Claude Code (VS Code)',
    role: 'workflow.tools.environments.claudeCode',
    marker: 'Claude Code в VS Code'
  }
] as const satisfies readonly {
  id: string;
  name: string;
  role: TMessagePath;
  marker: string;
}[];

export const INTEGRATIONS_USED = [
  {
    id: 'context7',
    kind: 'mcp',
    name: 'Context7',
    purpose: 'workflow.integrations.items.context7',
    marker: 'Context7',
    config: 'context7'
  },
  {
    id: 'playwright',
    kind: 'mcp',
    name: 'Playwright MCP',
    purpose: 'workflow.integrations.items.playwright',
    marker: 'Playwright MCP',
    config: 'playwright'
  },
  {
    id: 'webSearch',
    kind: 'builtin',
    name: 'WebSearch',
    purpose: 'workflow.integrations.items.webSearch',
    marker: 'WebSearch',
    config: null
  }
] as const satisfies readonly {
  id: string;
  kind: 'mcp' | 'builtin';
  name: string;
  purpose: TMessagePath;
  marker: string;
  config: string | null;
}[];

export const UNUSED_INTEGRATIONS = [
  'workflow.integrations.unused.skills',
  'workflow.integrations.unused.plugins',
  'workflow.integrations.unused.connectors'
] as const satisfies readonly TMessagePath[];
