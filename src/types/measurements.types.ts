export interface ILighthouseScores {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
}

export interface ILighthouseRow {
  path: string;
  mode: string;
  scores: ILighthouseScores;
}

export interface IBundleRoute {
  path: string;
  files: number;
  gzipKb: number;
}

export interface IMeasurements {
  lighthouse: {
    measuredAt: string;
    url: string;
    tool: string;
    runs: number;
    rows: ILighthouseRow[];
  };
  bundle: {
    measuredAt: string;
    baseGzipKb: number;
    routes: IBundleRoute[];
    rechartsChunkGzipKb: number;
    rechartsChunkKb: number;
  };
}
