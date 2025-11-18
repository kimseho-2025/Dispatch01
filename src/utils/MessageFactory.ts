import { Message } from '../types';
import { randomUUID } from 'crypto';

/**
 * Factory for creating messages
 */
export class MessageFactory {
  /**
   * Create a new message
   */
  public static create<T>(type: string, payload: T, metadata?: Record<string, unknown>): Message<T> {
    return {
      id: randomUUID(),
      type,
      payload,
      timestamp: Date.now(),
      metadata,
    };
  }

  /**
   * Create a message with a custom ID
   */
  public static createWithId<T>(
    id: string,
    type: string,
    payload: T,
    metadata?: Record<string, unknown>
  ): Message<T> {
    return {
      id,
      type,
      payload,
      timestamp: Date.now(),
      metadata,
    };
  }
}
