import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StreamItem, StreamType } from '../../models';
import { DurationPipe, ShortCountPipe } from '../pipes';

@Component({
  selector: 'app-stream-card',
  standalone: true,
  imports: [CommonModule, RouterLink, DurationPipe, ShortCountPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stream-card" [class.watched]="stream.watchedPercent === 100"
         (click)="onStreamClick()">
      <div class="thumbnail-wrap">
        <img
          [src]="stream.thumbnailUrl || 'assets/placeholder.jpg'"
          [alt]="stream.title"
          class="thumbnail"
          loading="lazy"
        />
        <span class="duration-badge"
              [class.live-badge]="stream.isLive">
          {{ stream.isLive ? 'LIVE' : (stream.duration | duration) }}
        </span>
        <div class="progress-bar" *ngIf="stream.watchedPercent && stream.watchedPercent > 0 && !stream.isLive">
          <div class="progress-fill" [style.width.%]="stream.watchedPercent"></div>
        </div>
      </div>

      <div class="stream-info">
        <div class="uploader-avatar" *ngIf="compact">
          <img [src]="stream.uploaderAvatarUrl || 'assets/avatar.jpg'"
               [alt]="stream.uploaderName" />
        </div>
        <div class="text-meta">
          <h3 class="stream-title" [title]="stream.title">{{ stream.title }}</h3>
          <div class="meta-row">
            <span class="uploader-name">{{ stream.uploaderName }}</span>
            <span class="meta-dot" *ngIf="stream.viewCount">·</span>
            <span class="view-count" *ngIf="stream.viewCount">
              {{ stream.viewCount | shortCount }} views
            </span>
            <span class="meta-dot" *ngIf="stream.uploadDate">·</span>
            <span class="upload-date">{{ stream.uploadDate }}</span>
          </div>
        </div>
        <button class="more-btn" (click)="onMore($event)" aria-label="More options">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/>
            <circle cx="12" cy="19" r="1.5"/>
          </svg>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .stream-card {
      display: flex;
      flex-direction: column;
      cursor: pointer;
      border-radius: 8px;
      overflow: hidden;
      transition: background 0.15s;
    }
    .stream-card:hover { background: var(--np-surface-hover); }
    .stream-card.watched .thumbnail { opacity: 0.6; }

    .thumbnail-wrap {
      position: relative;
      aspect-ratio: 16/9;
      background: #000;
      overflow: hidden;
    }
    .thumbnail {
      width: 100%; height: 100%;
      object-fit: cover;
      display: block;
    }
    .duration-badge {
      position: absolute; bottom: 6px; right: 6px;
      background: rgba(0,0,0,0.85);
      color: #fff;
      font-size: 12px;
      font-weight: 500;
      padding: 2px 5px;
      border-radius: 3px;
    }
    .live-badge { background: #e53935 !important; }

    .progress-bar {
      position: absolute; bottom: 0; left: 0; right: 0;
      height: 3px;
      background: rgba(255,255,255,0.3);
    }
    .progress-fill {
      height: 100%;
      background: var(--np-accent);
    }

    .stream-info {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 4px 8px;
    }
    .uploader-avatar img {
      width: 36px; height: 36px;
      border-radius: 50%;
      flex-shrink: 0;
      object-fit: cover;
    }
    .text-meta { flex: 1; min-width: 0; }
    .stream-title {
      font-size: 14px;
      font-weight: 500;
      line-height: 1.4;
      margin: 0 0 4px;
      color: var(--np-text);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .meta-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 4px;
      font-size: 12px;
      color: var(--np-text-secondary);
    }
    .meta-dot { opacity: 0.5; }
    .more-btn {
      background: none; border: none;
      color: var(--np-text-secondary);
      cursor: pointer;
      padding: 4px;
      border-radius: 50%;
      flex-shrink: 0;
      display: flex; align-items: center;
      opacity: 0;
      transition: opacity 0.15s;
    }
    .stream-card:hover .more-btn { opacity: 1; }
  `],
})
export class StreamCardComponent {
  @Input({ required: true }) stream!: StreamItem;
  @Input() compact = true;
  @Output() streamClick = new EventEmitter<StreamItem>();
  @Output() moreClick = new EventEmitter<StreamItem>();

  onStreamClick() { this.streamClick.emit(this.stream); }
  onMore(e: Event) {
    e.stopPropagation();
    this.moreClick.emit(this.stream);
  }
}
