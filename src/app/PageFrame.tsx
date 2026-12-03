import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import LanguageSwitcher from '../i18n/LanguageSwitcher';

interface PageFrameProps {
  eyebrow: string;
  title: string;
  description: string;
  onHome: () => void;
  children: ReactNode;
}

export default function PageFrame({ eyebrow, title, description, onHome, children }: PageFrameProps) {
  const { t } = useLanguage();
  return (
    <main className="kiosk-shell subpage-shell">
      <header className="subpage-topbar">
        <button className="back-button" type="button" onClick={onHome}>
          <ArrowLeft size={19} /> <span>{t('home')}</span>
        </button>
        <div className="brand"><img className="brand-logo" src="/assets/raya-foods-logo.svg" alt="Raya Nuts" /></div>
        <LanguageSwitcher />
      </header>
      <section className="subpage-heading">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="intro">{description}</p>
      </section>
      {children}
      <footer>{t('tagline')}</footer>
    </main>
  );
}
