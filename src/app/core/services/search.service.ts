import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { SearchResult, SearchHistoryEntry, SuggestionItem } from '../models/search.model';
import { Stream, StreamType } from '../models/stream.model';

/**
 * Converted from:
 * - SearchFragment.java (search logic, suggestions, history)
 * - SearchHistoryDAO.kt
 * - SuggestionListAdapter.kt
 */
@Injectable({ providedIn: 'root' })
export class SearchService {
  private searchHistory: SearchHistoryEntry[] = [];
  private searchHistory$ = new BehaviorSubject<SearchHistoryEntry[]>([]);

  private mockResults: Stream[] = [
    { uid: 10, serviceId: 0, url: 'https://youtube.com/watch?v=abc1', title: 'Angular 20 Tutorial for Beginners', streamType: StreamType.VIDEO_STREAM, duration: 3600, uploader: 'TechChannel', viewCount: 250000, textualUploadDate: '2 weeks ago', thumbnailUrl: 'https://picsum.photos/seed/ang1/320/180' },
    { uid: 11, serviceId: 0, url: 'https://youtube.com/watch?v=abc2', title: 'Angular vs React in 2025', streamType: StreamType.VIDEO_STREAM, duration: 1800, uploader: 'WebDevPro', viewCount: 180000, textualUploadDate: '1 month ago', thumbnailUrl: 'https://picsum.photos/seed/ang2/320/180' },
    { uid: 12, serviceId: 0, url: 'https://youtube.com/watch?v=abc3', title: 'Building a Full Stack App with Angular', streamType: StreamType.VIDEO_STREAM, duration: 7200, uploader: 'CodeWithMe', viewCount: 95000, textualUploadDate: '3 weeks ago', thumbnailUrl: 'https://picsum.photos/seed/ang3/320/180' },
    { uid: 13, serviceId: 0, url: 'https://youtube.com/watch?v=abc4', title: 'TypeScript Best Practices 2025', streamType: StreamType.VIDEO_STREAM, duration: 2400, uploader: 'TSMaster', viewCount: 320000, textualUploadDate: '5 days ago', thumbnailUrl: 'https://picsum.photos/seed/ts1/320/180' },
    { uid: 14, serviceId: 0, url: 'https://youtube.com/watch?v=abc5', title: 'RxJS Operators Explained', streamType: StreamType.VIDEO_STREAM, duration: 1500, uploader: 'RxExpert', viewCount: 140000, textualUploadDate: '2 months ago', thumbnailUrl: 'https://picsum.photos/seed/rx1/320/180' },
  ];

  // Converted from SearchFragment.java doSearch()
  search(query: string, serviceId: number): Observable<SearchResult> {
    const filtered = this.mockResults.filter(s =>
      s.title.toLowerCase().includes(query.toLowerCase()) ||
      s.uploader.toLowerCase().includes(query.toLowerCase())
    );
    this.recordSearch(query, serviceId);
    return of({ streams: filtered.length ? filtered : this.mockResults, channels: [], playlists: [] });
  }

  // Converted from SearchFragment.java getSuggestions()
  getSuggestions(query: string): Observable<SuggestionItem[]> {
    const historySuggestions = this.searchHistory
      .filter(h => h.search.toLowerCase().startsWith(query.toLowerCase()))
      .slice(0, 5)
      .map(h => ({ fromHistory: true, query: h.search }));

    const autoSuggestions: SuggestionItem[] = query.length > 1 ? [
      { fromHistory: false, query: `${query} tutorial` },
      { fromHistory: false, query: `${query} explained` },
      { fromHistory: false, query: `${query} 2025` },
    ] : [];

    return of([...historySuggestions, ...autoSuggestions]);
  }

  // Converted from SearchHistoryDAO.kt getAll()
  getSearchHistory(): Observable<SearchHistoryEntry[]> {
    return this.searchHistory$.asObservable();
  }

  // Converted from HistoryRecordManager.kt onSearched()
  private recordSearch(query: string, serviceId: number): void {
    const existing = this.searchHistory.find(h => h.search === query);
    if (!existing) {
      this.searchHistory.unshift({ search: query, serviceId, creationDate: new Date() });
      if (this.searchHistory.length > 50) this.searchHistory.pop();
      this.searchHistory$.next([...this.searchHistory]);
    }
  }

  // Converted from SearchHistoryDAO.kt deleteHistory()
  clearHistory(): void {
    this.searchHistory = [];
    this.searchHistory$.next([]);
  }

  // Converted from SearchHistoryDAO.kt deleteEntry()
  removeHistoryEntry(query: string): void {
    this.searchHistory = this.searchHistory.filter(h => h.search !== query);
    this.searchHistory$.next([...this.searchHistory]);
  }
}
