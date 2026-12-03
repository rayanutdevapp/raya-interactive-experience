import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check, Send } from 'lucide-react';
import PageFrame from '../../app/PageFrame';

interface SurveyScreenProps { onHome: () => void }

export default function SurveyScreen({ onHome }: SurveyScreenProps) {
  const [rating, setRating] = useState<number | null>(null);
  const [favorite, setFavorite] = useState('');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function submitSurvey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating !== null) setSubmitted(true);
  }

  return <PageFrame eyebrow="VOTRE AVIS COMPTE" title={submitted ? 'Merci pour votre avis !' : 'Comment était votre visite ?'} description={submitted ? 'Merci de nous aider à rendre l’expérience Raya encore meilleure.' : 'Quelques réponses rapides nous aideront à mieux vous connaître.'} onHome={onHome}>
    {submitted ? <section className="success-panel"><span className="success-icon"><Check size={30} /></span><h2>Merci d’avoir participé</h2><p>Votre réponse a bien été prise en compte pour cette session.</p><button className="primary-button" type="button" onClick={onHome}>Retour à l’accueil</button></section> :
      <form className="survey-form" onSubmit={submitSurvey}>
        <fieldset className="survey-question"><legend>Comment évaluez-vous votre expérience ? <span>*</span></legend><div className="rating-list">{[1, 2, 3, 4, 5].map((value) => <button className={`rating-button ${rating === value ? 'selected' : ''}`} type="button" key={value} onClick={() => setRating(value)} aria-pressed={rating === value}><span>{['Décevante', 'Moyenne', 'Bien', 'Très bien', 'Excellente'][value - 1]}</span><strong>{value}</strong></button>)}</div></fieldset>
        <label className="survey-question form-label">Quel univers de produits préférez-vous ?<select value={favorite} onChange={(event) => setFavorite(event.target.value)}><option value="">Choisir une réponse</option><option>Fruits secs</option><option>Mix Premium</option><option>Snacks et barres</option><option>Chocolats</option></select></label>
        <label className="survey-question form-label">Un commentaire ou une suggestion ?<textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={3} maxLength={400} placeholder="Votre message (facultatif)" /></label>
        <div className="survey-submit-row"><small>Réponse anonyme · moins d’une minute</small><button className="primary-button" type="submit" disabled={rating === null}>Envoyer mon avis <Send size={17} /></button></div>
      </form>}
  </PageFrame>;
}
