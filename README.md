# NewPipe Angular 20

A web application conversion of the [NewPipe](https://github.com/TeamNewPipe/NewPipe) Android app,
built with **Angular 20** and Angular Material.

## Android → Angular Conversion Map

| Android (Kotlin/Java) | Angular (TypeScript) |
|---|---|
| `MainActivity.java` | `AppComponent` + `app.routes.ts` |
| `MainFragment.java` (tabs) | Angular Router + sidebar nav |
| `DrawerLayout` (drawer_layout.xml) | `AppComponent` sidenav |
| `toolbar_layout.xml` | `.toolbar` in AppComponent |
| `VideoDetailFragment.java` | `VideoDetailComponent` |
| `SearchFragment.java` | `SearchComponent` |
| `ChannelFragment.java` | `ChannelComponent` |
| `KioskFragment.java` | `HomeComponent` |
| `FeedFragment` | `FeedComponent` |
| `SubscriptionFragment` | `SubscriptionsComponent` |
| `PlaylistFragment.java` | `PlaylistsComponent` |
| `HistoryFragment` | `HistoryComponent` |
| `DownloadActivity.java` | `DownloadsComponent` |
| `SettingsActivity` | `SettingsComponent` |
| `SubscriptionDAO.kt` | `SubscriptionService` |
| `StreamDAO.kt` + `HistoryRecordManager.kt` | `StreamService` |
| `SearchHistoryDAO.kt` | `SearchService` |
| `PlaylistDAO.kt` + `LocalPlaylistManager.kt` | `PlaylistService` |
| `ServiceHelper.kt` | `StreamingServiceService` |
| `StreamEntity.kt`, `SubscriptionEntity.kt`, etc. | TypeScript interfaces in `core/models/` |
| `res/values/colors.xml` + `styles.xml` | `styles.scss` CSS variables |
| `res/layout/*.xml` | Component templates |
| `ViewPager` + `TabLayout` | Angular Router |
| `RecyclerView` + Adapters | `*ngFor` directives |
| `LiveData` / `Flow` | `Observable` (RxJS) |
| `ViewModel` | Injectable `@Service` |
| `Room Database` | In-memory services (swap with real API) |
| `Retrofit` API calls | `HttpClient` services |

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── models/          # TypeScript interfaces (from Kotlin data classes)
│   │   │   ├── stream.model.ts
│   │   │   ├── channel.model.ts
│   │   │   ├── playlist.model.ts
│   │   │   ├── feed.model.ts
│   │   │   └── search.model.ts
│   │   └── services/        # Business logic (from ViewModels/DAOs)
│   │       ├── stream.service.ts
│   │       ├── subscription.service.ts
│   │       ├── search.service.ts
│   │       ├── playlist.service.ts
│   │       └── streaming-service.service.ts
│   ├── features/            # Page components (from Fragments/Activities)
│   │   ├── home/            # KioskFragment → HomeComponent
│   │   ├── search/          # SearchFragment → SearchComponent
│   │   ├── video-detail/    # VideoDetailFragment → VideoDetailComponent
│   │   ├── channel/         # ChannelFragment → ChannelComponent
│   │   ├── feed/            # FeedFragment → FeedComponent
│   │   ├── subscriptions/   # SubscriptionFragment → SubscriptionsComponent
│   │   ├── playlists/       # PlaylistFragment → PlaylistsComponent
│   │   ├── history/         # HistoryFragment → HistoryComponent
│   │   ├── downloads/       # DownloadActivity → DownloadsComponent
│   │   └── settings/        # SettingsActivity → SettingsComponent
│   ├── app.component.ts     # MainActivity → AppComponent (shell + drawer)
│   ├── app.config.ts        # Application providers
│   └── app.routes.ts        # NavigationHelper → Angular Router
└── styles.scss              # res/values/colors.xml + styles.xml → CSS variables
```

## Getting Started

```bash
npm install
ng serve
```

Open http://localhost:4200

## Connecting to a Real Backend

The services use mock data. To connect to a real backend:

1. Replace mock data in `stream.service.ts` with actual `HttpClient` calls to a
   NewPipe Extractor API (e.g. [NewPipe Extractor](https://github.com/TeamNewPipe/NewPipeExtractor))
2. Replace in-memory storage in each service with IndexedDB or a backend API
3. The models are already typed to match the NewPipe data structures

## Theme

Matches NewPipe's dark theme:
- Background: `#111111`
- Surface: `#1c1c1c`
- Primary (red): `#e53935`
- Text: `#f5f5f5`

The sidebar collapses into a hamburger menu on mobile, matching the Android drawer navigation.
