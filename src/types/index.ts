/**
 * Core type definitions for Dispatch01
 */

/**
 * Base message interface that all messages must implement
 */
export interface Message<T = unknown> {
  id: string;
  type: string;
  payload: T;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

/**
 * Handler function type
 */
export type HandlerFunction<T = unknown, R = void> = (
  message: Message<T>
) => R | Promise<R>;

/**
 * Handler configuration options
 */
export interface HandlerOptions {
  priority?: number;
  async?: boolean;
  retryAttempts?: number;
  timeout?: number;
}

/**
 * Handler registration interface
 */
export interface Handler<T = unknown, R = void> {
  messageType: string;
  handler: HandlerFunction<T, R>;
  options?: HandlerOptions;
}

/**
 * Dispatcher configuration
 */
export interface DispatcherConfig {
  maxQueueSize?: number;
  enableMetrics?: boolean;
  defaultTimeout?: number;
  logLevel?: 'debug' | 'info' | 'warn' | 'error';
}

/**
 * Dispatch result
 */
export interface DispatchResult<R = unknown> {
  success: boolean;
  result?: R;
  error?: Error;
  handlerCount: number;
  executionTime: number;
}

/**
 * Queue item for async processing
 */
export interface QueueItem<T = unknown> {
  message: Message<T>;
  addedAt: number;
  attempts: number;
}

/**
 * Dispatcher metrics
 */
export interface DispatcherMetrics {
  totalDispatched: number;
  totalSucceeded: number;
  totalFailed: number;
  averageExecutionTime: number;
  queueSize: number;
}

/**
 * Error types
 */
export class DispatchError extends Error {
  constructor(
    message: string,
    public code: string,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'DispatchError';
  }
}

export class HandlerNotFoundError extends DispatchError {
  constructor(messageType: string) {
    super(`No handler found for message type: ${messageType}`, 'HANDLER_NOT_FOUND');
    this.name = 'HandlerNotFoundError';
  }
}

export class HandlerTimeoutError extends DispatchError {
  constructor(messageType: string, timeout: number) {
    super(
      `Handler for message type '${messageType}' timed out after ${timeout}ms`,
      'HANDLER_TIMEOUT'
    );
    this.name = 'HandlerTimeoutError';
  }
}

export class QueueFullError extends DispatchError {
  constructor(maxSize: number) {
    super(`Queue is full. Maximum size: ${maxSize}`, 'QUEUE_FULL');
    this.name = 'QueueFullError';
  }
}
