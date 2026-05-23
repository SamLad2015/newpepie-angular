import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  Observable,
  of,
  BehaviorSubject,
  combineLatest,
  throwError,
} from 'rxjs';
import { map, catchError, tap, switchMap } from 'rxjs/operators';
import {
  StreamItem,
  StreamType,
  VideoDetail,
  Subscription,
  HistoryEntry,
  Playlist,
  Comment,
  DownloadMission,
  DownloadState,
  FeedGroup,
} from '../models';

/**
 * StreamService
 *
 * Mirrors NewPipe's extractor + local DB layer.
 * In the Android app, data comes from:
 *   - NewPipeExtractor (network streaming data)
 *   - AppDatabase/Room (local: history, subscriptions, playlists, feed)
 *   - DownloadManager (download state)
 *
 * This service wraps your existing backend API (or mock data for development).
 * Configure API_BASE_URL to point at your backend.
 */
@Injectable({ providedIn: 'root' })
export class StreamService {
  private readonly http = inject(HttpClient);

  // Point this at your backend / NewPipe-backend instance
  private readonly API_BASE = '/api';

  // ---------- Feed (mirrors FeedFragment + FeedDatabaseManager) ----------

  private feedSubject = new BehaviorSubject<StreamItem[]>([]);
  feed$ = this.feedSubject.asObservable();

  loadFeed(groupId?: number): Observable<StreamItem[]> {
    const params = groupId ? new HttpParams().set('groupId', groupId) : {};
    return this.http.get<StreamItem[]>(`${this.API_BASE}/feed`, { params }).pipe(
      tap((items) => this.feedSubject.next(items)),
      catchError(() => of(MOCK_FEED_ITEMS))
    );
  }

  // ---------- Search (mirrors SearchFragment + SearchInfo extractor) ----------

  search(
    query: string,
    serviceId = 0,
    filter = 'videos',
    page?: string
  ): Observable<{ items: StreamItem[]; nextPage?: string }> {
    const params = new HttpParams()
      .set('q', query)
      .set('serviceId', serviceId)
      .set('filter', filter)
      .set('page', page ?? '');

    return this.http
      .get<{ items: StreamItem[]; nextPage?: string }>(
        `${this.API_BASE}/search`,
        { params }
      )
      .pipe(catchError(() => of({ items: MOCK_SEARCH_RESULTS, nextPage: undefined })));
  }

  getSearchSuggestions(query: string, serviceId = 0): Observable<string[]> {
    return this.http
      .get<string[]>(`${this.API_BASE}/suggestions`, {
        params: new HttpParams().set('q', query).set('serviceId', serviceId),
      })
      .pipe(catchError(() => of([])));
  }

  // ---------- Video detail (mirrors VideoDetailFragment + StreamInfo) ----------

  getStreamInfo(url: string, serviceId = 0): Observable<VideoDetail> {
    return this.http
      .get<VideoDetail>(`${this.API_BASE}/stream`, {
        params: new HttpParams().set('url', url).set('serviceId', serviceId),
      })
      .pipe(catchError(() => of(MOCK_VIDEO_DETAIL)));
  }

  getComments(url: string, serviceId = 0): Observable<Comment[]> {
    return this.http
      .get<Comment[]>(`${this.API_BASE}/comments`, {
        params: new HttpParams().set('url', url).set('serviceId', serviceId),
      })
      .pipe(catchError(() => of([])));
  }

  // ---------- Channel (mirrors ChannelFragment) ----------

  getChannelInfo(url: string, serviceId = 0): Observable<any> {
    return this.http.get(`${this.API_BASE}/channel`, {
      params: new HttpParams().set('url', url).set('serviceId', serviceId),
    });
  }

  // ---------- Subscriptions (mirrors SubscriptionFragment + SubscriptionDAO) ----------

  private subscriptionsSubject = new BehaviorSubject<Subscription[]>([]);
  subscriptions$ = this.subscriptionsSubject.asObservable();

  loadSubscriptions(): Observable<Subscription[]> {
    return this.http.get<Subscription[]>(`${this.API_BASE}/subscriptions`).pipe(
      tap((subs) => this.subscriptionsSubject.next(subs)),
      catchError(() => {
        this.subscriptionsSubject.next(MOCK_SUBSCRIPTIONS);
        return of(MOCK_SUBSCRIPTIONS);
      })
    );
  }

  subscribe(channelUrl: string, serviceId: number): Observable<void> {
    return this.http
      .post<void>(`${this.API_BASE}/subscriptions`, { channelUrl, serviceId })
      .pipe(
        tap(() => this.loadSubscriptions().subscribe()),
        catchError((e) => throwError(() => e))
      );
  }

