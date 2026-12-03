import { lazy, Suspense, useEffect, useState } from 'react';
import HomePage from '../features/home/HomePage';
import AdminScreen from '../features/admin/AdminScreen';
import SocialScreen from '../features/social/SocialScreen';
import SurveyScreen from '../features/survey/SurveyScreen';
import { useLanguage } from '../i18n/LanguageContext';

const CatalogScreen = lazy(() => import('../features/catalog/CatalogScreen'));

type Screen = 'home' | 'catalog' | 'survey' | 'social' | 'admin';
const screens = new Set<Screen>(['home', 'catalog', 'survey', 'social', 'admin']);

function readScreen(): Screen {
  const route = window.location.hash.replace(/^#\/?/, '') as Screen;
  return screens.has(route) ? route : 'home';
}

export default function App() {
  const { t } = useLanguage();
  const [screen, setScreen] = useState<Screen>(readScreen);

  useEffect(() => {
    const syncScreen = () => setScreen(readScreen());
    window.addEventListener('hashchange', syncScreen);
    return () => window.removeEventListener('hashchange', syncScreen);
  }, []);

  const navigate = (next: Screen) => {
    window.location.hash = next === 'home' ? '#/' : `#/${next}`;
  };

  if (screen === 'catalog') return <Suspense fallback={<main className="kiosk-shell"><p className="intro">{t('loadingPage')}</p></main>}><CatalogScreen onHome={() => navigate('home')} /></Suspense>;
  if (screen === 'survey') return <SurveyScreen onHome={() => navigate('home')} />;
  if (screen === 'social') return <SocialScreen onHome={() => navigate('home')} />;
  if (screen === 'admin') return <AdminScreen onHome={() => navigate('home')} />;
  return <HomePage onNavigate={navigate} />;
}

