// Converted from SubscriptionEntity.kt
export interface Channel {
  uid?: number;
  serviceId: number;
  url: string;
  name: string;
  avatarUrl?: string;
  subscriberCount?: number;
  description?: string;
  notificationMode?: NotificationMode;
}

export enum NotificationMode {
  DISABLED = 0,
  ENABLED = 1
}
