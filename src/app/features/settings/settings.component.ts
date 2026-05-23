import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Converted from SettingsActivity + preference XML files
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2><span class="material-icons">settings</span> Settings</h2>
      </div>

      <div class="settings-group">
        <h3 class="settings-group-title">Content</h3>
        <div class="setting-item">
          <label>Default streaming service</label>
          <select [(ngModel)]="defaultService" class="setting-select">
            <option value="0">YouTube</option>
            <option value="1">SoundCloud</option>
            <option value="3">PeerTube</option>
          </select>
        </div>
        <div class="setting-item">
          <label>Default resolution</label>
          <select [(ngModel)]="defaultResolution" class="setting-select">
            <option value="1080">1080p</option>
            <option value="720">720p</option>
            <option value="480">480p</option>
            <option value="360">360p</option>
          </select>
        </div>
      </div>

      <div class="settings-group">
        <h3 class="settings-group-title">Appearance</h3>
        <div class="setting-item">
          <label>Theme</label>
          <select [(ngModel)]="theme" class="setting-select">
            <option value="dark">Dark</option>
            <option value="light">Light</option>
            <option value="black">Black (AMOLED)</option>
          </select>
        </div>
        <div class="setting-item">
          <label>Thumbnail quality</label>
          <select [(ngModel)]="thumbnailQuality" class="setting-select">
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      <div class="settings-group">
        <h3 class="settings-group-title">History</h3>
        <div class="setting-item toggle-item">
          <label>Enable watch history</label>
          <label class="toggle-switch">
            <input type="checkbox" [(ngModel)]="watchHistory">
            <span class="toggle-slider"></span>
          </label>
        </div>
        <div class="setting-item toggle-item">
          <label>Enable search history</label>
          <label class="toggle-switch">
            <input type="checkbox" [(ngModel)]="searchHistory">
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <div class="settings-group">
        <h3 class="settings-group-title">About</h3>
        <div class="setting-item">
          <label>NewPipe Web</label>
          <span class="setting-value">v1.0.0 (Angular 20)</span>
        </div>
        <div class="setting-item">
          <label>Based on</label>
          <span class="setting-value">NewPipe Android App</span>
        </div>
      </div>
    </div>
  `
})
export class SettingsComponent {
  defaultService = '0';
  defaultResolution = '720';
  theme = 'dark';
  thumbnailQuality = 'medium';
  watchHistory = true;
  searchHistory = true;
}
