import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StreamService } from '../../core/services/stream.service';
import { Stream } from '../../core/models/stream.model';

// Converted from MainFragment.java + KioskFragment.java (trending/What's New tab)
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="kiosk-header">
        <h2 class="kiosk-title">
          <span class="material-icons">whatshot</span>
          Trending
        </h2>
        <div class="view-toggle">
          <button class="view-btn" [class.active]="viewMode === 'list'" (click)="viewMode = 'list'">
            <span class="material-icons">view_list</span>
          </button>
          <button class="view-btn" [class.active]="viewMode === 'grid'" (click)="viewMode = 'grid'">
            <span class="material-icons">grid_view</span>
          </button>
        </div>
      </div>

      <div class="stream-list" [class.stream-grid]="viewMode === 'grid'">
        <div *ngFor="let stream of streams" class="stream-card" (click)="openVideo(stream)">
          <div class="thumbnail-container">
            <img [src]="stream.thumbnailUrl || 'assets/placeholder.png'"
                 [alt]="stream.title"
                 class="thumbnail"
                 loading="lazy">
            <span class="duration-badge">{{ formatDuration(stream.duration) }}</span>
          </div>
          <div class="stream-info">
            <div class="stream-title" [title]="stream.title">{{ stream.title }}</div>
            <div class="stream-meta">
              <span class="uploader">{{ stream.uploader }}</span>
              <span class="separator">·</span>
              <span class="views">{{ formatViews(stream.viewCount) }}</span>
              <span *ngIf="stream.textualUploadDate" class="separator">·</span>
              <span *ngIf="stream.textualUploadDate" class="upload-date">{{ stream.textualUploadDate }}</span>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div>
        <span>Loading streams...</span>
      </div>
    </div>
  `
})
export class HomeComponent implements OnInit {
  streams: Stream[] = [];
  loading = false;
  viewMode: 'list' | 'grid' = 'list';

  constructor(private streamService: StreamService, private router: Router) {}

  ngOnInit(): void {
    this.loading = true;
    this.streamService.getKioskStreams(0, 'Trending').subscribe(streams => {
      this.streams = streams;
      this.loading = false;
    });
  }

  openVideo(stream: Stream): void {
    this.router.navigate(['/video'], { queryParams: { url: stream.url } });
  }

  formatDuration(s: number): string { return this.streamService.formatDuration(s); }
  formatViews(v?: number): string { return v ? this.streamService.formatViewCount(v) : ''; }
}
