import { ArrowUpRight, ClipboardList, Gamepad2, PackageSearch, Share2 } from 'lucide-react';

const items = [
  { number: '01', title: 'Jouer', detail: 'Le jeu Raya Mahjong', route: 'game', Icon: Gamepad2 },
  { number: '02', title: 'Découvrir', detail: 'Le catalogue des produits', route: 'catalog', Icon: PackageSearch },
  { number: '03', title: 'Donner votre avis', detail: 'Une enquête rapide', route: 'survey', Icon: ClipboardList },
  { number: '04', title: 'Nous suivre', detail: 'Raya sur les réseaux sociaux', route: 'social', Icon: Share2 },
] as const;

interface HomePageProps {
  onNavigate: (screen: 'game' | 'catalog' | 'survey' | 'social') => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  return <main className="kiosk-shell">
    <header className="brand"><span className="brand-mark">R</span><span>RAYA NUTS</span></header>
    <section className="welcome"><p className="eyebrow">FOIRE DE LA PRODUCTION NATIONALE 2026</p><h1>Bienvenue dans<br/><em>l’expérience Raya</em></h1><p className="intro">Découvrez, jouez et partagez un moment avec nous.</p></section>
    <nav className="experience-grid" aria-label="Expériences Raya">{items.map(({ number, title, detail, route, Icon })=><button className="experience-card" key={number} type="button" onClick={() => onNavigate(route)}><span className="card-number">{number}</span><span className="card-copy"><span className="card-icon"><Icon size={19} strokeWidth={1.8} /></span><strong>{title}</strong><small>{detail}</small></span><ArrowUpRight className="card-arrow" size={22} aria-hidden="true" /></button>)}</nav>
    <footer>Découvrez · Jouez · Partagez</footer>
  </main>;
}

