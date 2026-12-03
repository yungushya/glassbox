export interface IStageStats {
  stage: number;
  entries: number;
  minutes: number;
  aiMistakes: number;
  ownerFixes: number;
  checks: number;
}

export interface IAgentStats {
  name: string;
  model: string;
  entries: number;
}

export interface IWorkflowStats {
  entries: number;
  aiMistakes: number;
  ownerFixes: number;
  checks: number;
  prompts: number;
  commits: number;
  minutes: number;
  stages: IStageStats[];
  agents: IAgentStats[];
  models: string[];
  tools: string[];
}
