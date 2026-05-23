// Converted from NewPipe's StreamEntity.kt and StreamInfoItem
export interface Stream {
  uid?: number;
  serviceId: number;
  url: string;
  title: string;
  streamType: StreamType;
  duration: number; // seconds
  uploader: string;
  uploaderUrl?: string;
  thumbnailUrl?: string;
  viewCount?: number;
  textualUploadDate?: string;
  uploadDate?: Date;
  shortDescription?: string;
  isShortFormContent?: boolean;
}

export enum StreamType {
  VIDEO_STREAM = 'VIDEO_STREAM',
  AUDIO_STREAM = 'AUDIO_STREAM',
  LIVE_STREAM = 'LIVE_STREAM',
  AUDIO_LIVE_STREAM = 'AUDIO_LIVE_STREAM',
  NONE = 'NONE'
}

// Converted from StreamHistoryEntry.kt
export interface StreamHistoryEntry {
  stream: Stream;
  repeatCount: number;
  latestAccessDate: Date;
}

// Converted from StreamStatisticsEntry.kt
export interface StreamStatisticsEntry {
  stream: Stream;
  watchCount: number;
  latestAccessDate: Date;
}
