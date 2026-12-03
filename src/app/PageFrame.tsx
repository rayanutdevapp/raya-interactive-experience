import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface PageFrameProps {
  eyebrow: string;
  title: string;
  description: string;
  onHome: () => void;
  children: ReactNode;
}

export default function PageFrame({ eyebrow, title, description, onHome, children }: PageFrameProps) {
  return (
    <main className="kiosk-shell subpage-shell">
      <header className="subpage-topbar">
        <button className="back-button" type="button" onClick={onHome}>
          <ArrowLeft size={19} /> <span>Accueil</span>
        </button>
        <div className="brand"><img className="brand-logo" src="/assets/raya-foods-logo.svg" alt="Raya Nuts" /></div>
      </header>
      <section className="subpage-heading">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="intro">{description}</p>
      </section>
      {children}
      <footer>Raya Nuts · Découvrez · Jouez · Partagez</footer>
    </main>
  );
}