  unsubscribe(uid: number): Observable<void> {
    return this.http
      .delete<void>(`${this.API_BASE}/subscriptions/${uid}`)
      .pipe(
        tap(() =>
          this.subscriptionsSubject.next(
            this.subscriptionsSubject.value.filter((s) => s.uid !== uid)
          )
        )
      );
  }

  // ---------- Watch history (mirrors StreamHistoryDAO + HistoryRecordManager) ----------

  private historySubject = new BehaviorSubject<HistoryEntry[]>([]);
  history$ = this.historySubject.asObservable();

  loadHistory(): Observable<HistoryEntry[]> {
    return this.http.get<HistoryEntry[]>(`${this.API_BASE}/history`).pipe(
      tap((h) => this.historySubject.next(h)),
      catchError(() => {
        this.historySubject.next(MOCK_HISTORY);
        return of(MOCK_HISTORY);
      })
    );
  }

  recordWatch(stream: StreamItem, watchedPercent = 0): Observable<void> {
    return this.http
      .post<void>(`${this.API_BASE}/history`, {
        url: stream.url,
        serviceId: stream.serviceId,
        watchedPercent,
      })
      .pipe(catchError(() => of(void 0)));
  }

  deleteHistoryEntry(url: string): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE}/history`, {
      params: new HttpParams().set('url', url),
    });
  }

  clearHistory(): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE}/history/all`);
  }

  // ---------- Playlists (mirrors PlaylistDAO + LocalPlaylistManager) ----------

  private playlistsSubject = new BehaviorSubject<Playlist[]>([]);
  playlists$ = this.playlistsSubject.asObservable();

  loadPlaylists(): Observable<Playlist[]> {
    return this.http.get<Playlist[]>(`${this.API_BASE}/playlists`).pipe(
      tap((p) => this.playlistsSubject.next(p)),
      catchError(() => {
        this.playlistsSubject.next(MOCK_PLAYLISTS);
        return of(MOCK_PLAYLISTS);
      })
    );
  }

  createPlaylist(name: string): Observable<Playlist> {
    return this.http.post<Playlist>(`${this.API_BASE}/playlists`, { name });
  }

  deletePlaylist(uid: number): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE}/playlists/${uid}`).pipe(
      tap(() =>
        this.playlistsSubject.next(
          this.playlistsSubject.value.filter((p) => p.uid !== uid)
        )
      )
    );
  }

  addToPlaylist(playlistUid: number, streamUrl: string, serviceId: number): Observable<void> {
    return this.http.post<void>(
      `${this.API_BASE}/playlists/${playlistUid}/streams`,
      { streamUrl, serviceId }
    );
  }

  getPlaylistStreams(playlistUid: number): Observable<StreamItem[]> {
    return this.http
      .get<StreamItem[]>(`${this.API_BASE}/playlists/${playlistUid}/streams`)
      .pipe(catchError(() => of([])));
  }

  // ---------- Downloads (mirrors DownloadManager + MissionsFragment) ----------

  private downloadsSubject = new BehaviorSubject<DownloadMission[]>([]);
  downloads$ = this.downloadsSubject.asObservable();

  loadDownloads(): Observable<DownloadMission[]> {
    return this.http.get<DownloadMission[]>(`${this.API_BASE}/downloads`).pipe(
      tap((d) => this.downloadsSubject.next(d)),
      catchError(() => {
        this.downloadsSubject.next(MOCK_DOWNLOADS);
        return of(MOCK_DOWNLOADS);
      })
    );
  }

  startDownload(mission: Partial<DownloadMission>): Observable<DownloadMission> {
    return this.http.post<DownloadMission>(`${this.API_BASE}/downloads`, mission);
  }

  pauseDownload(id: string): Observable<void> {
    return this.http.put<void>(`${this.API_BASE}/downloads/${id}/pause`, {});
  }

  resumeDownload(id: string): Observable<void> {
    return this.http.put<void>(`${this.API_BASE}/downloads/${id}/resume`, {});
  }

  deleteDownload(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE}/downloads/${id}`);
  }

  // ---------- Feed Groups (mirrors FeedGroupEntity) ----------

  getFeedGroups(): Observable<FeedGroup[]> {
    return this.http
      .get<FeedGroup[]>(`${this.API_BASE}/feed/groups`)
      .pipe(catchError(() => of([])));
  }
}

// ─── Mock data (mirrors what NewPipe extractor returns) ───────────────────────

