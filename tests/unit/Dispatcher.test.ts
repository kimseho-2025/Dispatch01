import { Dispatcher } from '../../src/core/Dispatcher';
import { MessageFactory } from '../../src/utils';
import { Message, HandlerNotFoundError } from '../../src/types';

describe('Dispatcher', () => {
  let dispatcher: Dispatcher;

  beforeEach(() => {
    dispatcher = new Dispatcher({
      enableMetrics: true,
      logLevel: 'error', // Suppress logs during tests
    });
  });

  describe('Handler Registration', () => {
    it('should register a handler for a message type', () => {
      const handler = jest.fn();
      dispatcher.registerHandler('test.message', handler);

      expect(dispatcher.hasHandler('test.message')).toBe(true);
      expect(dispatcher.getHandlerCount('test.message')).toBe(1);
    });

    it('should register multiple handlers for the same message type', () => {
      const handler1 = jest.fn();
      const handler2 = jest.fn();

      dispatcher.registerHandler('test.message', handler1);
      dispatcher.registerHandler('test.message', handler2);

      expect(dispatcher.getHandlerCount('test.message')).toBe(2);
    });

    it('should unregister handlers for a message type', () => {
      const handler = jest.fn();
      dispatcher.registerHandler('test.message', handler);
      dispatcher.unregisterHandler('test.message');

      expect(dispatcher.hasHandler('test.message')).toBe(false);
    });

    it('should clear all handlers', () => {
      dispatcher.registerHandler('test.message1', jest.fn());
      dispatcher.registerHandler('test.message2', jest.fn());

      dispatcher.clearHandlers();

      expect(dispatcher.hasHandler('test.message1')).toBe(false);
      expect(dispatcher.hasHandler('test.message2')).toBe(false);
    });
  });

  describe('Message Dispatching', () => {
    it('should dispatch a message to the registered handler', async () => {
      const handler = jest.fn();
      dispatcher.registerHandler('test.message', handler);

      const message = MessageFactory.create('test.message', { data: 'test' });
      const result = await dispatcher.dispatch(message);

      expect(result.success).toBe(true);
      expect(handler).toHaveBeenCalledWith(message);
      expect(result.handlerCount).toBe(1);
    });

    it('should return error when no handler is found', async () => {
      const message = MessageFactory.create('unknown.message', { data: 'test' });
      const result = await dispatcher.dispatch(message);

      expect(result.success).toBe(false);
      expect(result.error).toBeInstanceOf(HandlerNotFoundError);
      expect(result.handlerCount).toBe(0);
    });

    it('should handle async handlers', async () => {
      const handler = jest.fn().mockResolvedValue('async result');
      dispatcher.registerHandler('test.message', handler);

      const message = MessageFactory.create('test.message', { data: 'test' });
      const result = await dispatcher.dispatch(message);

      expect(result.success).toBe(true);
      expect(result.result).toBe('async result');
    });

    it('should handle handler errors', async () => {
      const error = new Error('Handler error');
      const handler = jest.fn().mockRejectedValue(error);
      dispatcher.registerHandler('test.message', handler);

      const message = MessageFactory.create('test.message', { data: 'test' });
      const result = await dispatcher.dispatch(message);

      expect(result.success).toBe(false);
      expect(result.error).toBe(error);
    });

    it('should execute handlers in priority order', async () => {
      const executionOrder: number[] = [];

      const handler1 = jest.fn().mockImplementation(() => {
        executionOrder.push(1);
      });
      const handler2 = jest.fn().mockImplementation(() => {
        executionOrder.push(2);
      });
      const handler3 = jest.fn().mockImplementation(() => {
        executionOrder.push(3);
      });

      dispatcher.registerHandler('test.message', handler1, { priority: 1 });
      dispatcher.registerHandler('test.message', handler2, { priority: 10 });
      dispatcher.registerHandler('test.message', handler3, { priority: 5 });

      const message = MessageFactory.create('test.message', { data: 'test' });
      await dispatcher.dispatch(message);

      expect(executionOrder).toEqual([2, 3, 1]); // Priority order: 10, 5, 1
    });
  });

  describe('Queue Management', () => {
    it('should add messages to the queue', () => {
      const message = MessageFactory.create('test.message', { data: 'test' });
      dispatcher.enqueue(message);

      expect(dispatcher.getQueueSize()).toBe(1);
    });

    it('should process all messages in the queue', async () => {
      const handler = jest.fn();
      dispatcher.registerHandler('test.message', handler);

      for (let i = 0; i < 3; i++) {
        const message = MessageFactory.create('test.message', { data: i });
        dispatcher.enqueue(message);
      }

      expect(dispatcher.getQueueSize()).toBe(3);

      await dispatcher.processQueue();

      expect(dispatcher.getQueueSize()).toBe(0);
      expect(handler).toHaveBeenCalledTimes(3);
    });

    it('should throw error when queue is full', () => {
      const smallDispatcher = new Dispatcher({ maxQueueSize: 2, logLevel: 'error' });

      smallDispatcher.enqueue(MessageFactory.create('test', {}));
      smallDispatcher.enqueue(MessageFactory.create('test', {}));

      expect(() => {
        smallDispatcher.enqueue(MessageFactory.create('test', {}));
      }).toThrow();
    });
  });

  describe('Metrics', () => {
    it('should track dispatch metrics', async () => {
      const handler = jest.fn();
      dispatcher.registerHandler('test.message', handler);

      const message = MessageFactory.create('test.message', { data: 'test' });
      await dispatcher.dispatch(message);

      const metrics = dispatcher.getMetrics();

      expect(metrics.totalDispatched).toBe(1);
      expect(metrics.totalSucceeded).toBe(1);
      expect(metrics.totalFailed).toBe(0);
    });

    it('should track failed dispatches', async () => {
      const message = MessageFactory.create('unknown.message', { data: 'test' });
      await dispatcher.dispatch(message);

      const metrics = dispatcher.getMetrics();

      expect(metrics.totalDispatched).toBe(1);
      expect(metrics.totalSucceeded).toBe(0);
      expect(metrics.totalFailed).toBe(1);
    });

    it('should reset metrics', async () => {
      const handler = jest.fn();
      dispatcher.registerHandler('test.message', handler);

      await dispatcher.dispatch(MessageFactory.create('test.message', {}));

      dispatcher.resetMetrics();

      const metrics = dispatcher.getMetrics();

      expect(metrics.totalDispatched).toBe(0);
      expect(metrics.totalSucceeded).toBe(0);
      expect(metrics.totalFailed).toBe(0);
    });
  });
});
