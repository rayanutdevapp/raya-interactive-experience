import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, Download, LogOut, MessageSquareText, RefreshCw, ShieldCheck, Star } from 'lucide-react';
import { supabase } from '../../lib/supabase/client';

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

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

function csvCell(value: unknown) {
  let text = String(value ?? '');
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function exportResponses(rows: SurveyResponse[]) {
  const columns = ['Date', 'Notoriété', 'Canal de découverte', 'Univers préféré', 'Note', 'Impressions', 'Commentaire'];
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
  link.download = `avis-raya-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

interface AdminScreenProps { onHome: () => void }

export default function AdminScreen({ onHome }: AdminScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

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
      setError(accessError ? 'Impossible de vérifier votre accès administrateur.' : 'Cette adresse ne possède pas les droits administrateur.');
      setLoading(false);
      return;
    }
    const { data, error: readError } = await supabase
      .from('survey_responses')
      .select('id, awareness, discovery_channels, favorite_product, rating, tags, comment, created_at')
      .order('created_at', { ascending: false })
      .limit(500);
    if (readError) setError('Impossible de charger les avis. Vérifie la configuration Supabase puis réessaie.');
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
    if (signInError) setError('Connexion impossible. Vérifie ton adresse et ton mot de passe.');
    setSigningIn(false);
  }

  async function handleSignOut() {
    await supabase?.auth.signOut();
    setResponses([]);
    setError('');
  }

  const filteredResponses = useMemo(() => responses.filter((response) => {
    const matchesRating = ratingFilter === 'all' || response.rating === Number(ratingFilter);
    const haystack = [response.awareness, response.favorite_product, response.comment, ...response.discovery_channels, ...response.tags].join(' ').toLocaleLowerCase('fr');
    return matchesRating && haystack.includes(search.trim().toLocaleLowerCase('fr'));
  }), [responses, search, ratingFilter]);
  const average = responses.length ? (responses.reduce((sum, row) => sum + row.rating, 0) / responses.length).toFixed(1) : '—';
  const commentsCount = responses.filter((row) => row.comment?.trim()).length;

  return <main className="admin-shell">
    <header className="admin-topbar">
      <button className="back-button" type="button" onClick={onHome}><ArrowLeft size={18} /> Accueil public</button>
      <img className="brand-logo" src="/assets/raya-foods-logo.svg" alt="Raya Foods" />
    </header>

    <section className="admin-heading">
      <p className="eyebrow"><ShieldCheck size={15} /> ESPACE SÉCURISÉ</p>
      <h1>Administration</h1>
      <p>Consulte les retours des visiteurs et suis les avis reçus.</p>
    </section>

    {!supabase ? <section className="admin-card admin-message-card"><h2>Configuration nécessaire</h2><p>La connexion à Supabase n’est pas configurée pour ce site.</p></section> : !user ? <form className="admin-login admin-card" onSubmit={handleSignIn}>
      <h2>Connexion administrateur</h2>
      <p>Connecte-toi avec le compte autorisé pour l’administration Raya.</p>
      <label>Adresse e-mail<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nom@exemple.com" /></label>
      <label>Mot de passe<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Ton mot de passe" /></label>
      {error && <p className="admin-alert" role="alert">{error}</p>}
      <button className="primary-button" type="submit" disabled={signingIn}>{signingIn ? 'Connexion…' : 'Se connecter'}</button>
      <small>Les comptes administrateur sont créés et autorisés séparément.</small>
    </form> : <>
      <section className="admin-toolbar">
        <span>Connecté en tant que <strong>{user.email}</strong></span>
        <div>
          <button className="admin-secondary-button" type="button" onClick={() => void loadResponses()} disabled={loading}><RefreshCw size={16} /> Actualiser</button>
          <button className="admin-secondary-button" type="button" onClick={handleSignOut}><LogOut size={16} /> Déconnexion</button>
        </div>
      </section>
      {error && <p className="admin-alert" role="alert">{error}</p>}
      <section className="admin-stats" aria-label="Résumé des avis">
        <article className="admin-stat"><span>Avis reçus</span><strong>{loading ? '…' : responses.length}</strong><MessageSquareText size={20} /></article>
        <article className="admin-stat"><span>Note moyenne</span><strong>{loading ? '…' : average}<small>{responses.length ? ' / 5' : ''}</small></strong><Star size={20} /></article>
        <article className="admin-stat"><span>Commentaires</span><strong>{loading ? '…' : commentsCount}</strong><MessageSquareText size={20} /></article>
      </section>
      <section className="admin-card admin-responses">
        <div className="admin-section-heading"><div><h2>Retours des visiteurs</h2><p>{filteredResponses.length} résultat{filteredResponses.length === 1 ? '' : 's'}</p></div>
          <button className="admin-secondary-button" type="button" onClick={() => exportResponses(filteredResponses)} disabled={!filteredResponses.length}><Download size={16} /> Exporter CSV</button>
        </div>
        <div className="admin-filters"><input aria-label="Rechercher dans les avis" type="search" placeholder="Rechercher un avis…" value={search} onChange={(event) => setSearch(event.target.value)} /><select aria-label="Filtrer par note" value={ratingFilter} onChange={(event) => setRatingFilter(event.target.value)}><option value="all">Toutes les notes</option>{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}</select></div>
        {loading ? <p className="admin-empty">Chargement des avis…</p> : filteredResponses.length ? <div className="admin-response-list">{filteredResponses.map((response) => <article className="admin-response" key={response.id}>
          <div className="admin-response-top"><time dateTime={response.created_at}>{dateFormatter.format(new Date(response.created_at))}</time><strong className="admin-rating">{response.rating} / 5</strong></div>
          <p><b>Notoriété :</b> {response.awareness}</p>
          {response.favorite_product && <p><b>Univers préféré :</b> {response.favorite_product}</p>}
          {!!response.discovery_channels.length && <p><b>Découverte :</b> {response.discovery_channels.join(' · ')}</p>}
          {!!response.tags.length && <p><b>Impressions :</b> {response.tags.join(' · ')}</p>}
          {response.comment && <blockquote>{response.comment}</blockquote>}
        </article>)}</div> : <div className="admin-empty"><MessageSquareText size={28} /><h3>{responses.length ? 'Aucun avis correspondant' : 'Aucun avis pour le moment'}</h3><p>Les nouveaux retours du formulaire apparaîtront ici.</p></div>}
      </section>
    </>}
    <footer>Raya Foods · Administration</footer>
  </main>;
}
