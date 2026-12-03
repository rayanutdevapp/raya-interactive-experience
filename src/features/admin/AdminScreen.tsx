import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, Download, LogOut, MessageSquareText, RefreshCw, ShieldCheck, Star } from 'lucide-react';
import { supabase } from '../../lib/supabase/client';
import { useLanguage } from '../../i18n/LanguageContext';
import type { TranslationKey } from '../../i18n/LanguageContext';
import LanguageSwitcher from '../../i18n/LanguageSwitcher';

interface SurveyResponse {
  id: string;
  awareness: string;
  discovery_channels: string[];
  favorite_product: string | null;
  rating: number;
  tags: string[];
  comment: string | null;
  created_at: string;
}

function csvCell(value: unknown) {
  let text = String(value ?? '');
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function exportResponses(rows: SurveyResponse[], columns: string[], dateFormatter: Intl.DateTimeFormat) {
  const values = rows.map((row) => [
    dateFormatter.format(new Date(row.created_at)),
    row.awareness,
    row.discovery_channels.join(' · '),
    row.favorite_product ?? '',
    row.rating,
    row.tags.join(' · '),
    row.comment ?? '',
  ]);
  const content = [columns, ...values].map((line) => line.map(csvCell).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `raya-feedback-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

interface AdminScreenProps { onHome: () => void }

export default function AdminScreen({ onHome }: AdminScreenProps) {
  const { language, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<TranslationKey | ''>('');
  const dateFormatter = new Intl.DateTimeFormat(language === 'ar' ? 'ar' : 'fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    void supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const loadResponses = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    setError('');
    const { data: isAdmin, error: accessError } = await supabase.rpc('is_admin');
    if (accessError || isAdmin !== true) {
      await supabase.auth.signOut();
      setError(accessError ? 'cannotVerify' : 'noAdmin');
      setLoading(false);
      return;
    }
    const { data, error: readError } = await supabase
      .from('survey_responses')
      .select('id, awareness, discovery_channels, favorite_product, rating, tags, comment, created_at')
      .order('created_at', { ascending: false })
      .limit(500);
    if (readError) setError('loadResponsesError');
    else setResponses((data ?? []) as SurveyResponse[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { void loadResponses(); }, [loadResponses]);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setSigningIn(true);
    setError('');
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) setError('loginError');
    setSigningIn(false);
  }

  async function handleSignOut() {
    await supabase?.auth.signOut();
    setResponses([]);
    setError('');
  }

  const filteredResponses = useMemo(() => responses.filter((response) => {
    const matchesRating = ratingFilter === 'all' || response.rating === Number(ratingFilter);
    const haystack = [response.awareness, response.favorite_product, response.comment, ...response.discovery_channels, ...response.tags].join(' ').toLocaleLowerCase(language === 'ar' ? 'ar' : 'fr');
    return matchesRating && haystack.includes(search.trim().toLocaleLowerCase(language === 'ar' ? 'ar' : 'fr'));
  }), [responses, search, ratingFilter, language]);
  const average = responses.length ? (responses.reduce((sum, row) => sum + row.rating, 0) / responses.length).toFixed(1) : '—';
  const commentsCount = responses.filter((row) => row.comment?.trim()).length;
  const exportColumns = [t('date'), t('awareness'), t('discovery'), t('favoriteProduct'), t('averageRating'), t('impressions'), t('comment')];

  return <main className="admin-shell">
    <header className="admin-topbar">
      <button className="back-button" type="button" onClick={onHome}><ArrowLeft size={18} /> <span>{t('home')}</span></button>
      <img className="brand-logo" src="/assets/raya-foods-logo.svg" alt="Raya Foods" />
      <LanguageSwitcher />
    </header>

    <section className="admin-heading">
      <p className="eyebrow"><ShieldCheck size={15} /> {t('secured')}</p>
      <h1>{t('adminTitle')}</h1>
      <p>{t('adminDescription')}</p>
    </section>

    {!supabase ? <section className="admin-card admin-message-card"><h2>{t('configNeeded')}</h2><p>{t('supabaseNotConfigured')}</p></section> : !user ? <form className="admin-login admin-card" onSubmit={handleSignIn}>
      <h2>{t('adminLoginTitle')}</h2>
      <p>{t('loginIntro')}</p>
      <label>{t('email')}<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t('emailPlaceholder')} /></label>
      <label>{t('password')}<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t('passwordPlaceholder')} /></label>
      {error && <p className="admin-alert" role="alert">{t(error)}</p>}
      <button className="primary-button" type="submit" disabled={signingIn}>{signingIn ? t('signingIn') : t('signIn')}</button>
      <small>{t('accountsCreated')}</small>
    </form> : <>
      <section className="admin-toolbar">
        <span>{t('loggedInAs')} <strong>{user.email}</strong></span>
        <div>
          <button className="admin-secondary-button" type="button" onClick={() => void loadResponses()} disabled={loading}><RefreshCw size={16} /> {t('refresh')}</button>
          <button className="admin-secondary-button" type="button" onClick={handleSignOut}><LogOut size={16} /> {t('logout')}</button>
        </div>
      </section>
      {error && <p className="admin-alert" role="alert">{t(error)}</p>}
      <section className="admin-stats" aria-label={t('visitorFeedback')}>
        <article className="admin-stat"><span>{t('receivedFeedback')}</span><strong>{loading ? '…' : responses.length}</strong><MessageSquareText size={20} /></article>
        <article className="admin-stat"><span>{t('averageRating')}</span><strong>{loading ? '…' : average}<small>{responses.length ? ' / 5' : ''}</small></strong><Star size={20} /></article>
        <article className="admin-stat"><span>{t('comments')}</span><strong>{loading ? '…' : commentsCount}</strong><MessageSquareText size={20} /></article>
      </section>
      <section className="admin-card admin-responses">
        <div className="admin-section-heading"><div><h2>{t('visitorFeedback')}</h2><p>{filteredResponses.length} {filteredResponses.length === 1 ? t('result') : t('results')}</p></div>
          <button className="admin-secondary-button" type="button" onClick={() => exportResponses(filteredResponses, exportColumns, dateFormatter)} disabled={!filteredResponses.length}><Download size={16} /> {t('exportCsv')}</button>
        </div>
        <div className="admin-filters"><input aria-label={t('searchFeedback')} type="search" placeholder={t('searchFeedback')} value={search} onChange={(event) => setSearch(event.target.value)} /><select aria-label={t('allRatings')} value={ratingFilter} onChange={(event) => setRatingFilter(event.target.value)}><option value="all">{t('allRatings')}</option>{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}</select></div>
        {loading ? <p className="admin-empty">{t('loadingResponses')}</p> : filteredResponses.length ? <div className="admin-response-list">{filteredResponses.map((response) => <article className="admin-response" key={response.id}>
          <div className="admin-response-top"><time dateTime={response.created_at}>{dateFormatter.format(new Date(response.created_at))}</time><strong className="admin-rating">{response.rating} / 5</strong></div>
          <p><b>{t('awareness')}:</b> {response.awareness}</p>
          {response.favorite_product && <p><b>{t('favoriteProduct')}:</b> {response.favorite_product}</p>}
          {!!response.discovery_channels.length && <p><b>{t('discovery')}:</b> {response.discovery_channels.join(' · ')}</p>}
          {!!response.tags.length && <p><b>{t('impressions')}:</b> {response.tags.join(' · ')}</p>}
          {response.comment && <blockquote>{response.comment}</blockquote>}
        </article>)}</div> : <div className="admin-empty"><MessageSquareText size={28} /><h3>{responses.length ? t('noMatchingFeedback') : t('noFeedback')}</h3><p>{t('newFeedbackHint')}</p></div>}
      </section>
    </>}
    <footer>{t('adminFooter')}</footer>
  </main>;
}
