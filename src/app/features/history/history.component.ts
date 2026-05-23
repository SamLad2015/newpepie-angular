import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StreamService } from '../../core/services/stream.service';
import { StreamHistoryEntry } from '../../core/models/stream.model';

// Converted from HistoryFragment + HistoryRecordManager.kt
@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2><span class="material-icons">history</span> Watch History</h2>
        <button *ngIf="history.length" class="danger-btn" (click)="clearAll()">
          <span class="material-icons">delete_sweep</span> Clear
        </button>
      </div>

      <div *ngIf="history.length === 0" class="empty-state">
        <span class="material-icons empty-icon">history</span>
        <p>No watch history</p>
      </div>

      <div class="stream-list">
        <div *ngFor="let entry of history" class="stream-card" (click)="openVideo(entry)">
          <div class="thumbnail-container">
            <img [src]="entry.stream.thumbnailUrl || 'assets/placeholder.png'" [alt]="entry.stream.title" class="thumbnail" loading="lazy">
            <span class="duration-badge">{{ formatDuration(entry.stream.duration) }}</span>
          </div>
          <div class="stream-info">
            <div class="stream-title">{{ entry.stream.title }}</div>
            <div class="stream-meta">
              <span class="uploader">{{ entry.stream.uploader }}</span>
              <span class="separator">·</span>
              <span class="upload-date">{{ entry.latestAccessDate | date:'short' }}</span>
              <span *ngIf="entry.repeatCount > 1" class="repeat-count"> · {{ entry.repeatCount }}x</span>
            </div>
          </div>
          <button class="remove-btn" (click)="remove($event, entry)">
            <span class="material-icons">close</span>
          </button>
        </div>
      </div>
    </div>
  `
})
export class HistoryComponent implements OnInit {
  history: StreamHistoryEntry[] = [];

  constructor(private streamService: StreamService, private router: Router) {}

  ngOnInit(): void {
    this.streamService.getHistory().subscribe(h => this.history = h);
  }

  openVideo(entry: StreamHistoryEntry): void {
    this.router.navigate(['/video'], { queryParams: { url: entry.stream.url } });
  }

  remove(event: Event, entry: StreamHistoryEntry): void {
    event.stopPropagation();
    this.streamService.removeFromHistory(entry.stream.url);
  }

  clearAll(): void {
    if (confirm('Clear all watch history?')) this.streamService.clearHistory();
  }

  formatDuration(s: number): string { return this.streamService.formatDuration(s); }
}
