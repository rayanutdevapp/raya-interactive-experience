import { useEffect, useState } from 'react';
import CatalogScreen from '../features/catalog/CatalogScreen';
import GameScreen from '../features/game/GameScreen';
import HomePage from '../features/home/HomePage';
import SocialScreen from '../features/social/SocialScreen';
import SurveyScreen from '../features/survey/SurveyScreen';

type Screen = 'home' | 'game' | 'catalog' | 'survey' | 'social';
const screens = new Set<Screen>(['home', 'game', 'catalog', 'survey', 'social']);

function readScreen(): Screen {
  const route = window.location.hash.replace(/^#\/?/, '') as Screen;
  return screens.has(route) ? route : 'home';
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(readScreen);

  useEffect(() => {
    const syncScreen = () => setScreen(readScreen());
    window.addEventListener('hashchange', syncScreen);
    return () => window.removeEventListener('hashchange', syncScreen);
  }, []);

  const navigate = (next: Screen) => {
    window.location.hash = next === 'home' ? '#/' : `#/${next}`;
  };

  if (screen === 'game') return <GameScreen onHome={() => navigate('home')} />;
  if (screen === 'catalog') return <CatalogScreen onHome={() => navigate('home')} />;
  if (screen === 'survey') return <SurveyScreen onHome={() => navigate('home')} />;
  if (screen === 'social') return <SocialScreen onHome={() => navigate('home')} />;
  return <HomePage onNavigate={navigate} />;
}

