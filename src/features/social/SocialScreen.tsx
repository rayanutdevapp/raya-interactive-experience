import { ArrowUpRight, Camera, Globe, Link as LinkIcon, Music2, Play } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import PageFrame from '../../app/PageFrame';

interface SocialScreenProps { onHome: () => void }

const accounts = [
  { name: 'Site web', handle: 'raya-foods.com/fr', href: 'https://raya-foods.com/fr', detail: 'Découvrez le site officiel Raya Foods.', Icon: Globe },
  { name: 'YouTube', handle: '@rayanuts2972', href: 'https://www.youtube.com/@rayanuts2972', detail: 'Les vidéos et les moments Raya Nuts.', Icon: Play },
  { name: 'Facebook', handle: 'Raya Nuts', href: 'https://www.facebook.com/Rayanuts', detail: 'Actualités, produits et nouveautés.', Icon: LinkIcon },
  { name: 'Instagram', handle: '@raya.nuts', href: 'https://www.instagram.com/raya.nuts/', detail: 'Nos nouveautés et les coulisses de Raya.', Icon: Camera },
  { name: 'TikTok', handle: '@rayanuts', href: 'https://www.tiktok.com/@rayanuts', detail: 'Retrouvez les vidéos de Raya Nuts.', Icon: Music2 },
  { name: 'LinkedIn', handle: 'Raya Nuts', href: 'https://www.linkedin.com/company/raya-nuts/', detail: 'Suivez l’actualité de l’entreprise.', Icon: LinkIcon },
];

export default function SocialScreen({ onHome }: SocialScreenProps) {
  return <PageFrame eyebrow="RESTONS EN CONTACT" title="Suivez l’univers Raya" description="Scannez un code pour nous retrouver directement sur votre réseau préféré." onHome={onHome}>
    <section className="social-grid" aria-label="Réseaux sociaux Raya Nuts">
      {accounts.map(({ name, handle, href, detail, Icon }) => <a className="social-card" key={name} href={href} target="_blank" rel="noreferrer">
        <span className="social-icon"><Icon size={28} /></span>
        <span className="social-copy"><small>RAYA NUTS · {name.toUpperCase()}</small><strong>{handle}</strong><span>{detail}</span></span>
        <span className="social-qr"><QRCodeSVG value={href} size={100} level="M" title={`QR code ${name}`} /></span>
        <ArrowUpRight className="social-arrow" size={20} />
      </a>)}
    </section>
    <p className="social-note">Pointez l’appareil photo de votre téléphone vers un QR code pour ouvrir le compte correspondant.</p>
  </PageFrame>;
}

