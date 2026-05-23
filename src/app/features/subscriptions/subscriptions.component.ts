import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SubscriptionService } from '../../core/services/subscription.service';
import { Channel } from '../../core/models/channel.model';

// Converted from SubscriptionFragment.java + ChannelFragment.java
@Component({
  selector: 'app-subscriptions',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2><span class="material-icons">subscriptions</span> Subscriptions</h2>
        <span class="count-badge">{{ channels.length }}</span>
      </div>

      <div *ngIf="channels.length === 0" class="empty-state">
        <span class="material-icons empty-icon">subscriptions</span>
        <p>No subscriptions yet</p>
        <p class="empty-hint">Subscribe to channels to see them here</p>
      </div>

      <div class="channel-list">
        <div *ngFor="let channel of channels" class="channel-card" (click)="openChannel(channel)">
          <div class="channel-avatar">
            <img *ngIf="channel.avatarUrl" [src]="channel.avatarUrl" [alt]="channel.name" class="avatar-img">
            <span *ngIf="!channel.avatarUrl" class="material-icons avatar-placeholder">account_circle</span>
          </div>
          <div class="channel-info">
            <div class="channel-name">{{ channel.name }}</div>
            <div class="channel-subs" *ngIf="channel.subscriberCount">
              {{ formatSubscribers(channel.subscriberCount) }} subscribers
            </div>
          </div>
          <button class="unsubscribe-btn" (click)="unsubscribe($event, channel)">
            <span class="material-icons">close</span>
          </button>
        </div>
      </div>
    </div>
  `
})
export class SubscriptionsComponent implements OnInit {
  channels: Channel[] = [];

  constructor(private subscriptionService: SubscriptionService, private router: Router) {}

  ngOnInit(): void {
    this.subscriptionService.getSubscriptions().subscribe(c => this.channels = c);
  }

  openChannel(channel: Channel): void {
    this.router.navigate(['/channel'], { queryParams: { url: channel.url } });
  }

  unsubscribe(event: Event, channel: Channel): void {
    event.stopPropagation();
    this.subscriptionService.unsubscribe(channel.url);
  }

  formatSubscribers(count: number): string {
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
    return count.toString();
  }
}