export const MOCK_FEED_ITEMS: StreamItem[] = [
  {
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    title: 'Never Gonna Give You Up',
    uploaderName: 'Rick Astley',
    uploaderUrl: 'https://www.youtube.com/channel/UCuAXFkgsw1L7xaCfnd5JJOw',
    uploaderAvatarUrl: 'https://picsum.photos/seed/rick/48/48',
    thumbnailUrl: 'https://picsum.photos/seed/rick/640/360',
    duration: 213,
    viewCount: 1400000000,
    uploadDate: '3 days ago',
    streamType: StreamType.VideoStream,
    serviceId: 0,
    watchedPercent: 0,
  },
  {
    url: 'https://www.youtube.com/watch?v=vid2',
    title: 'Angular 20 — New Features Deep Dive',
    uploaderName: 'Angular Dev',
    uploaderUrl: 'https://www.youtube.com/channel/angular',
    uploaderAvatarUrl: 'https://picsum.photos/seed/angular/48/48',
    thumbnailUrl: 'https://picsum.photos/seed/angular/640/360',
    duration: 3720,
    viewCount: 245000,
    uploadDate: '1 day ago',
    streamType: StreamType.VideoStream,
    serviceId: 0,
    watchedPercent: 45,
  },
  {
    url: 'https://www.youtube.com/watch?v=vid3',
    title: 'The Future of Open Source Streaming',
    uploaderName: 'TechTalks',
    uploaderUrl: 'https://www.youtube.com/channel/techtalks',
    uploaderAvatarUrl: 'https://picsum.photos/seed/tech/48/48',
    thumbnailUrl: 'https://picsum.photos/seed/tech/640/360',
    duration: 5400,
    viewCount: 88000,
    uploadDate: '5 hours ago',
    streamType: StreamType.VideoStream,
    serviceId: 0,
    watchedPercent: 100,
  },
  {
    url: 'https://www.youtube.com/watch?v=live1',
    title: '🔴 LIVE: World Programming Championship 2026',
    uploaderName: 'CodeArena',
    uploaderUrl: 'https://www.youtube.com/channel/codearena',
    uploaderAvatarUrl: 'https://picsum.photos/seed/code/48/48',
    thumbnailUrl: 'https://picsum.photos/seed/live/640/360',
    duration: -1,
    viewCount: 12400,
    uploadDate: 'Live',
    streamType: StreamType.LiveStream,
    serviceId: 0,
    isLive: true,
  },
  {
    url: 'https://www.youtube.com/watch?v=vid4',
    title: 'Kotlin Coroutines Explained — From Basics to Advanced',
    uploaderName: 'Kotlinia',
    uploaderUrl: 'https://www.youtube.com/channel/kotlinia',
    uploaderAvatarUrl: 'https://picsum.photos/seed/kotlin/48/48',
    thumbnailUrl: 'https://picsum.photos/seed/kotlin/640/360',
    duration: 4860,
    viewCount: 312000,
    uploadDate: '2 days ago',
    streamType: StreamType.VideoStream,
    serviceId: 0,
    watchedPercent: 80,
  },
  {
    url: 'https://www.youtube.com/watch?v=vid5',
    title: 'Linux on the Desktop in 2026 — State of the Nation',
    uploaderName: 'LinuxLounge',
    uploaderUrl: 'https://www.youtube.com/channel/linuxlounge',
    uploaderAvatarUrl: 'https://picsum.photos/seed/linux/48/48',
    thumbnailUrl: 'https://picsum.photos/seed/linux/640/360',
    duration: 2700,
    viewCount: 450000,
    uploadDate: '4 days ago',
    streamType: StreamType.VideoStream,
    serviceId: 0,
    watchedPercent: 0,
  },
];

export const MOCK_SEARCH_RESULTS: StreamItem[] = [
  ...MOCK_FEED_ITEMS,
  {
    url: 'https://www.youtube.com/watch?v=sr1',
    title: 'NewPipe: The Best YouTube Alternative',
    uploaderName: 'OpenSourceExplained',
    thumbnailUrl: 'https://picsum.photos/seed/np/640/360',
    uploaderAvatarUrl: 'https://picsum.photos/seed/np/48/48',
    duration: 1380,
    viewCount: 720000,
    uploadDate: '6 days ago',
    streamType: StreamType.VideoStream,
    serviceId: 0,
  },
];

