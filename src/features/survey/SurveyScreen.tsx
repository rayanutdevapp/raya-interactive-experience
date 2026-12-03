import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check, Send } from 'lucide-react';
import PageFrame from '../../app/PageFrame';
import { supabase } from '../../lib/supabase/client';
import { useLanguage } from '../../i18n/LanguageContext';
import type { TranslationKey } from '../../i18n/LanguageContext';

interface SurveyScreenProps { onHome: () => void }

const awarenessOptions = ['awarenessExisting', 'awarenessKnown', 'awarenessNew'] as const;
const discoveryOptions = ['discoverySocial', 'discoveryWord', 'discoveryStore', 'discoveryAd', 'discoveryFirst'] as const;
const productOptions = ['productDryFruits', 'productMix', 'productSnacks', 'productChocolate'] as const;
const feedbackTags = ['tagQuality', 'tagDesign', 'tagPrice', 'tagWelcome', 'tagInnovation'] as const;
const ratingLabels = ['ratingBad', 'ratingAverage', 'ratingGood', 'ratingVeryGood', 'ratingExcellent'] as const;

export default function SurveyScreen({ onHome }: SurveyScreenProps) {
  const { t } = useLanguage();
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
      setErrorMessage(t('surveyUnavailable'));
      return;
    }
    setSubmitting(true);
    setErrorMessage('');
    try {
      const { error } = await supabase.from('survey_responses').insert({
        awareness: t(awareness as TranslationKey),
        discovery_channels: discoveryChannels.map((value) => t(value as TranslationKey)),
        favorite_product: favorite ? t(favorite as TranslationKey) : null,
        rating,
        tags: selectedTags.map((value) => t(value as TranslationKey)),
        comment: comment.trim() || null,
      });
      if (error) setErrorMessage(t('surveySendError'));
      else setSubmitted(true);
    } catch {
      setErrorMessage(t('surveySendError'));
    } finally {
      setSubmitting(false);
    }
  }

  return <PageFrame eyebrow={t('surveyEyebrow')} title={submitted ? t('surveyThanksTitle') : t('surveyTitle')} description={submitted ? t('surveyThanksDescription') : t('surveyDescription')} onHome={onHome}>
    {submitted ? <section className="success-panel"><span className="success-icon"><Check size={30} /></span><h2>{t('thanksTitle')}</h2><p>{t('thanksMessage')}</p><button className="primary-button" type="button" onClick={onHome}>{t('returnHome')}</button></section> :
      <form className="survey-form" onSubmit={submitSurvey}>
        {errorMessage && <p className="survey-error" role="alert">{errorMessage}</p>}
        <fieldset className="survey-question">
          <legend>{t('questionAwareness')} <span>*</span></legend>
          <div className="choice-grid awareness-grid" role="group" aria-label={t('questionAwareness')}>
            {awarenessOptions.map((key) => <button key={key} className={`choice-button ${awareness === key ? 'selected' : ''}`} type="button" aria-pressed={awareness === key} onClick={() => setAwareness(key)}>{t(key)}</button>)}
          </div>
        </fieldset>

        <fieldset className="survey-question">
          <legend>{t('questionDiscovery')}</legend>
          <div className="choice-pills" role="group" aria-label={t('questionDiscovery')}>
            {discoveryOptions.map((key) => <button key={key} className={`choice-pill ${discoveryChannels.includes(key) ? 'selected' : ''}`} type="button" aria-pressed={discoveryChannels.includes(key)} onClick={() => toggleSelection(key, discoveryChannels, setDiscoveryChannels, 'discoveryFirst')}>{t(key)}</button>)}
          </div>
        </fieldset>

        <fieldset className="survey-question">
          <legend>{t('questionProduct')}</legend>
          <div className="choice-grid product-choice-grid" role="group" aria-label={t('questionProduct')}>
            {productOptions.map((key) => <button key={key} className={`choice-button ${favorite === key ? 'selected' : ''}`} type="button" aria-pressed={favorite === key} onClick={() => setFavorite(key)}>{t(key)}</button>)}
          </div>
        </fieldset>

        <fieldset className="survey-question">
          <legend>{t('questionImage')} <span>*</span></legend>
          <div className="rating-list" role="group" aria-label={`${t('questionImage')} 1–5`}>
            {ratingLabels.map((key, index) => {
              const value = index + 1;
              return <button className={`rating-button ${rating === value ? 'selected' : ''}`} type="button" key={key} onClick={() => setRating(value)} aria-pressed={rating === value} aria-label={`${value} / 5 : ${t(key)}`}><span>{t(key)}</span><strong>{value}</strong></button>;
            })}
          </div>
        </fieldset>

        <fieldset className="survey-question">
          <legend>{t('questionTags')}</legend>
          <div className="choice-pills feedback-pills" role="group" aria-label={t('questionTags')}>
            {feedbackTags.map((key) => <button key={key} className={`choice-pill ${selectedTags.includes(key) ? 'selected' : ''}`} type="button" aria-pressed={selectedTags.includes(key)} onClick={() => toggleSelection(key, selectedTags, setSelectedTags)}>{t(key)}</button>)}
          </div>
          <label className="comment-label">{t('comment')} <span>{t('optional')}</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={2} maxLength={400} placeholder={t('commentPlaceholder')} /></label>
        </fieldset>

        <div className="survey-submit-row"><small>{t('timeEstimate')}</small><button className="primary-button" type="submit" disabled={!awareness || rating === null || submitting}>{submitting ? t('submitting') : t('submitSurvey')} {!submitting && <Send size={17} />}</button></div>
      </form>}
  </PageFrame>;
}
