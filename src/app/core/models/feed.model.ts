import { Stream } from './stream.model';
import { Channel } from './channel.model';

// Converted from FeedGroupEntity.kt
export interface FeedGroup {
  uid?: number;
  name: string;
  icon: string;
  sortOrder: number;
  subscriptionIds?: number[];
}

// Converted from FeedEntity.kt
export interface FeedItem {
  streamId: number;
  subscriptionId: number;
  stream?: Stream;
  channel?: Channel;
}
