import type { IAnnotation, IOverlayBlock, TFrameStatus } from './glass.types';

export interface IGroupBlock {
  id: string;
  top: number;
}

export interface IAnnotationGroup {
  id: string;
  number: number;
  annotation: IAnnotation | null;
  blockIds: string[];
}

export interface IOverlayGroup extends IAnnotationGroup {
  blocks: IOverlayBlock[];
  topBlock: IOverlayBlock;
  status: TFrameStatus;
  noteId: string;
}
