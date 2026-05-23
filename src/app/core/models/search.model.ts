import { Stream } from './stream.model';
import { Channel } from './channel.model';
import { RemotePlaylist } from './playlist.model';

// Converted from SearchHistoryEntry.kt
export interface SearchHistoryEntry {
  id?: number;
  serviceId: number;
  search: string;
  creationDate: Date;
}

// Converted from SuggestionItem.kt
export interface SuggestionItem {
  fromHistory: boolean;
  query: string;
}

export interface SearchResult {
  streams: Stream[];
  channels: Channel[];
  playlists: RemotePlaylist[];
  nextPage?: string;
  searchSuggestion?: string;
  correctedSearch?: boolean;
}
