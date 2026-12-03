import { useLanguage } from './LanguageContext';

export default function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  return <div className="language-switcher" role="group" aria-label={t('chooseLanguage')} dir="ltr">
    <button type="button" onClick={() => setLanguage('fr')} aria-pressed={language === 'fr'}>{t('french')}</button>
    <button type="button" onClick={() => setLanguage('ar')} aria-pressed={language === 'ar'}>{t('arabic')}</button>
  </div>;
}
