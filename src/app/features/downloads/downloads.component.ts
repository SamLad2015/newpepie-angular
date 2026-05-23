import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

// Converted from DownloadActivity.java + MissionsFragment.java
@Component({
  selector: 'app-downloads',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2><span class="material-icons">download</span> Downloads</h2>
      </div>
      <div class="empty-state">
        <span class="material-icons empty-icon">download_done</span>
        <p>No downloads</p>
        <p class="empty-hint">Video downloads are not available in the web version. Open videos in the browser to download.</p>
      </div>
    </div>
  `
})
export class DownloadsComponent {}
