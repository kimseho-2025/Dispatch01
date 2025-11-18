import {
  Message,
  Handler,
  HandlerFunction,
  HandlerOptions,
  DispatcherConfig,
  DispatchResult,
  QueueItem,
  DispatcherMetrics,
  HandlerNotFoundError,
  HandlerTimeoutError,
  QueueFullError,
} from '../types';
import { Logger } from '../utils/Logger';

/**
 * Main Dispatcher class for routing messages to appropriate handlers
 */
export class Dispatcher {
  private handlers: Map<string, Handler[]> = new Map();
  private queue: QueueItem[] = [];
  private metrics: DispatcherMetrics = {
    totalDispatched: 0,
    totalSucceeded: 0,
    totalFailed: 0,
    averageExecutionTime: 0,
    queueSize: 0,
  };
  private config: Required<DispatcherConfig>;
  private logger: Logger;
  private totalExecutionTime = 0;

  constructor(config: DispatcherConfig = {}) {
    this.config = {
      maxQueueSize: config.maxQueueSize ?? 1000,
      enableMetrics: config.enableMetrics ?? true,
      defaultTimeout: config.defaultTimeout ?? 5000,
      logLevel: config.logLevel ?? 'info',
    };
    this.logger = new Logger(this.config.logLevel);
  }

  /**
   * Register a handler for a specific message type
   */
  public registerHandler<T = unknown, R = void>(
    messageType: string,
    handler: HandlerFunction<T, R>,
    options?: HandlerOptions
  ): void {
    this.logger.debug(`Registering handler for message type: ${messageType}`);

    const handlerConfig: Handler<T, R> = {
      messageType,
      handler,
      options,
    };

    const existingHandlers = this.handlers.get(messageType) || [];
    existingHandlers.push(handlerConfig as Handler);

    // Sort by priority (higher priority first)
    existingHandlers.sort((a, b) => {
      const priorityA = a.options?.priority ?? 0;
      const priorityB = b.options?.priority ?? 0;
      return priorityB - priorityA;
    });

    this.handlers.set(messageType, existingHandlers);
    this.logger.info(`Handler registered for message type: ${messageType}`);
  }

  /**
   * Unregister all handlers for a specific message type
   */
  public unregisterHandler(messageType: string): void {
    this.logger.debug(`Unregistering handlers for message type: ${messageType}`);
    this.handlers.delete(messageType);
    this.logger.info(`Handlers unregistered for message type: ${messageType}`);
  }

  /**
   * Dispatch a message to registered handlers
   */
  public async dispatch<T = unknown, R = void>(
    message: Message<T>
  ): Promise<DispatchResult<R>> {
    const startTime = Date.now();
    this.logger.debug(`Dispatching message: ${message.id} (type: ${message.type})`);

    if (this.config.enableMetrics) {
      this.metrics.totalDispatched++;
    }

    const handlers = this.handlers.get(message.type);

    if (!handlers || handlers.length === 0) {
      const error = new HandlerNotFoundError(message.type);
      this.logger.error(`No handler found for message type: ${message.type}`);

      if (this.config.enableMetrics) {
        this.metrics.totalFailed++;
      }

      return {
        success: false,
        error,
        handlerCount: 0,
        executionTime: Date.now() - startTime,
      };
    }

    try {
      const results: R[] = [];

      for (const handlerConfig of handlers) {
        const timeout = handlerConfig.options?.timeout ?? this.config.defaultTimeout;
        const result = await this.executeHandler<T, R>(
          message,
          handlerConfig as Handler<T, R>,
          timeout
        );
        results.push(result);
      }

      const executionTime = Date.now() - startTime;

      if (this.config.enableMetrics) {
        this.metrics.totalSucceeded++;
        this.totalExecutionTime += executionTime;
        this.metrics.averageExecutionTime =
          this.totalExecutionTime / this.metrics.totalDispatched;
      }

      this.logger.info(
        `Message ${message.id} dispatched successfully in ${executionTime}ms`
      );

      return {
        success: true,
        result: results[0], // Return first result for simplicity
        handlerCount: handlers.length,
        executionTime,
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;

      if (this.config.enableMetrics) {
        this.metrics.totalFailed++;
      }

      this.logger.error(`Error dispatching message ${message.id}:`, error);

      return {
        success: false,
        error: error as Error,
        handlerCount: handlers.length,
        executionTime,
      };
    }
  }

  /**
   * Execute a single handler with timeout support
   */
  private async executeHandler<T, R>(
    message: Message<T>,
    handlerConfig: Handler<T, R>,
    timeout: number
  ): Promise<R> {
    const handler = handlerConfig.handler as HandlerFunction<T, R>;

    return new Promise<R>((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new HandlerTimeoutError(message.type, timeout));
      }, timeout);

      Promise.resolve(handler(message))
        .then((result) => {
          clearTimeout(timeoutId);
          resolve(result);
        })
        .catch((error) => {
          clearTimeout(timeoutId);
          reject(error);
        });
    });
  }

  /**
   * Add a message to the queue for async processing
   */
  public enqueue<T = unknown>(message: Message<T>): void {
    if (this.queue.length >= this.config.maxQueueSize) {
      throw new QueueFullError(this.config.maxQueueSize);
    }

    this.queue.push({
      message,
      addedAt: Date.now(),
      attempts: 0,
    });

    if (this.config.enableMetrics) {
      this.metrics.queueSize = this.queue.length;
    }

    this.logger.debug(`Message ${message.id} added to queue`);
  }

  /**
   * Process all messages in the queue
   */
  public async processQueue(): Promise<void> {
    this.logger.info(`Processing queue with ${this.queue.length} messages`);

    while (this.queue.length > 0) {
      const item = this.queue.shift();
      if (!item) break;

      try {
        await this.dispatch(item.message);
      } catch (error) {
        this.logger.error(`Error processing queued message ${item.message.id}:`, error);
      }
    }

    if (this.config.enableMetrics) {
      this.metrics.queueSize = 0;
    }

    this.logger.info('Queue processing completed');
  }

  /**
   * Get current metrics
   */
  public getMetrics(): DispatcherMetrics {
    return { ...this.metrics };
  }

  /**
   * Reset metrics
   */
  public resetMetrics(): void {
    this.metrics = {
      totalDispatched: 0,
      totalSucceeded: 0,
      totalFailed: 0,
      averageExecutionTime: 0,
      queueSize: this.queue.length,
    };
    this.totalExecutionTime = 0;
    this.logger.info('Metrics reset');
  }

  /**
   * Get number of registered handlers for a message type
   */
  public getHandlerCount(messageType: string): number {
    return this.handlers.get(messageType)?.length ?? 0;
  }

  /**
   * Check if a handler exists for a message type
   */
  public hasHandler(messageType: string): boolean {
    return this.handlers.has(messageType) && this.handlers.get(messageType)!.length > 0;
  }

  /**
   * Clear all handlers
   */
  public clearHandlers(): void {
    this.handlers.clear();
    this.logger.info('All handlers cleared');
  }

  /**
   * Get queue size
   */
  public getQueueSize(): number {
    return this.queue.length;
  }
}
