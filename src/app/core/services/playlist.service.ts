import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { LocalPlaylist, PlaylistStreamEntry } from '../models/playlist.model';
import { Stream } from '../models/stream.model';

/**
 * Converted from:
 * - PlaylistDAO.kt / PlaylistStreamDAO.kt
 * - LocalPlaylistManager.kt
 * - PlaylistFragment.java
 */
@Injectable({ providedIn: 'root' })
export class PlaylistService {
  private playlists: LocalPlaylist[] = [
    { uid: 1, name: 'Watch Later', streamCount: 3, displayIndex: 0 },
    { uid: 2, name: 'Favorites', streamCount: 7, displayIndex: 1 },
  ];

  private playlists$ = new BehaviorSubject<LocalPlaylist[]>(this.playlists);
  private playlistStreams = new Map<number, Stream[]>();

  getPlaylists(): Observable<LocalPlaylist[]> {
    return this.playlists$.asObservable();
  }

  getPlaylist(uid: number): LocalPlaylist | undefined {
    return this.playlists.find(p => p.uid === uid);
  }

  // Converted from LocalPlaylistManager.kt createPlaylist()
  createPlaylist(name: string): LocalPlaylist {
    const playlist: LocalPlaylist = {
      uid: Date.now(),
      name,
      streamCount: 0,
      displayIndex: this.playlists.length
    };
    this.playlists.push(playlist);
    this.playlists$.next([...this.playlists]);
    return playlist;
  }

  // Converted from PlaylistDAO.kt deletePlaylist()
  deletePlaylist(uid: number): void {
    this.playlists = this.playlists.filter(p => p.uid !== uid);
    this.playlistStreams.delete(uid);
    this.playlists$.next([...this.playlists]);
  }

  // Converted from PlaylistStreamDAO.kt getStreamsOfPlaylist()
  getStreams(playlistId: number): Stream[] {
    return this.playlistStreams.get(playlistId) || [];
  }

  // Converted from LocalPlaylistManager.kt addToPlaylist()
  addStream(playlistId: number, stream: Stream): void {
    const streams = this.playlistStreams.get(playlistId) || [];
    if (!streams.find(s => s.url === stream.url)) {
      streams.push(stream);
      this.playlistStreams.set(playlistId, streams);
      const playlist = this.playlists.find(p => p.uid === playlistId);
      if (playlist) {
        playlist.streamCount = streams.length;
        this.playlists$.next([...this.playlists]);
      }
    }
  }

  // Converted from PlaylistStreamDAO.kt deleteStream()
  removeStream(playlistId: number, url: string): void {
    const streams = (this.playlistStreams.get(playlistId) || []).filter(s => s.url !== url);
    this.playlistStreams.set(playlistId, streams);
    const playlist = this.playlists.find(p => p.uid === playlistId);
    if (playlist) {
      playlist.streamCount = streams.length;
      this.playlists$.next([...this.playlists]);
    }
  }

  renamePlaylist(uid: number, newName: string): void {
    const playlist = this.playlists.find(p => p.uid === uid);
    if (playlist) {
      playlist.name = newName;
      this.playlists$.next([...this.playlists]);
    }
  }
}
