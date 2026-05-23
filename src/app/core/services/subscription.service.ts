import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Channel } from '../models/channel.model';

/**
 * Converted from:
 * - SubscriptionDAO.kt
 * - SubscriptionManager.kt (local/remote)
 * - ChannelFragment.java (subscribe/unsubscribe actions)
 */
@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private subscriptions: Channel[] = [
    { uid: 1, serviceId: 0, url: 'https://youtube.com/@rickastley', name: 'Rick Astley', subscriberCount: 3800000, avatarUrl: 'https://yt3.googleusercontent.com/yti/AGSGCPt7H6NQA_FV4UZK7rH5q3Y8n0gfHJ_xpb7HtFsU=s88-c-k-c0x00ffffff-no-rj' },
    { uid: 2, serviceId: 0, url: 'https://youtube.com/@LinusTechTips', name: 'Linus Tech Tips', subscriberCount: 15700000, avatarUrl: '' },
    { uid: 3, serviceId: 0, url: 'https://youtube.com/@veritasium', name: 'Veritasium', subscriberCount: 14600000, avatarUrl: '' },
    { uid: 4, serviceId: 0, url: 'https://youtube.com/@kurzgesagt', name: 'Kurzgesagt', subscriberCount: 22000000, avatarUrl: '' },
  ];

  private subscriptions$ = new BehaviorSubject<Channel[]>(this.subscriptions);

  // Converted from SubscriptionDAO.kt getAll()
  getSubscriptions(): Observable<Channel[]> {
    return this.subscriptions$.asObservable();
  }

  // Converted from SubscriptionManager.kt subscribeImplicitly()
  subscribe(channel: Channel): void {
    if (!this.isSubscribed(channel.url)) {
      const newChannel = { ...channel, uid: Date.now() };
      this.subscriptions.push(newChannel);
      this.subscriptions$.next([...this.subscriptions]);
    }
  }

  // Converted from SubscriptionManager.kt unsubscribe()
  unsubscribe(url: string): void {
    this.subscriptions = this.subscriptions.filter(s => s.url !== url);
    this.subscriptions$.next([...this.subscriptions]);
  }

  // Converted from SubscriptionDAO.kt isSubscribed()
  isSubscribed(url: string): boolean {
    return this.subscriptions.some(s => s.url === url);
  }

  getSubscriptionCount(): number {
    return this.subscriptions.length;
  }
}
