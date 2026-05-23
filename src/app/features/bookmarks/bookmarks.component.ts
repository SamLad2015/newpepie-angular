import { Component, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StreamService } from '../../services/stream.service';
import { Playlist } from '../../models';

@Component({
  selector: 'app-bookmarks',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bookmarks-page">
      <div class="page-header">
        <h2>Bookmarks</h2>
        <button class="fab-btn" (click)="createPlaylist()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New playlist
        </button>
      </div>

      <div class="loading-row" *ngIf="loading()">
        <div class="spinner"></div> Loading playlists…
      </div>

      <div class="empty-state" *ngIf="!loading() && playlists().length === 0">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.3">
          <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
        </svg>
        <p>No playlists yet</p>
        <span>Create a playlist to save videos for later.</span>
        <button class="action-btn" (click)="createPlaylist()">Create playlist</button>
      </div>

      <div class="playlists-grid" *ngIf="!loading() && playlists().length > 0">
        <div class="playlist-card"
             *ngFor="let p of playlists(); trackBy: trackById"
             (click)="openPlaylist(p)">
          <div class="playlist-thumb-wrap">
            <img [src]="p.thumbnailUrl || 'assets/placeholder.jpg'"
                 [alt]="p.name" class="playlist-thumb" />
            <div class="count-badge">{{ p.streamCount }} videos</div>
          </div>
          <div class="playlist-info">
            <span class="playlist-name">{{ p.name }}</span>
            <div class="playlist-meta">
              <span class="playlist-type">{{ p.isLocal ? 'Local' : p.uploaderName }}</span>
            </div>
          </div>
          <button class="more-btn" (click)="playlistMenu(p, $event)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/>
              <circle cx="12" cy="19" r="1.5"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .bookmarks-page { min-height: 100%; }
    .page-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 16px;
      border-bottom: 1px solid var(--np-border);
    }
    .page-header h2 { margin: 0; font-size: 18px; font-weight: 500; color: var(--np-text); }
    .fab-btn {
      display: flex; align-items: center; gap: 6px;
      padding: 8px 16px;
      background: var(--np-accent); color: #fff;
      border: none; border-radius: 20px;
      font-size: 14px; font-weight: 500; cursor: pointer;
    }
    .playlists-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
      padding: 16px;
    }
    .playlist-card {
      display: flex; flex-direction: column;
      border-radius: 8px; overflow: hidden;
      cursor: pointer; position: relative;
      transition: background 0.12s;
    }
    .playlist-card:hover { background: var(--np-surface-hover); }
    .playlist-thumb-wrap { position: relative; aspect-ratio: 16/9; }
    .playlist-thumb { width: 100%; height: 100%; object-fit: cover; border-radius: 8px; }
    .count-badge {
      position: absolute; bottom: 6px; right: 6px;
      background: rgba(0,0,0,0.85); color: #fff;
      font-size: 11px; padding: 2px 6px; border-radius: 3px;
    }
    .playlist-info { padding: 8px 4px; flex: 1; }
    .playlist-name { display: block; font-size: 14px; font-weight: 500; color: var(--np-text); }
    .playlist-meta { margin-top: 2px; }
    .playlist-type { font-size: 12px; color: var(--np-text-secondary); }
    .more-btn {
      position: absolute; top: 8px; right: 8px;
      background: rgba(0,0,0,0.6); border: none;
      color: #fff; border-radius: 50%;
      width: 28px; height: 28px;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; opacity: 0; transition: opacity 0.15s;
    }
    .playlist-card:hover .more-btn { opacity: 1; }
    .loading-row {
      display: flex; align-items: center; gap: 12px;
      padding: 24px 16px; color: var(--np-text-secondary);
    }
    .spinner {
      width: 20px; height: 20px;
      border: 2px solid var(--np-border);
      border-top-color: var(--np-accent);
      border-radius: 50%; animation: spin 0.7s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .empty-state {
      display: flex; flex-direction: column; align-items: center;
      padding: 60px 20px; gap: 8px; color: var(--np-text-secondary); text-align: center;
    }
    .empty-state p { font-size: 16px; font-weight: 500; color: var(--np-text); margin: 8px 0 0; }
    .action-btn {
      margin-top: 16px; padding: 10px 24px;
      background: var(--np-accent); color: #fff;
      border: none; border-radius: 6px; font-size: 14px;
      cursor: pointer; font-weight: 500;
    }
  `],
})
export class BookmarksComponent implements OnInit {
  private streamService = inject(StreamService);
  private router = inject(Router);

  playlists = signal<Playlist[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.streamService.loadPlaylists().subscribe({
      next: (p) => { this.playlists.set(p); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openPlaylist(p: Playlist) {
    if (p.isLocal) {
      this.router.navigate(['/playlist', 0, p.uid]);
    } else {
      this.router.navigate(['/playlist', p.serviceId, encodeURIComponent(p.url!)]);
    }
  }

  createPlaylist() {
    const name = prompt('Playlist name:');
    if (!name) return;
    this.streamService.createPlaylist(name).subscribe({
      next: (p) => this.playlists.update((list) => [...list, p]),
    });
  }

  playlistMenu(p: Playlist, e: Event) {
    e.stopPropagation();
    // TODO: open context menu (rename, delete, share, etc.)
  }

  trackById(_: number, p: Playlist) { return p.uid; }
}
