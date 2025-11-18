/**
 * Queue usage example of Dispatch01
 */

import { Dispatcher } from '../src/core/Dispatcher';
import { MessageFactory } from '../src/utils';
import { OrderPayload, orderCreatedHandler } from '../src/handlers/ExampleHandlers';

async function main(): Promise<void> {
  // Create dispatcher instance
  const dispatcher = new Dispatcher({
    maxQueueSize: 100,
    enableMetrics: true,
    logLevel: 'info',
  });

  // Register handler
  dispatcher.registerHandler<OrderPayload>('order.created', orderCreatedHandler);

  // eslint-disable-next-line no-console
  console.log('\n=== Dispatch01 Queue Usage Example ===\n');

  // Add multiple messages to queue
  // eslint-disable-next-line no-console
  console.log('Adding messages to queue...');
  for (let i = 1; i <= 5; i++) {
    const message = MessageFactory.create<OrderPayload>('order.created', {
      orderId: `order-${i}`,
      amount: i * 10.0,
      status: 'pending',
    });
    dispatcher.enqueue(message);
  }

  // eslint-disable-next-line no-console
  console.log(`Queue size: ${dispatcher.getQueueSize()}\n`);

  // Process all messages in queue
  // eslint-disable-next-line no-console
  console.log('Processing queue...\n');
  await dispatcher.processQueue();

  // eslint-disable-next-line no-console
  console.log(`\nQueue size after processing: ${dispatcher.getQueueSize()}`);

  // Show metrics
  const metrics = dispatcher.getMetrics();
  // eslint-disable-next-line no-console
  console.log('\n=== Dispatcher Metrics ===');
  // eslint-disable-next-line no-console
  console.log(`Total Dispatched: ${metrics.totalDispatched}`);
  // eslint-disable-next-line no-console
  console.log(`Total Succeeded: ${metrics.totalSucceeded}`);
  // eslint-disable-next-line no-console
  console.log(`Average Execution Time: ${metrics.averageExecutionTime.toFixed(2)}ms\n`);
}

main().catch((error) => {
  console.error('Error running example:', error);
  process.exit(1);
});
