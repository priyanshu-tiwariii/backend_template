/**
 * Centralized queue name definitions for BullMQ.
 * Use these constants when creating or processing queues.
 */
export const QUEUE_NAMES = {
  EMAIL: 'email-queue',
  NOTIFICATION: 'notification-queue',
  REPORT: 'report-queue',
  EXPORT: 'export-queue',
} as const;
