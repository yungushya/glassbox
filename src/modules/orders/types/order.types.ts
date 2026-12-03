import type { ORDER_ERROR_CODES, ORDER_TOPICS } from '../constants/form';

export type TOrderTopic = (typeof ORDER_TOPICS)[number];

export type TOrderErrorCode = (typeof ORDER_ERROR_CODES)[number];
