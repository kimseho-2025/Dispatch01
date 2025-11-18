# Dispatch01

> A flexible and powerful event/message/task dispatcher system for Node.js

## Overview

Dispatch01 is a TypeScript-based dispatcher system that provides a simple yet powerful way to route messages, events, and tasks to appropriate handlers. It's designed for building event-driven architectures, message queues, and task processing systems.

## Features

- **Type-Safe**: Built with TypeScript for full type safety
- **Flexible Handler Registration**: Register multiple handlers for different message types
- **Priority-Based Execution**: Execute handlers in priority order
- **Async Support**: Full support for asynchronous handlers
- **Queue Management**: Built-in message queue for async processing
- **Metrics & Monitoring**: Track dispatch performance and success rates
- **Error Handling**: Comprehensive error handling with custom error types
- **Timeout Support**: Configure timeouts for handler execution
- **Lightweight**: Zero external dependencies (dev dependencies only)

## Installation

```bash
npm install dispatch01
```

## Quick Start

```typescript
import { Dispatcher, MessageFactory } from 'dispatch01';

// Create a dispatcher
const dispatcher = new Dispatcher({
  enableMetrics: true,
  logLevel: 'info',
});

// Register a handler
dispatcher.registerHandler('user.created', async (message) => {
  console.log(`User created: ${message.payload.userId}`);
});

// Create and dispatch a message
const message = MessageFactory.create('user.created', {
  userId: 'user-123',
  email: 'user@example.com',
});

const result = await dispatcher.dispatch(message);
console.log(`Success: ${result.success}`);
```

## Usage

### Creating a Dispatcher

```typescript
const dispatcher = new Dispatcher({
  maxQueueSize: 1000,        // Maximum queue size
  enableMetrics: true,        // Enable metrics tracking
  defaultTimeout: 5000,       // Default handler timeout (ms)
  logLevel: 'info',          // Log level: 'debug' | 'info' | 'warn' | 'error'
});
```

### Registering Handlers

```typescript
// Basic handler
dispatcher.registerHandler('message.type', (message) => {
  console.log(message.payload);
});

// Handler with options
dispatcher.registerHandler('message.type', async (message) => {
  // Your async logic here
}, {
  priority: 10,              // Higher priority executes first
  timeout: 3000,             // Custom timeout for this handler
});

// Multiple handlers for the same message type
dispatcher.registerHandler('order.created', handler1, { priority: 10 });
dispatcher.registerHandler('order.created', handler2, { priority: 5 });
```

### Creating Messages

```typescript
// Auto-generated ID
const message = MessageFactory.create('event.type', {
  data: 'payload',
});

// Custom ID
const message = MessageFactory.createWithId(
  'custom-id',
  'event.type',
  { data: 'payload' },
  { source: 'api', version: 1 } // Optional metadata
);
```

### Dispatching Messages

```typescript
const result = await dispatcher.dispatch(message);

if (result.success) {
  console.log(`Dispatched to ${result.handlerCount} handlers`);
  console.log(`Execution time: ${result.executionTime}ms`);
  console.log(`Result: ${result.result}`);
} else {
  console.error(`Error: ${result.error?.message}`);
}
```

### Queue Management

```typescript
// Add messages to queue
dispatcher.enqueue(message1);
dispatcher.enqueue(message2);
dispatcher.enqueue(message3);

console.log(`Queue size: ${dispatcher.getQueueSize()}`);

// Process all queued messages
await dispatcher.processQueue();
```

### Metrics

```typescript
const metrics = dispatcher.getMetrics();

console.log(`Total Dispatched: ${metrics.totalDispatched}`);
console.log(`Total Succeeded: ${metrics.totalSucceeded}`);
console.log(`Total Failed: ${metrics.totalFailed}`);
console.log(`Average Execution Time: ${metrics.averageExecutionTime}ms`);
console.log(`Current Queue Size: ${metrics.queueSize}`);

// Reset metrics
dispatcher.resetMetrics();
```

### Handler Management

```typescript
// Check if handler exists
if (dispatcher.hasHandler('message.type')) {
  console.log('Handler exists');
}

// Get handler count
const count = dispatcher.getHandlerCount('message.type');

// Unregister handlers
dispatcher.unregisterHandler('message.type');

// Clear all handlers
dispatcher.clearHandlers();
```

## Examples

Check the [examples](./examples) directory for complete examples:

- `basic-usage.ts` - Basic dispatcher usage
- `queue-usage.ts` - Queue management example

Run examples:

```bash
npm install
npm run dev
```

## Development

### Setup

```bash
# Install dependencies
npm install

# Build
npm run build

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Lint
npm run lint

# Format code
npm run format
```

### Project Structure

```
Dispatch01/
├── src/
│   ├── core/           # Core dispatcher implementation
│   ├── handlers/       # Example handlers
│   ├── types/          # TypeScript type definitions
│   ├── utils/          # Utility functions
│   └── index.ts        # Main entry point
├── tests/
│   ├── unit/           # Unit tests
│   └── integration/    # Integration tests
├── examples/           # Usage examples
└── dist/               # Compiled output
```

## API Reference

### Dispatcher

#### Constructor
- `new Dispatcher(config?: DispatcherConfig)`

#### Methods
- `registerHandler<T, R>(messageType: string, handler: HandlerFunction<T, R>, options?: HandlerOptions): void`
- `unregisterHandler(messageType: string): void`
- `dispatch<T, R>(message: Message<T>): Promise<DispatchResult<R>>`
- `enqueue<T>(message: Message<T>): void`
- `processQueue(): Promise<void>`
- `getMetrics(): DispatcherMetrics`
- `resetMetrics(): void`
- `hasHandler(messageType: string): boolean`
- `getHandlerCount(messageType: string): number`
- `getQueueSize(): number`
- `clearHandlers(): void`

### MessageFactory

#### Static Methods
- `create<T>(type: string, payload: T, metadata?: Record<string, unknown>): Message<T>`
- `createWithId<T>(id: string, type: string, payload: T, metadata?: Record<string, unknown>): Message<T>`

## Type Definitions

See [src/types/index.ts](./src/types/index.ts) for complete type definitions.

## Error Handling

Dispatch01 provides custom error types:

- `DispatchError` - Base error class
- `HandlerNotFoundError` - No handler registered for message type
- `HandlerTimeoutError` - Handler execution timed out
- `QueueFullError` - Queue has reached maximum size

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.