import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SubscriptionService } from '../../core/services/subscription.service';
import { StreamService } from '../../core/services/stream.service';
import { Stream } from '../../core/models/stream.model';

// Converted from ChannelFragment.java + ChannelTabFragment.java
@Component({
  selector: 'app-channel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="channel-header">
        <div class="channel-banner"></div>
        <div class="channel-meta">
          <span class="material-icons channel-avatar-large">account_circle</span>
          <div class="channel-details">
            <h2>{{ channelName }}</h2>
            <div class="channel-url">{{ channelUrl }}</div>
          </div>
          <button class="subscribe-btn large" [class.subscribed]="isSubscribed" (click)="toggleSubscribe()">
            {{ isSubscribed ? '✓ Subscribed' : 'Subscribe' }}
          </button>
        </div>
        <div class="channel-tabs">
          <button class="tab-btn" [class.active]="activeTab === 'videos'" (click)="activeTab = 'videos'">Videos</button>
          <button class="tab-btn" [class.active]="activeTab === 'about'" (click)="activeTab = 'about'">About</button>
        </div>
      </div>

      <div *ngIf="activeTab === 'videos'" class="stream-list">
        <div *ngFor="let stream of streams" class="stream-card" (click)="openVideo(stream)">
          <div class="thumbnail-container">
            <img [src]="stream.thumbnailUrl || 'assets/placeholder.png'" [alt]="stream.title" class="thumbnail" loading="lazy">
            <span class="duration-badge">{{ formatDuration(stream.duration) }}</span>
          </div>
          <div class="stream-info">
            <div class="stream-title">{{ stream.title }}</div>
            <div class="stream-meta">{{ formatViews(stream.viewCount) }}</div>
          </div>
        </div>
      </div>

      <div *ngIf="activeTab === 'about'" class="about-tab">
        <p>Channel URL: <a [href]="channelUrl" target="_blank">{{ channelUrl }}</a></p>
      </div>
    </div>
  `
})
export class ChannelComponent implements OnInit {
  channelUrl = '';
  channelName = 'Channel';
  isSubscribed = false;
  activeTab = 'videos';
  streams: Stream[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private subscriptionService: SubscriptionService,
    private streamService: StreamService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.channelUrl = params['url'] || '';
      const sub = this.subscriptionService['subscriptions'].find((s: any) => s.url === this.channelUrl);
      if (sub) this.channelName = sub.name;
      this.isSubscribed = this.subscriptionService.isSubscribed(this.channelUrl);
      this.streamService.getKioskStreams(0, 'Channel').subscribe(s => this.streams = s.slice(0, 4));
    });
  }

  toggleSubscribe(): void {
    if (this.isSubscribed) {
      this.subscriptionService.unsubscribe(this.channelUrl);
    } else {
      this.subscriptionService.subscribe({ serviceId: 0, url: this.channelUrl, name: this.channelName });
    }
    this.isSubscribed = !this.isSubscribed;
  }

  openVideo(stream: Stream): void {
    this.router.navigate(['/video'], { queryParams: { url: stream.url } });
  }

  formatDuration(s: number): string { return this.streamService.formatDuration(s); }
  formatViews(v?: number): string { return v ? this.streamService.formatViewCount(v) : ''; }
}
