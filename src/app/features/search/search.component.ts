import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, takeUntil } from 'rxjs/operators';
import { SearchService } from '../../core/services/search.service';
import { Stream } from '../../core/models/stream.model';
import { SuggestionItem } from '../../core/models/search.model';
import { StreamService } from '../../core/services/stream.service';

// Converted from SearchFragment.java
@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="search-page">
      <div class="search-bar-container">
        <div class="search-input-wrapper">
          <span class="material-icons">search</span>
          <input
            #searchInput
            type="text"
            class="search-input"
            placeholder="Search videos, channels, playlists..."
            [(ngModel)]="query"
            (input)="onQueryChange()"
            (keyup.enter)="doSearch()"
            autofocus>
          <button *ngIf="query" class="clear-btn" (click)="clearSearch()">
            <span class="material-icons">close</span>
          </button>
        </div>
      </div>

      <!-- Suggestions panel (converted from suggestions_panel in fragment_search.xml) -->
      <div *ngIf="showSuggestions && suggestions.length" class="suggestions-panel">
        <div *ngFor="let s of suggestions" class="suggestion-item" (click)="selectSuggestion(s)">
          <span class="material-icons">{{ s.fromHistory ? 'history' : 'search' }}</span>
          <span class="suggestion-text">{{ s.query }}</span>
          <button *ngIf="s.fromHistory" class="remove-suggestion" (click)="removeSuggestion($event, s)">
            <span class="material-icons">close</span>
          </button>
        </div>
      </div>

      <!-- Results (converted from items_list RecyclerView) -->
      <div *ngIf="!showSuggestions" class="search-results">
        <div *ngIf="correctedSearch" class="correction-hint">
          Showing results for: <strong>{{ query }}</strong>
        </div>

        <div *ngIf="results.length === 0 && !loading && query" class="empty-state">
          <span class="empty-emoji">╰(°●°╰)</span>
          <span>No results found</span>
        </div>

        <div *ngFor="let stream of results" class="stream-card" (click)="openVideo(stream)">
          <div class="thumbnail-container">
            <img [src]="stream.thumbnailUrl || 'assets/placeholder.png'" [alt]="stream.title" class="thumbnail" loading="lazy">
            <span class="duration-badge">{{ formatDuration(stream.duration) }}</span>
          </div>
          <div class="stream-info">
            <div class="stream-title">{{ stream.title }}</div>
            <div class="stream-meta">
              <span class="uploader">{{ stream.uploader }}</span>
              <span class="separator">·</span>
              <span class="views">{{ formatViews(stream.viewCount) }}</span>
            </div>
          </div>
        </div>

        <div *ngIf="loading" class="loading-state">
          <div class="spinner"></div>
        </div>
      </div>
    </div>
  `
})
export class SearchComponent implements OnInit, OnDestroy {
  query = '';
  results: Stream[] = [];
  suggestions: SuggestionItem[] = [];
  showSuggestions = true;
  loading = false;
  correctedSearch = false;

  private querySubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private searchService: SearchService,
    private streamService: StreamService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.querySubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(q => this.searchService.getSuggestions(q)),
      takeUntil(this.destroy$)
    ).subscribe(suggestions => {
      this.suggestions = suggestions;
    });
  }

  onQueryChange(): void {
    this.showSuggestions = true;
    this.querySubject.next(this.query);
  }

  doSearch(): void {
    if (!this.query.trim()) return;
    this.showSuggestions = false;
    this.loading = true;
    this.searchService.search(this.query, 0).subscribe(result => {
      this.results = result.streams;
      this.correctedSearch = !!result.correctedSearch;
      this.loading = false;
    });
  }

  selectSuggestion(s: SuggestionItem): void {
    this.query = s.query;
    this.doSearch();
  }

  removeSuggestion(event: Event, s: SuggestionItem): void {
    event.stopPropagation();
    this.searchService.removeHistoryEntry(s.query);
    this.suggestions = this.suggestions.filter(x => x.query !== s.query);
  }

  clearSearch(): void {
    this.query = '';
    this.results = [];
    this.showSuggestions = true;
    this.suggestions = [];
  }

  openVideo(stream: Stream): void {
    this.router.navigate(['/video'], { queryParams: { url: stream.url } });
  }

  formatDuration(s: number): string { return this.streamService.formatDuration(s); }
  formatViews(v?: number): string { return v ? this.streamService.formatViewCount(v) : ''; }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
