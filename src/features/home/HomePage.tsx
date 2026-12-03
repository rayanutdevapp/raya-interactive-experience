import { ArrowUpRight, ClipboardList, Gamepad2, PackageSearch, Share2 } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { TranslationKey } from '../../i18n/LanguageContext';
import LanguageSwitcher from '../../i18n/LanguageSwitcher';

const items = [
  { number: '01', title: 'play', detail: 'playDetail', href: 'https://raya-nuts-game.vercel.app/', Icon: Gamepad2 },
  { number: '02', title: 'discover', detail: 'discoverDetail', route: 'catalog', Icon: PackageSearch },
  { number: '03', title: 'feedback', detail: 'feedbackDetail', route: 'survey', Icon: ClipboardList },
  { number: '04', title: 'follow', detail: 'followDetail', route: 'social', Icon: Share2 },
] as const;

interface HomePageProps {
  onNavigate: (screen: 'catalog' | 'survey' | 'social') => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const { t } = useLanguage();
  return <main className="kiosk-shell">
    <header className="home-topbar"><div className="brand"><img className="brand-logo" src="/assets/raya-foods-logo.svg" alt="Raya Nuts" /></div><LanguageSwitcher /></header>
    <section className="welcome"><p className="eyebrow">{t('eventEyebrow')}</p><h1>{t('welcomeStart')}<br/><em>{t('welcomeEmphasis')}</em></h1><p className="intro">{t('homeIntro')}</p></section>
    <nav className="experience-grid" aria-label={t('homeCardsLabel')}>{items.map((item)=>{
      const content=<><span className="card-number">{item.number}</span><span className="card-copy"><span className="card-icon"><item.Icon size={19} strokeWidth={1.8} /></span><strong>{t(item.title as TranslationKey)}</strong><small>{t(item.detail as TranslationKey)}</small></span><ArrowUpRight className="card-arrow" size={22} aria-hidden="true" /></>;
      return 'href' in item
        ? <a className="experience-card" key={item.number} href={item.href} target="_blank" rel="noopener noreferrer">{content}</a>
        : <button className="experience-card" key={item.number} type="button" onClick={() => onNavigate(item.route)}>{content}</button>;
    })}</nav>
    <footer>{t('tagline')} <a className="admin-access" href="#/admin">{t('admin')}</a></footer>
  </main>;
}

