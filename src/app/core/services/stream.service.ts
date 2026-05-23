import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Stream, StreamType, StreamHistoryEntry } from '../models/stream.model';

/**
 * Converted from:
 * - StreamDAO.kt (local DB queries)
 * - StreamHistoryDAO.kt
 * - HistoryRecordManager.kt
 * - VideoDetailFragment.java (stream loading logic)
 */
@Injectable({ providedIn: 'root' })
export class StreamService {
  private history: StreamHistoryEntry[] = [];
  private history$ = new BehaviorSubject<StreamHistoryEntry[]>([]);

  // Mock trending/kiosk data — in production, replace with real NewPipe Extractor API calls
  private mockStreams: Stream[] = [
    {
      uid: 1, serviceId: 0, url: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
      title: 'Never Gonna Give You Up', streamType: StreamType.VIDEO_STREAM,
      duration: 212, uploader: 'Rick Astley', viewCount: 1400000000,
      textualUploadDate: '2009-10-25',
      thumbnailUrl: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg'
    },
    {
      uid: 2, serviceId: 0, url: 'https://youtube.com/watch?v=9bZkp7q19f0',
      title: 'PSY - GANGNAM STYLE', streamType: StreamType.VIDEO_STREAM,
      duration: 252, uploader: 'officialpsy', viewCount: 4900000000,
      textualUploadDate: '2012-07-15',
      thumbnailUrl: 'https://i.ytimg.com/vi/9bZkp7q19f0/hqdefault.jpg'
    },
    {
      uid: 3, serviceId: 0, url: 'https://youtube.com/watch?v=JGwWNGJdvx8',
      title: 'Ed Sheeran - Shape of You', streamType: StreamType.VIDEO_STREAM,
      duration: 234, uploader: 'Ed Sheeran', viewCount: 6100000000,
      textualUploadDate: '2017-01-30',
      thumbnailUrl: 'https://i.ytimg.com/vi/JGwWNGJdvx8/hqdefault.jpg'
    },
    {
      uid: 4, serviceId: 0, url: 'https://youtube.com/watch?v=kJQP7kiw5Fk',
      title: 'Luis Fonsi - Despacito ft. Daddy Yankee', streamType: StreamType.VIDEO_STREAM,
      duration: 282, uploader: 'LuisFonsiVEVO', viewCount: 8200000000,
      textualUploadDate: '2017-01-12',
      thumbnailUrl: 'https://i.ytimg.com/vi/kJQP7kiw5Fk/hqdefault.jpg'
    },
    {
      uid: 5, serviceId: 0, url: 'https://youtube.com/watch?v=OPf0YbXqDm0',
      title: 'Mark Ronson - Uptown Funk ft. Bruno Mars', streamType: StreamType.VIDEO_STREAM,
      duration: 270, uploader: 'MarkRonsonVEVO', viewCount: 4900000000,
      textualUploadDate: '2014-11-19',
      thumbnailUrl: 'https://i.ytimg.com/vi/OPf0YbXqDm0/hqdefault.jpg'
    },
    {
      uid: 6, serviceId: 0, url: 'https://youtube.com/watch?v=09R8_2nJtjg',
      title: 'Maroon 5 - Sugar', streamType: StreamType.VIDEO_STREAM,
      duration: 235, uploader: 'Maroon5VEVO', viewCount: 3800000000,
      textualUploadDate: '2015-01-14',
      thumbnailUrl: 'https://i.ytimg.com/vi/09R8_2nJtjg/hqdefault.jpg'
    }
  ];

  constructor(private http: HttpClient) {}

  // Converted from VideoDetailFragment.java loadStream()
  getStream(url: string): Observable<Stream> {
    const found = this.mockStreams.find(s => s.url === url);
    return of(found || this.mockStreams[0]);
  }

  // Converted from KioskFragment.java - trending/top videos
  getKioskStreams(serviceId: number, kioskId: string): Observable<Stream[]> {
    return of(this.mockStreams.filter(s => s.serviceId === serviceId));
  }

  // Converted from StreamHistoryDAO.kt getHistory()
  getHistory(): Observable<StreamHistoryEntry[]> {
    return this.history$.asObservable();
  }

  // Converted from HistoryRecordManager.kt onViewed()
  recordView(stream: Stream): void {
    const existing = this.history.find(e => e.stream.url === stream.url);
    if (existing) {
      existing.repeatCount++;
      existing.latestAccessDate = new Date();
    } else {
      this.history.unshift({ stream, repeatCount: 1, latestAccessDate: new Date() });
    }
    this.history$.next([...this.history]);
  }

  // Converted from StreamHistoryDAO.kt deleteHistory()
  clearHistory(): void {
    this.history = [];
    this.history$.next([]);
  }

  // Converted from StreamHistoryDAO.kt deleteEntries()
  removeFromHistory(url: string): void {
    this.history = this.history.filter(e => e.stream.url !== url);
    this.history$.next([...this.history]);
  }

  formatDuration(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  formatViewCount(count: number): string {
    if (count >= 1_000_000_000) return `${(count / 1_000_000_000).toFixed(1)}B views`;
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M views`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K views`;
    return `${count} views`;
  }
}
