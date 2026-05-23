import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface StreamingService {
  id: number;
  name: string;
  baseUrl: string;
}

// Converted from ServiceHelper.kt - maps streaming service selection
@Injectable({ providedIn: 'root' })
export class StreamingServiceService {
  private readonly services: StreamingService[] = [
    { id: 0, name: 'YouTube', baseUrl: 'https://www.youtube.com' },
    { id: 1, name: 'SoundCloud', baseUrl: 'https://soundcloud.com' },
    { id: 2, name: 'media.ccc.de', baseUrl: 'https://media.ccc.de' },
    { id: 3, name: 'PeerTube', baseUrl: 'https://framatube.org' },
    { id: 4, name: 'Bandcamp', baseUrl: 'https://bandcamp.com' }
  ];

  private selectedServiceId$ = new BehaviorSubject<number>(0);
  selectedServiceId = this.selectedServiceId$.asObservable();

  getServices(): StreamingService[] {
    return this.services;
  }

  getService(id: number): StreamingService | undefined {
    return this.services.find(s => s.id === id);
  }

  selectService(id: number): void {
    this.selectedServiceId$.next(id);
  }

  getCurrentServiceId(): number {
    return this.selectedServiceId$.value;
  }
}
