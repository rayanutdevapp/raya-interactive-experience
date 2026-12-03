import { ArrowUpRight, ClipboardList, Gamepad2, PackageSearch, Share2 } from 'lucide-react';

const items = [
  { number: '01', title: 'Jouer', detail: 'Le jeu Raya Mahjong', href: 'https://raya-nuts-game.vercel.app/', Icon: Gamepad2 },
  { number: '02', title: 'Découvrir', detail: 'Le catalogue des produits', route: 'catalog', Icon: PackageSearch },
  { number: '03', title: 'Donner votre avis', detail: 'Une enquête rapide', route: 'survey', Icon: ClipboardList },
  { number: '04', title: 'Nous suivre', detail: 'Raya sur les réseaux sociaux', route: 'social', Icon: Share2 },
] as const;

interface HomePageProps {
  onNavigate: (screen: 'catalog' | 'survey' | 'social') => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  return <main className="kiosk-shell">
    <header className="brand"><img className="brand-logo" src="/assets/raya-foods-logo.svg" alt="Raya Nuts" /></header>
    <section className="welcome"><p className="eyebrow">FOIRE DE LA PRODUCTION NATIONALE 2026</p><h1>Bienvenue dans<br/><em>l’expérience Raya</em></h1><p className="intro">Découvrez, jouez et partagez un moment avec nous.</p></section>
    <nav className="experience-grid" aria-label="Expériences Raya">{items.map((item)=>{
      const content=<><span className="card-number">{item.number}</span><span className="card-copy"><span className="card-icon"><item.Icon size={19} strokeWidth={1.8} /></span><strong>{item.title}</strong><small>{item.detail}</small></span><ArrowUpRight className="card-arrow" size={22} aria-hidden="true" /></>;
      return 'href' in item
        ? <a className="experience-card" key={item.number} href={item.href} target="_blank" rel="noopener noreferrer">{content}</a>
        : <button className="experience-card" key={item.number} type="button" onClick={() => onNavigate(item.route)}>{content}</button>;
    })}</nav>
    <footer>Découvrez · Jouez · Partagez <a className="admin-access" href="#/admin">Administration</a></footer>
  </main>;
}

