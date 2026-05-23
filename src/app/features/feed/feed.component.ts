import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StreamService } from '../../core/services/stream.service';
import { Stream } from '../../core/models/stream.model';

// Converted from FeedFragment.java
@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2><span class="material-icons">rss_feed</span> Feed</h2>
        <button class="refresh-btn" (click)="refresh()">
          <span class="material-icons" [class.spinning]="loading">refresh</span>
        </button>
      </div>

      <div *ngIf="streams.length === 0 && !loading" class="empty-state">
        <span class="material-icons empty-icon">rss_feed</span>
        <p>Your feed is empty</p>
        <p class="empty-hint">Subscribe to channels to see their latest videos here</p>
      </div>

      <div class="stream-list">
        <div *ngFor="let stream of streams" class="stream-card" (click)="openVideo(stream)">
          <div class="thumbnail-container">
            <img [src]="stream.thumbnailUrl || 'assets/placeholder.png'" [alt]="stream.title" class="thumbnail" loading="lazy">
            <span class="duration-badge">{{ formatDuration(stream.duration) }}</span>
          </div>
          <div class="stream-info">
            <div class="stream-title">{{ stream.title }}</div>
            <div class="stream-meta">
              <span class="uploader">{{ stream.uploader }}</span>
              <span *ngIf="stream.textualUploadDate" class="separator">·</span>
              <span *ngIf="stream.textualUploadDate" class="upload-date">{{ stream.textualUploadDate }}</span>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="loading" class="loading-state"><div class="spinner"></div></div>
    </div>
  `
})
export class FeedComponent implements OnInit {
  streams: Stream[] = [];
  loading = false;

  constructor(private streamService: StreamService, private router: Router) {}

  ngOnInit(): void { this.refresh(); }

  refresh(): void {
    this.loading = true;
    this.streamService.getKioskStreams(0, 'Feed').subscribe(s => {
      this.streams = s;
      this.loading = false;
    });
  }

  openVideo(stream: Stream): void {
    this.router.navigate(['/video'], { queryParams: { url: stream.url } });
  }

  formatDuration(s: number): string { return this.streamService.formatDuration(s); }
}
