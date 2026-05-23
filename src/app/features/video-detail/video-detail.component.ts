import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { StreamService } from '../../core/services/stream.service';
import { SubscriptionService } from '../../core/services/subscription.service';
import { PlaylistService } from '../../core/services/playlist.service';
import { Stream } from '../../core/models/stream.model';

// Converted from VideoDetailFragment.java (~3000 lines condensed to Angular component)
@Component({
  selector: 'app-video-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="video-detail-page" *ngIf="stream">
      <!-- Thumbnail / Player area (converted from detail_thumbnail_root_layout) -->
      <div class="video-player-area">
        <img [src]="stream.thumbnailUrl" [alt]="stream.title" class="video-thumbnail">
        <div class="play-overlay" (click)="openInBrowser()">
          <span class="material-icons play-btn-icon">play_circle_filled</span>
          <span class="open-label">Open in browser</span>
        </div>
        <div class="live-badge" *ngIf="isLive">LIVE</div>
      </div>

      <!-- Video info (converted from detail_title_view, detail_upload_date, etc.) -->
      <div class="video-info-section">
        <h1 class="video-title">{{ stream.title }}</h1>
        <div class="video-meta-row">
          <span class="view-count" *ngIf="stream.viewCount">{{ formatViews(stream.viewCount) }}</span>
          <span class="separator" *ngIf="stream.viewCount && stream.textualUploadDate">·</span>
          <span class="upload-date" *ngIf="stream.textualUploadDate">{{ stream.textualUploadDate }}</span>
        </div>

        <!-- Action buttons (converted from detail_controls_panel) -->
        <div class="action-buttons">
          <button class="action-btn" (click)="toggleLike()" [class.active]="liked">
            <span class="material-icons">{{ liked ? 'thumb_up' : 'thumb_up_off_alt' }}</span>
            <span>Like</span>
          </button>
          <button class="action-btn" (click)="addToPlaylist()">
            <span class="material-icons">playlist_add</span>
            <span>Save</span>
          </button>
          <button class="action-btn" (click)="shareVideo()">
            <span class="material-icons">share</span>
            <span>Share</span>
          </button>
          <button class="action-btn" (click)="openInBrowser()">
            <span class="material-icons">open_in_new</span>
            <span>Open</span>
          </button>
        </div>
      </div>

      <!-- Uploader info (converted from detail_uploader_view) -->
      <div class="uploader-section" (click)="openChannel()">
        <div class="uploader-avatar">
          <span class="material-icons avatar-placeholder">account_circle</span>
        </div>
        <div class="uploader-info">
          <div class="uploader-name">{{ stream.uploader }}</div>
          <div class="uploader-action">View channel →</div>
        </div>
        <button class="subscribe-btn" [class.subscribed]="isSubscribed" (click)="toggleSubscribe($event)">
          {{ isSubscribed ? 'Subscribed' : 'Subscribe' }}
        </button>
      </div>

      <!-- Description (converted from DescriptionFragment.java) -->
      <div class="description-section">
        <div class="description-text" [class.expanded]="descExpanded">
          <p *ngIf="stream.shortDescription">{{ stream.shortDescription }}</p>
          <p *ngIf="!stream.shortDescription">No description available.</p>
        </div>
        <button class="expand-btn" (click)="descExpanded = !descExpanded">
          {{ descExpanded ? 'Show less' : 'Show more' }}
          <span class="material-icons">{{ descExpanded ? 'expand_less' : 'expand_more' }}</span>
        </button>
      </div>

      <!-- Related items (converted from RelatedItemsFragment.java) -->
      <div class="related-section">
        <h3 class="section-title">Related Videos</h3>
        <div *ngFor="let related of relatedStreams" class="stream-card mini" (click)="openVideo(related)">
          <img [src]="related.thumbnailUrl || 'assets/placeholder.png'" class="thumbnail-mini" [alt]="related.title" loading="lazy">
          <div class="stream-info">
            <div class="stream-title">{{ related.title }}</div>
            <div class="stream-meta">{{ related.uploader }} · {{ formatDuration(related.duration) }}</div>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="loading" class="loading-state">
      <div class="spinner"></div>
    </div>
  `
})
export class VideoDetailComponent implements OnInit {
  stream: Stream | null = null;
  relatedStreams: Stream[] = [];
  loading = false;
  liked = false;
  descExpanded = false;
  isSubscribed = false;
  isLive = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private streamService: StreamService,
    private subscriptionService: SubscriptionService,
    private playlistService: PlaylistService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['url']) {
        this.loadStream(params['url']);
      }
    });
  }

  loadStream(url: string): void {
    this.loading = true;
    this.streamService.getStream(url).subscribe(stream => {
      this.stream = stream;
      this.loading = false;
      if (stream.uploaderUrl) {
        this.isSubscribed = this.subscriptionService.isSubscribed(stream.uploaderUrl);
      }
      this.streamService.recordView(stream);
      this.loadRelated();
    });
  }

  loadRelated(): void {
    this.streamService.getKioskStreams(0, 'Trending').subscribe(streams => {
      this.relatedStreams = streams.filter(s => s.url !== this.stream?.url).slice(0, 5);
    });
  }

  toggleLike(): void { this.liked = !this.liked; }

  toggleSubscribe(event: Event): void {
    event.stopPropagation();
    if (!this.stream?.uploaderUrl) return;
    if (this.isSubscribed) {
      this.subscriptionService.unsubscribe(this.stream.uploaderUrl);
    } else {
      this.subscriptionService.subscribe({
        serviceId: this.stream.serviceId,
        url: this.stream.uploaderUrl || '',
        name: this.stream.uploader
      });
    }
    this.isSubscribed = !this.isSubscribed;
  }

  addToPlaylist(): void {
    const playlists = this.playlistService.getPlaylists();
    playlists.subscribe(p => {
      if (p.length > 0 && this.stream) {
        this.playlistService.addStream(p[0].uid!, this.stream);
        alert(`Added to "${p[0].name}"`);
      }
    }).unsubscribe();
  }

  shareVideo(): void {
    if (this.stream) navigator.clipboard?.writeText(this.stream.url);
  }

  openInBrowser(): void {
    if (this.stream) window.open(this.stream.url, '_blank');
  }

  openChannel(): void {
    if (this.stream?.uploaderUrl) {
      this.router.navigate(['/channel'], { queryParams: { url: this.stream.uploaderUrl } });
    }
  }

  openVideo(stream: Stream): void {
    this.router.navigate(['/video'], { queryParams: { url: stream.url } });
  }

  formatDuration(s: number): string { return this.streamService.formatDuration(s); }
  formatViews(v?: number): string { return v ? this.streamService.formatViewCount(v) : ''; }
}
