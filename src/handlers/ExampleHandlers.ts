import { Message } from '../types';

/**
 * Example handler for user-related messages
 */
export interface UserPayload {
  userId: string;
  action: string;
  data?: Record<string, unknown>;
}

export const userCreatedHandler = async (message: Message<UserPayload>): Promise<void> => {
  // eslint-disable-next-line no-console
  console.log(`User created: ${message.payload.userId}`);
  // Add your business logic here
};

export const userUpdatedHandler = async (message: Message<UserPayload>): Promise<void> => {
  // eslint-disable-next-line no-console
  console.log(`User updated: ${message.payload.userId}`);
  // Add your business logic here
};

/**
 * Example handler for order-related messages
 */
export interface OrderPayload {
  orderId: string;
  amount: number;
  status: string;
}

export const orderCreatedHandler = async (message: Message<OrderPayload>): Promise<string> => {
  // eslint-disable-next-line no-console
  console.log(`Order created: ${message.payload.orderId} - Amount: ${message.payload.amount}`);
  // Add your business logic here
  return `Order ${message.payload.orderId} processed`;
};

/**
 * Example handler for notification messages
 */
export interface NotificationPayload {
  recipient: string;
  subject: string;
  body: string;
}

export const sendEmailHandler = async (
  message: Message<NotificationPayload>
): Promise<boolean> => {
  // eslint-disable-next-line no-console
  console.log(`Sending email to: ${message.payload.recipient}`);
  // eslint-disable-next-line no-console
  console.log(`Subject: ${message.payload.subject}`);
  // Simulate email sending
  await new Promise((resolve) => setTimeout(resolve, 100));
  return true;
};
