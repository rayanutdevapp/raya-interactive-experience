import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check, Send } from 'lucide-react';
import PageFrame from '../../app/PageFrame';
import { supabase } from '../../lib/supabase/client';

interface SurveyScreenProps { onHome: () => void }

const awarenessOptions = [
  'Oui, je suis déjà client(e)',
  'Oui, de nom ou de vue',
  'Non, je découvre aujourd’hui',
];
const discoveryOptions = [
  'Réseaux sociaux',
  'Bouche-à-oreille',
  'En magasin',
  'Publicité / Affichage',
  'Nulle part, c’est la 1ère fois',
];
const productOptions = ['Fruits secs', 'Mix Premium', 'Snacks et barres', 'Chocolats'];
const feedbackTags = ['Qualité', 'Design', 'Prix', 'Accueil', 'Innovation'];
const ratingLabels = ['Décevante', 'Moyenne', 'Bien', 'Très bien', 'Excellente'];

export default function SurveyScreen({ onHome }: SurveyScreenProps) {
  const [awareness, setAwareness] = useState('');
  const [discoveryChannels, setDiscoveryChannels] = useState<string[]>([]);
  const [favorite, setFavorite] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  function toggleSelection(value: string, selected: string[], setSelected: (values: string[]) => void, exclusiveValue?: string) {
    if (value === exclusiveValue) {
      setSelected(selected.includes(value) ? [] : [value]);
      return;
    }
    const withoutExclusive = exclusiveValue ? selected.filter((item) => item !== exclusiveValue) : selected;
    setSelected(withoutExclusive.includes(value) ? withoutExclusive.filter((item) => item !== value) : [...withoutExclusive, value]);
  }

  async function submitSurvey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!awareness || rating === null) return;
    if (!supabase) {
      setErrorMessage('Le formulaire est momentanément indisponible. Réessaie plus tard.');
      return;
    }
    setSubmitting(true);
    setErrorMessage('');
    const { error } = await supabase.from('survey_responses').insert({
      awareness,
      discovery_channels: discoveryChannels,
      favorite_product: favorite || null,
      rating,
      tags: selectedTags,
      comment: comment.trim() || null,
    });
    if (error) setErrorMessage('Ton avis n’a pas pu être envoyé. Vérifie ta connexion et réessaie.');
    else setSubmitted(true);
    setSubmitting(false);
  }

  return <PageFrame eyebrow="VOTRE AVIS COMPTE" title={submitted ? 'Merci pour votre avis !' : 'Votre avis nous aide à grandir !'} description={submitted ? 'Merci de nous aider à rendre l’expérience Raya encore meilleure.' : 'Quelques réponses rapides nous aideront à mieux vous connaître.'} onHome={onHome}>
    {submitted ? <section className="success-panel"><span className="success-icon"><Check size={30} /></span><h2>Merci d’avoir participé</h2><p>Votre avis a bien été enregistré.</p><button className="primary-button" type="button" onClick={onHome}>Retour à l’accueil</button></section> :
      <form className="survey-form" onSubmit={submitSurvey}>
        {errorMessage && <p className="survey-error" role="alert">{errorMessage}</p>}
        <fieldset className="survey-question">
          <legend>Connaissiez-vous notre marque avant aujourd’hui ? <span>*</span></legend>
          <div className="choice-grid awareness-grid" role="group" aria-label="Notoriété de la marque">
            {awarenessOptions.map((option) => <button key={option} className={`choice-button ${awareness === option ? 'selected' : ''}`} type="button" aria-pressed={awareness === option} onClick={() => setAwareness(option)}>{option}</button>)}
          </div>
        </fieldset>

        <fieldset className="survey-question">
          <legend>Où avez-vous entendu parler de nous ?</legend>
          <div className="choice-pills" role="group" aria-label="Canaux de découverte">
            {discoveryOptions.map((option) => <button key={option} className={`choice-pill ${discoveryChannels.includes(option) ? 'selected' : ''}`} type="button" aria-pressed={discoveryChannels.includes(option)} onClick={() => toggleSelection(option, discoveryChannels, setDiscoveryChannels, 'Nulle part, c’est la 1ère fois')}>{option}</button>)}
          </div>
        </fieldset>

        <fieldset className="survey-question">
          <legend>Quel univers de produits préférez-vous ?</legend>
          <div className="choice-grid product-choice-grid" role="group" aria-label="Univers de produits préféré">
            {productOptions.map((option) => <button key={option} className={`choice-button ${favorite === option ? 'selected' : ''}`} type="button" aria-pressed={favorite === option} onClick={() => setFavorite(option)}>{option}</button>)}
          </div>
        </fieldset>

        <fieldset className="survey-question">
          <legend>Quelle image vous laisse notre marque ? <span>*</span></legend>
          <div className="rating-list" role="group" aria-label="Note de 1 à 5">
            {ratingLabels.map((label, index) => {
              const value = index + 1;
              return <button className={`rating-button ${rating === value ? 'selected' : ''}`} type="button" key={label} onClick={() => setRating(value)} aria-pressed={rating === value} aria-label={`${value} sur 5 : ${label}`}><span>{label}</span><strong>{value}</strong></button>;
            })}
          </div>
        </fieldset>

        <fieldset className="survey-question">
          <legend>Quels éléments souhaitez-vous souligner ?</legend>
          <div className="choice-pills feedback-pills" role="group" aria-label="Impressions">
            {feedbackTags.map((tag) => <button key={tag} className={`choice-pill ${selectedTags.includes(tag) ? 'selected' : ''}`} type="button" aria-pressed={selectedTags.includes(tag)} onClick={() => toggleSelection(tag, selectedTags, setSelectedTags)}>{tag}</button>)}
          </div>
          <label className="comment-label">Un commentaire ? <span>(facultatif)</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={2} maxLength={400} placeholder="Votre message" /></label>
        </fieldset>

        <div className="survey-submit-row"><small>Temps estimé : moins d’une minute</small><button className="primary-button" type="submit" disabled={!awareness || rating === null || submitting}>{submitting ? 'Envoi…' : 'Envoyer mon avis'} {!submitting && <Send size={17} />}</button></div>
      </form>}
  </PageFrame>;
}
