import { useRegisterSW } from 'virtual:pwa-register/preact';
import { useHashRoute } from './hooks';
import { TodayScreen } from './screens/Today';
import { WeekScreen } from './screens/Week';
import { HistoryScreen } from './screens/History';
import { LibraryScreen } from './screens/Library';
import { SettingsScreen } from './screens/Settings';
import { ClipGallery } from './screens/ClipGallery';

const TABS = [
  { id: 'today', label: 'Today', icon: '●' },
  { id: 'week', label: 'Week', icon: '▦' },
  { id: 'history', label: 'History', icon: '◷' },
  { id: 'library', label: 'Library', icon: '☰' },
  { id: 'settings', label: 'Settings', icon: '⚙' }
];

function UpdateBanner() {
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW();
  if (!needRefresh) return null;
  return (
    <button class="update-banner" onClick={() => updateServiceWorker(true)}>
      Update available. Tap to reload.
    </button>
  );
}

export function App() {
  const route = useHashRoute();
  let screen;
  switch (route) {
    case 'week': screen = <WeekScreen />; break;
    case 'history': screen = <HistoryScreen />; break;
    case 'library': screen = <LibraryScreen />; break;
    case 'settings': screen = <SettingsScreen />; break;
    case 'dev-clips': screen = <ClipGallery />; break;
    default: screen = <TodayScreen />;
  }
  return (
    <div class="shell">
      <UpdateBanner />
      <main class="content">{screen}</main>
      <nav class="tabbar">
        {TABS.map((t) => (
          <a key={t.id} href={`#/${t.id}`} class={route === t.id || (t.id === 'today' && !TABS.some((x) => x.id === route)) ? 'tab active' : 'tab'}>
            <span class="tab-icon" aria-hidden="true">{t.icon}</span>
            <span>{t.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
