import { ArrowUpRight, Camera, Globe, Link as LinkIcon, Music2, Play } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import PageFrame from '../../app/PageFrame';
import { useLanguage } from '../../i18n/LanguageContext';
import type { TranslationKey } from '../../i18n/LanguageContext';

interface SocialScreenProps { onHome: () => void }

const accounts = [
  { name: 'Site web', handle: 'raya-foods.com/fr', href: 'https://raya-foods.com/fr', detail: 'siteDetail', Icon: Globe },
  { name: 'YouTube', handle: '@rayanuts2972', href: 'https://www.youtube.com/@rayanuts2972', detail: 'youtubeDetail', Icon: Play },
  { name: 'Facebook', handle: 'Raya Nuts', href: 'https://www.facebook.com/Rayanuts', detail: 'facebookDetail', Icon: LinkIcon },
  { name: 'Instagram', handle: '@raya.nuts', href: 'https://www.instagram.com/raya.nuts/', detail: 'instagramDetail', Icon: Camera },
  { name: 'TikTok', handle: '@rayanuts', href: 'https://www.tiktok.com/@rayanuts', detail: 'tiktokDetail', Icon: Music2 },
  { name: 'LinkedIn', handle: 'Raya Nuts', href: 'https://www.linkedin.com/company/raya-nuts/', detail: 'linkedinDetail', Icon: LinkIcon },
] as const;

export default function SocialScreen({ onHome }: SocialScreenProps) {
  const { t } = useLanguage();
  return <PageFrame eyebrow={t('socialEyebrow')} title={t('socialTitle')} description={t('socialDescription')} onHome={onHome}>
    <section className="social-grid" aria-label={t('socialNetworksLabel')}>
      {accounts.map(({ name, handle, href, detail, Icon }) => <a className="social-card" key={name} href={href} target="_blank" rel="noreferrer">
        <span className="social-icon"><Icon size={28} /></span>
        <span className="social-copy"><small>RAYA NUTS · {name === 'Site web' ? t('websiteLabel').toLocaleUpperCase() : name.toUpperCase()}</small><strong>{handle}</strong><span>{t(detail as TranslationKey)}</span></span>
        <span className="social-qr"><QRCodeSVG value={href} size={100} level="M" title={`${t('qrCode')} ${name}`} /></span>
        <ArrowUpRight className="social-arrow" size={20} />
      </a>)}
    </section>
    <p className="social-note">{t('qrNote')}</p>
  </PageFrame>;
}
