export type TReviewValue = 'accepted' | 'fixed-after-review' | 'rewritten';

export type TAuthor = 'ai' | 'human' | 'mixed';

export type TAnnotationStatus = 'accepted' | 'fixed' | 'rewritten';

export interface IWorklogAgent {
  name: string;
  model: string;
}

export interface IWorklogEntry {
  id: string;
  stage: number;
  blockIds: string[];
  title: string;
  shortTitle: string;
  author: TAuthor;
  review: TReviewValue;
  startedAt: string;
  endedAt: string;
  commits: string[];
  agents: IWorklogAgent[];
  prompts: string[];
  promptShort: string | null;
  aiMistakes: string[];
  ownerFixes: string[];
  checks: string[];
  tools: string[];
  tokens: number | null;
}

export interface IAnnotation {
  blockId: string;
  entryId: string;
  title: string;
  author: TAuthor;
  status: TAnnotationStatus;
  startedAt: string;
  endedAt: string;
  prompt: string | null;
  promptShort: string | null;
  aiMistakes: string[];
  ownerFixes: string[];
  checks: string[];
}

export interface IBlockRect {
  id: string;
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface ILayoutItem {
  id: string;
  blockTop: number;
  blockHeight: number;
  height: number;
}

export interface ILayoutOptions {
  gap: number;
  minTop?: number;
  maxBottom?: number;
  attachOffset?: number;
  obstacles?: ISpan[];
}

export interface ISpan {
  top: number;
  bottom: number;
}

export interface ILayoutResult {
  id: string;
  top: number;
  cardAnchorY: number;
  blockAnchorY: number;
}

export type TFrameStatus = TAnnotationStatus | 'none';

export interface IGlassTokens {
  frameInset: number;
  frameRadius: number;
  gutter: number;
  cardWidth: number;
  headerHeight: number;
}

export interface IBlocksMeasure {
  items: IBlockRect[];
  tokens: IGlassTokens;
  width: number;
  height: number;
  contentBottom: number;
  viewportHeight: number;
  obstacles: IRect[];
}

export interface IOverlayBlock {
  id: string;
  number: number;
  rect: IBlockRect;
  status: TFrameStatus;
}

export interface ILeaderInput {
  rect: IRect;
  cardLeft: number;
  cardAnchorY: number;
  gap: number;
  attachOffset: number;
}

export interface ILeaderPath {
  startX: number;
  startY: number;
  bendX: number;
  endX: number;
  endY: number;
}

export interface IRect {
  top: number;
  left: number;
  width: number;
  height: number;
}
