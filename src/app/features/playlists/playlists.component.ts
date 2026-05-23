import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlaylistService } from '../../core/services/playlist.service';
import { LocalPlaylist } from '../../core/models/playlist.model';

// Converted from PlaylistFragment.java + BookmarksFragment
@Component({
  selector: 'app-playlists',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2><span class="material-icons">bookmark</span> Bookmarks & Playlists</h2>
        <button class="primary-btn" (click)="showCreateDialog = true">
          <span class="material-icons">add</span> New
        </button>
      </div>

      <!-- Create dialog -->
      <div *ngIf="showCreateDialog" class="dialog-overlay" (click)="showCreateDialog = false">
        <div class="dialog" (click)="$event.stopPropagation()">
          <h3>New Playlist</h3>
          <input type="text" class="dialog-input" placeholder="Playlist name" [(ngModel)]="newPlaylistName" (keyup.enter)="createPlaylist()">
          <div class="dialog-actions">
            <button (click)="showCreateDialog = false">Cancel</button>
            <button class="primary-btn" (click)="createPlaylist()">Create</button>
          </div>
        </div>
      </div>

      <div *ngIf="playlists.length === 0" class="empty-state">
        <span class="material-icons empty-icon">playlist_add</span>
        <p>No playlists yet</p>
      </div>

      <div class="playlist-grid">
        <div *ngFor="let playlist of playlists" class="playlist-card">
          <div class="playlist-thumbnail">
            <span class="material-icons">queue_music</span>
          </div>
          <div class="playlist-info">
            <div class="playlist-name">{{ playlist.name }}</div>
            <div class="playlist-count">{{ playlist.streamCount || 0 }} videos</div>
          </div>
          <button class="danger-icon-btn" (click)="deletePlaylist(playlist)">
            <span class="material-icons">delete</span>
          </button>
        </div>
      </div>
    </div>
  `
})
export class PlaylistsComponent implements OnInit {
  playlists: LocalPlaylist[] = [];
  showCreateDialog = false;
  newPlaylistName = '';

  constructor(private playlistService: PlaylistService) {}

  ngOnInit(): void {
    this.playlistService.getPlaylists().subscribe(p => this.playlists = p);
  }

  createPlaylist(): void {
    if (this.newPlaylistName.trim()) {
      this.playlistService.createPlaylist(this.newPlaylistName.trim());
      this.newPlaylistName = '';
      this.showCreateDialog = false;
    }
  }

  deletePlaylist(p: LocalPlaylist): void {
    if (p.uid && confirm(`Delete "${p.name}"?`)) this.playlistService.deletePlaylist(p.uid);
  }
}
