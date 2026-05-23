import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },
  { path: 'search', loadComponent: () => import('./features/search/search.component').then(m => m.SearchComponent) },
  { path: 'video', loadComponent: () => import('./features/video-detail/video-detail.component').then(m => m.VideoDetailComponent) },
  { path: 'channel', loadComponent: () => import('./features/channel/channel.component').then(m => m.ChannelComponent) },
  { path: 'feed', loadComponent: () => import('./features/feed/feed.component').then(m => m.FeedComponent) },
  { path: 'subscriptions', loadComponent: () => import('./features/subscriptions/subscriptions.component').then(m => m.SubscriptionsComponent) },
  { path: 'playlists', loadComponent: () => import('./features/playlists/playlists.component').then(m => m.PlaylistsComponent) },
  { path: 'history', loadComponent: () => import('./features/history/history.component').then(m => m.HistoryComponent) },
  { path: 'downloads', loadComponent: () => import('./features/downloads/downloads.component').then(m => m.DownloadsComponent) },
  { path: 'settings', loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent) },
  { path: '**', redirectTo: 'home' }
];
