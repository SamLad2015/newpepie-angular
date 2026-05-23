import { Component, OnInit, signal } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StreamingServiceService } from './core/services/streaming-service.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

// Converted from MainActivity.java drawer navigation + MainFragment.java tabs
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <div class="app-shell" [class.drawer-open]="drawerOpen()">
      <!-- Sidebar overlay (converted from DrawerLayout) -->
      <div class="drawer-overlay" (click)="closeDrawer()"></div>

      <!-- Left drawer (converted from drawer_layout.xml + drawer_header.xml) -->
      <nav class="drawer" role="navigation" aria-label="Main navigation">
        <div class="drawer-header">
          <div class="drawer-logo">
            <div class="logo-icon">
              <svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
                <path d="M21.582,6.186c-0.23-0.86-0.908-1.538-1.768-1.768C18.254,4,12,4,12,4S5.746,4,4.186,4.418
                  c-0.86,0.23-1.538,0.908-1.768,1.768C2,7.746,2,12,2,12s0,4.254,0.418,5.814c0.23,0.86,0.908,1.538,1.768,1.768
                  C5.746,20,12,20,12,20s6.254,0,7.814-0.418c0.861-0.23,1.538-0.908,1.768-1.768C22,16.254,22,12,22,12
                  S22,7.746,21.582,6.186z M10,15.464V8.536L16,12L10,15.464z"/>
              </svg>
            </div>
            <div class="logo-text">
              <span class="app-name">NewPipe</span>
              <span class="app-tagline">Web</span>
            </div>
          </div>

          <!-- Service selector (converted from instance_spinner_layout.xml) -->
          <div class="service-selector">
            <select [(ngModel)]="selectedServiceId" (change)="onServiceChange()" class="service-select">
              <option *ngFor="let svc of services" [value]="svc.id">{{ svc.name }}</option>
            </select>
          </div>
        </div>

        <!-- Nav items (converted from drawer navigation menu) -->
        <ul class="nav-list">
          <li *ngFor="let item of mainNavItems" class="nav-item">
            <a [routerLink]="item.route" routerLinkActive="active" class="nav-link" (click)="closeDrawer()">
              <span class="material-icons nav-icon">{{ item.icon }}</span>
              <span class="nav-label">{{ item.label }}</span>
            </a>
          </li>
        </ul>

        <div class="nav-divider"></div>

        <ul class="nav-list">
          <li *ngFor="let item of secondaryNavItems" class="nav-item">
            <a [routerLink]="item.route" routerLinkActive="active" class="nav-link" (click)="closeDrawer()">
              <span class="material-icons nav-icon">{{ item.icon }}</span>
              <span class="nav-label">{{ item.label }}</span>
            </a>
          </li>
        </ul>
      </nav>

      <!-- Main content area -->
      <div class="main-content">
        <!-- Top toolbar (converted from toolbar_layout.xml) -->
        <header class="toolbar">
          <button class="toolbar-btn" (click)="toggleDrawer()" aria-label="Open menu">
            <span class="material-icons">menu</span>
          </button>

          <div class="toolbar-search" (click)="goToSearch()">
            <span class="material-icons search-icon">search</span>
            <span class="search-placeholder">Search videos, channels...</span>
          </div>

          <button class="toolbar-btn" aria-label="More options">
            <span class="material-icons">more_vert</span>
          </button>
        </header>

        <!-- Router outlet (converted from fragment_holder) -->
        <main class="content-area">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: []
})
export class AppComponent implements OnInit {
  drawerOpen = signal(false);
  selectedServiceId = 0;

  mainNavItems: NavItem[] = [
    { label: 'What\'s New', route: '/home', icon: 'home' },
    { label: 'Feed', route: '/feed', icon: 'rss_feed' },
    { label: 'Subscriptions', route: '/subscriptions', icon: 'subscriptions' },
    { label: 'Bookmarks', route: '/playlists', icon: 'bookmark' },
    { label: 'History', route: '/history', icon: 'history' },
    { label: 'Downloads', route: '/downloads', icon: 'download' },
  ];

  secondaryNavItems: NavItem[] = [
    { label: 'Settings', route: '/settings', icon: 'settings' },
  ];

  services: { id: number; name: string }[] = [];

  constructor(
    private router: Router,
    private streamingService: StreamingServiceService
  ) {}

  ngOnInit(): void {
    this.services = this.streamingService.getServices();
    this.streamingService.selectedServiceId.subscribe(id => {
      this.selectedServiceId = id;
    });
  }

  toggleDrawer(): void { this.drawerOpen.set(!this.drawerOpen()); }
  closeDrawer(): void { this.drawerOpen.set(false); }

  onServiceChange(): void {
    this.streamingService.selectService(+this.selectedServiceId);
  }

  goToSearch(): void {
    this.router.navigate(['/search']);
  }
}
