import { Stream } from './stream.model';

// Converted from PlaylistEntity.kt
export interface LocalPlaylist {
  uid?: number;
  name: string;
  thumbnailStreamId?: number;
  thumbnailUrl?: string;
  streamCount?: number;
  displayIndex?: number;
}

// Converted from PlaylistRemoteEntity.kt
export interface RemotePlaylist {
  uid?: number;
  serviceId: number;
  url: string;
  name: string;
  thumbnailUrl?: string;
  uploaderName?: string;
  uploaderUrl?: string;
  streamCount?: number;
  displayIndex?: number;
}

// Converted from PlaylistStreamEntry.kt
export interface PlaylistStreamEntry {
  stream: Stream;
  joinIndex: number;
  queryIndex?: number;
}
