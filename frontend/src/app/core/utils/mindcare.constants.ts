import { MoodEmotion } from '../models/mindcare.models';

export const MOOD_META: Record<MoodEmotion, { label: string; emoji: string; color: string }> = {
  happy: { label: 'Joyeux', emoji: '😊', color: '#2b8a57' },
  calm: { label: 'Calme', emoji: '😌', color: '#4d9b76' },
  hopeful: { label: 'Plein d’espoir', emoji: '🌱', color: '#3b8c6e' },
  excited: { label: 'Enthousiaste', emoji: '✨', color: '#2f7db2' },
  neutral: { label: 'Neutre', emoji: '😐', color: '#6b7c73' },
  tired: { label: 'Fatigué', emoji: '😴', color: '#788fa1' },
  anxious: { label: 'Anxieux', emoji: '😰', color: '#c48a28' },
  stressed: { label: 'Stressé', emoji: '😣', color: '#d06b27' },
  sad: { label: 'Triste', emoji: '😔', color: '#4f7396' },
  angry: { label: 'En colère', emoji: '😠', color: '#b44332' }
};

export const MOOD_LIST: MoodEmotion[] = [
  'happy',
  'calm',
  'hopeful',
  'excited',
  'neutral',
  'tired',
  'anxious',
  'stressed',
  'sad',
  'angry'
];

export const EXERCISE_CATEGORY_LABELS: Record<string, string> = {
  respiration_guidee: 'Respiration guidée',
  meditation: 'Méditation',
  relaxation_musculaire: 'Relaxation musculaire',
  concentration: 'Concentration',
  sons_relaxants: 'Sons relaxants',
  sommeil: 'Sommeil'
};

export const ARTICLE_CATEGORY_LABELS: Record<string, string> = {
  stress: 'Stress',
  sommeil: 'Sommeil',
  emotions: 'Émotions',
  anxiete: 'Anxiété',
  pleine_conscience: 'Pleine conscience',
  estime_de_soi: 'Estime de soi',
  general: 'Général'
};
