const items = [
  ['01', 'Jouer', 'Le jeu Raya Mahjong'],
  ['02', 'Découvrir', 'Le catalogue des produits'],
  ['03', 'Donner votre avis', 'Une enquête rapide'],
  ['04', 'Nous suivre', 'Raya sur les réseaux sociaux'],
];
export default function HomePage() {
  return <main className="kiosk-shell">
    <header className="brand"><span className="brand-mark">R</span><span>RAYA NUTS</span></header>
    <section className="welcome"><p className="eyebrow">FOIRE DE LA PRODUCTION NATIONALE 2026</p><h1>Bienvenue dans<br/><em>l’expérience Raya</em></h1><p className="intro">Découvrez, jouez et partagez un moment avec nous.</p></section>
    <nav className="experience-grid" aria-label="Expériences Raya">{items.map(([number,title,detail])=><button className="experience-card" key={number} type="button"><span className="card-number">{number}</span><span className="card-copy"><strong>{title}</strong><small>{detail}</small></span><span className="card-arrow">↗</span></button>)}</nav>
    <footer>Découvrez · Jouez · Partagez</footer>
  </main>;
}

