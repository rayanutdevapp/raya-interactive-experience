import { ArrowUpRight, Camera, Music2 } from 'lucide-react';
import PageFrame from '../../app/PageFrame';

interface SocialScreenProps { onHome: () => void }

const accounts = [
  { name: 'Instagram', handle: '@raya.nuts', href: 'https://www.instagram.com/raya.nuts/', detail: 'Nos nouveautés, nos produits et les coulisses de Raya.', Icon: Camera },
  { name: 'TikTok', handle: '@rayanuts', href: 'https://www.tiktok.com/@rayanuts', detail: 'Retrouvez les vidéos et les moments Raya.', Icon: Music2 },
];

export default function SocialScreen({ onHome }: SocialScreenProps) {
  return <PageFrame eyebrow="RESTONS EN CONTACT" title="Suivez l’univers Raya" description="Retrouvez-nous sur les réseaux et partagez votre expérience." onHome={onHome}>
    <section className="social-grid">{accounts.map(({ name, handle, href, detail, Icon }) => <a className="social-card" key={name} href={href} target="_blank" rel="noreferrer">
      <span className="social-icon"><Icon size={28} /></span><span className="social-copy"><small>RAYA NUTS · {name.toUpperCase()}</small><strong>{handle}</strong><span>{detail}</span></span><ArrowUpRight className="social-arrow" size={22} />
    </a>)}</section>
    <p className="social-note">Scannez le QR code du stand pour ouvrir ces pages sur votre téléphone.</p>
  </PageFrame>;
}
