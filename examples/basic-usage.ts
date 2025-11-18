/**
 * Basic usage example of Dispatch01
 */

import { Dispatcher } from '../src/core/Dispatcher';
import { MessageFactory } from '../src/utils';
import {
  userCreatedHandler,
  userUpdatedHandler,
  orderCreatedHandler,
  sendEmailHandler,
  UserPayload,
  OrderPayload,
  NotificationPayload,
} from '../src/handlers/ExampleHandlers';

async function main(): Promise<void> {
  // Create dispatcher instance
  const dispatcher = new Dispatcher({
    enableMetrics: true,
    logLevel: 'info',
  });

  // Register handlers
  dispatcher.registerHandler<UserPayload>('user.created', userCreatedHandler, { priority: 10 });
  dispatcher.registerHandler<UserPayload>('user.updated', userUpdatedHandler);
  dispatcher.registerHandler<OrderPayload>('order.created', orderCreatedHandler);
  dispatcher.registerHandler<NotificationPayload>('notification.email', sendEmailHandler, {
    timeout: 3000,
  });

  // eslint-disable-next-line no-console
  console.log('\n=== Dispatch01 Basic Usage Example ===\n');

  // Example 1: Dispatch user created message
  const userMessage = MessageFactory.create<UserPayload>('user.created', {
    userId: 'user-123',
    action: 'register',
    data: { email: 'user@example.com' },
  });

  const userResult = await dispatcher.dispatch(userMessage);
  // eslint-disable-next-line no-console
  console.log(`User message dispatched: ${userResult.success}\n`);

  // Example 2: Dispatch order created message
  const orderMessage = MessageFactory.create<OrderPayload>('order.created', {
    orderId: 'order-456',
    amount: 99.99,
    status: 'pending',
  });

  const orderResult = await dispatcher.dispatch(orderMessage);
  // eslint-disable-next-line no-console
  console.log(`Order message dispatched: ${orderResult.success}`);
  // eslint-disable-next-line no-console
  console.log(`Result: ${orderResult.result}\n`);

  // Example 3: Dispatch email notification
  const emailMessage = MessageFactory.create<NotificationPayload>('notification.email', {
    recipient: 'customer@example.com',
    subject: 'Order Confirmation',
    body: 'Your order has been received.',
  });

  const emailResult = await dispatcher.dispatch(emailMessage);
  // eslint-disable-next-line no-console
  console.log(`Email notification dispatched: ${emailResult.success}\n`);

  // Example 4: Show metrics
  const metrics = dispatcher.getMetrics();
  // eslint-disable-next-line no-console
  console.log('=== Dispatcher Metrics ===');
  // eslint-disable-next-line no-console
  console.log(`Total Dispatched: ${metrics.totalDispatched}`);
  // eslint-disable-next-line no-console
  console.log(`Total Succeeded: ${metrics.totalSucceeded}`);
  // eslint-disable-next-line no-console
  console.log(`Total Failed: ${metrics.totalFailed}`);
  // eslint-disable-next-line no-console
  console.log(`Average Execution Time: ${metrics.averageExecutionTime.toFixed(2)}ms\n`);
}

main().catch((error) => {
  console.error('Error running example:', error);
  process.exit(1);
});
