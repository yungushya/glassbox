export interface IUsageTotals {
  input: number;
  output: number;
  cacheCreation: number;
  cacheRead: number;
  messages: number;
}

export interface IUsageDay extends IUsageTotals {
  date: string;
}

export interface IUsageModel extends IUsageTotals {
  model: string;
}

export interface IToolCalls {
  context7: number;
  playwright: number;
  webSearch: number;
  skills: number;
}

export interface IUsageStats {
  computedAt: string;
  clearCommands: number;
  toolCalls: IToolCalls;
  total: IUsageTotals;
  days: IUsageDay[];
  models: IUsageModel[];
}