export const MOCK_SUBSCRIPTIONS: Subscription[] = [
  { uid: 1, serviceId: 0, url: 'https://youtube.com/c/angular', name: 'Angular', avatarUrl: 'https://picsum.photos/seed/angular/48/48', subscriberCount: 512000, notificationMode: 1 },
  { uid: 2, serviceId: 0, url: 'https://youtube.com/c/linuxlounge', name: 'LinuxLounge', avatarUrl: 'https://picsum.photos/seed/linux/48/48', subscriberCount: 890000, notificationMode: 0 },
  { uid: 3, serviceId: 0, url: 'https://youtube.com/c/kotlinia', name: 'Kotlinia', avatarUrl: 'https://picsum.photos/seed/kotlin/48/48', subscriberCount: 245000, notificationMode: 0 },
  { uid: 4, serviceId: 0, url: 'https://youtube.com/c/techtalks', name: 'TechTalks', avatarUrl: 'https://picsum.photos/seed/tech/48/48', subscriberCount: 1200000, notificationMode: 1 },
  { uid: 5, serviceId: 0, url: 'https://youtube.com/c/codearena', name: 'CodeArena', avatarUrl: 'https://picsum.photos/seed/code/48/48', subscriberCount: 330000, notificationMode: 0 },
  { uid: 6, serviceId: 0, url: 'https://youtube.com/c/rickastley', name: 'Rick Astley', avatarUrl: 'https://picsum.photos/seed/rick/48/48', subscriberCount: 4800000, notificationMode: 0 },
];

export const MOCK_HISTORY: HistoryEntry[] = MOCK_FEED_ITEMS.slice(0, 4).map((s, i) => ({
  stream: s,
  watchCount: i + 1,
  latestAccessDate: new Date(Date.now() - i * 86400000),
}));

export const MOCK_PLAYLISTS: Playlist[] = [
  { uid: 1, name: 'Watch Later', thumbnailUrl: 'https://picsum.photos/seed/wl/640/360', streamCount: 12, isLocal: true },
  { uid: 2, name: 'Angular Tutorials', thumbnailUrl: 'https://picsum.photos/seed/angular/640/360', streamCount: 8, isLocal: true },
  { uid: 3, name: 'Favourites', thumbnailUrl: 'https://picsum.photos/seed/fav/640/360', streamCount: 25, isLocal: true },
  { uid: 4, name: 'Tech News', thumbnailUrl: 'https://picsum.photos/seed/tech/640/360', streamCount: 5, isLocal: true },
];

export const MOCK_VIDEO_DETAIL: VideoDetail = {
  ...MOCK_FEED_ITEMS[0],
  description: `NewPipe is a free and open-source media player app for Android. It doesn't use any Google framework libraries, nor the YouTube API. NewPipe only parses the website in order to gain the information it needs.

It provides a media player with support for background play, popup player, and more. Watch your content the way you want.`,
  likeCount: 14200000,
  dislikeCount: 432000,
  subscriberCount: 4800000,
  tags: ['music', 'pop', '80s', 'rick astley'],
  relatedStreams: MOCK_FEED_ITEMS.slice(1, 5),
  videoStreams: [
    { url: '#', quality: '1080p', format: 'mp4', fps: 30 },
    { url: '#', quality: '720p', format: 'mp4', fps: 30 },
    { url: '#', quality: '480p', format: 'mp4', fps: 30 },
    { url: '#', quality: '360p', format: 'mp4', fps: 30 },
  ],
  audioStreams: [
    { url: '#', quality: 'high', format: 'm4a', averageBitrate: 160000 },
    { url: '#', quality: 'medium', format: 'webm', averageBitrate: 96000 },
  ],
  subtitles: [
    { url: '#', language: 'English', isAutoGenerated: true, format: 'vtt' },
  ],
};

export const MOCK_DOWNLOADS: DownloadMission[] = [
  { id: '1', fileName: 'rick_astley_never_gonna.mp4', url: '#', thumbnailUrl: 'https://picsum.photos/seed/rick/640/360', streamTitle: 'Never Gonna Give You Up', totalBytes: 52428800, downloadedBytes: 52428800, state: DownloadState.Completed, isAudio: false, format: 'mp4', quality: '720p' },
  { id: '2', fileName: 'angular_20_features.m4a', url: '#', thumbnailUrl: 'https://picsum.photos/seed/angular/640/360', streamTitle: 'Angular 20 — New Features Deep Dive', totalBytes: 31457280, downloadedBytes: 14155776, state: DownloadState.Running, isAudio: true, format: 'm4a', quality: '160kbps' },
  { id: '3', fileName: 'linux_2026.mp4', url: '#', thumbnailUrl: 'https://picsum.photos/seed/linux/640/360', streamTitle: 'Linux on the Desktop in 2026', totalBytes: 78643200, downloadedBytes: 0, state: DownloadState.Paused, isAudio: false, format: 'mp4', quality: '1080p' },
];
