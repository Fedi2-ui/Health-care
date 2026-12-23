export type UserRole = 'user' | 'psychologist' | 'admin';

export interface User {
  id: string;
  _id?: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  role: UserRole;
  isActive: boolean;
  isEmailVerified: boolean;
  bio?: string;
  dateOfBirth?: string | null;
  preferences?: {
    notificationsEnabled: boolean;
    dailyMoodReminder: boolean;
  };
  createdAt?: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
  verificationToken?: string;
}

export type MoodEmotion =
  | 'happy'
  | 'calm'
  | 'sad'
  | 'anxious'
  | 'stressed'
  | 'angry'
  | 'tired'
  | 'neutral'
  | 'excited'
  | 'hopeful';

export interface MoodEntry {
  _id: string;
  userId: string;
  mood: MoodEmotion;
  intensity: number;
  note: string;
  factors: string[];
  date: string;
  createdAt?: string;
}

export interface MoodStats {
  periodDays: number;
  totalEntries: number;
  averageIntensity: number;
  byMood: Record<string, number>;
  mostFrequentMood: MoodEmotion | null;
}

export interface JournalEntry {
  _id: string;
  userId: string | { _id: string; nom: string; prenom: string; email?: string };
  title: string;
  content: string;
  tags: string[];
  date: string;
  isPrivate: boolean;
  sharedWithPsychologistIds: Array<string | { _id: string; specialite?: string; userId?: { nom: string; prenom: string } }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionnaireOption {
  _id: string;
  label: string;
  score: number;
}

export interface QuestionnaireQuestion {
  _id: string;
  text: string;
  order: number;
  options: QuestionnaireOption[];
}

export interface Questionnaire {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  disclaimer: string;
  questions: QuestionnaireQuestion[];
  isActive: boolean;
}

export interface QuestionnaireResult {
  _id: string;
  questionnaireId: string | { _id: string; title: string; category: string; slug: string };
  totalScore: number;
  maxPossibleScore: number;
  level: string;
  resultTitle: string;
  interpretation: string;
  recommendations: string[];
  disclaimer: string;
  completedAt: string;
}

export type ExerciseCategory =
  | 'respiration_guidee'
  | 'meditation'
  | 'relaxation_musculaire'
  | 'concentration'
  | 'sons_relaxants'
  | 'sommeil';

export interface Exercise {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: ExerciseCategory;
  durationMinutes: number;
  difficulty: 'debutant' | 'intermediaire' | 'avance';
  instructions: string[];
  mediaUrl?: string;
  tags: string[];
  isActive?: boolean;
}

export interface ExerciseProgress {
  _id: string;
  exerciseId: Exercise | string;
  completedAt: string;
  durationCompletedMinutes?: number;
  feelingAfter?: string;
}

export type ArticleCategory =
  | 'stress'
  | 'sommeil'
  | 'emotions'
  | 'anxiete'
  | 'pleine_conscience'
  | 'estime_de_soi'
  | 'general';

export interface Article {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: ArticleCategory;
  tags: string[];
  readTimeMinutes: number;
  authorName: string;
  publishedAt: string;
}

export interface ChatMessage {
  _id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  detectedEmotions?: string[];
  isCrisis?: boolean;
  suggestProfessionalHelp?: boolean;
  suggestedExercises?: Partial<Exercise>[];
  suggestedArticles?: Partial<Article>[];
  createdAt?: string;
}

export interface ChatSession {
  _id: string;
  title: string;
  messages?: ChatMessage[];
  lastMessageAt: string;
  createdAt: string;
}

export interface AvailabilitySlot {
  _id?: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export type PsychologistDocumentType =
  | 'diplome'
  | 'identite'
  | 'attestation_professionnelle'
  | 'attestation_experience';

export interface PsychologistDocument {
  _id?: string;
  type: PsychologistDocumentType;
  fileUrl: string;
  originalName?: string;
  mimeType?: string;
  size?: number;
  uploadedAt?: string;
}

export interface PsychologistProfile {
  _id: string;
  userId: {
    _id: string;
    nom: string;
    prenom: string;
    email?: string;
    telephone?: string;
  };
  specialite: string;
  diplome: string;
  experience: number;
  description: string;
  tarif: number;
  languages: string[];
  consultationModes: ('en_ligne' | 'presentiel')[];
  availabilities: AvailabilitySlot[];
  documents?: PsychologistDocument[];
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string | null;
  verifiedAt?: string | null;
}

export interface Appointment {
  _id: string;
  userId: string | { _id: string; nom: string; prenom: string; email?: string; telephone?: string };
  psychologistId: PsychologistProfile | string;
  scheduledAt: string;
  durationMinutes: number;
  mode: 'en_ligne' | 'presentiel';
  reason: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
  cancelledBy?: 'user' | 'psychologist' | 'admin' | null;
  cancellationReason?: string;
  psychologistNotes?: string;
  respondedAt?: string | null;
}

export interface CommunityPost {
  _id: string;
  authorId?: { _id: string; nom: string; prenom: string } | null;
  authorDisplayName?: string;
  title: string;
  content: string;
  category: 'soutien' | 'temoignage' | 'conseils' | 'question' | 'general';
  tags: string[];
  isAnonymous: boolean;
  status: 'active' | 'hidden' | 'removed';
  likes: string[];
  likesCount?: number;
  commentsCount: number;
  createdAt: string;
}

export interface CommunityComment {
  _id: string;
  postId: string;
  authorId?: { _id: string; nom: string; prenom: string } | null;
  authorDisplayName?: string;
  content: string;
  isAnonymous: boolean;
  status: string;
  createdAt: string;
}

export interface CommunityReport {
  _id: string;
  reporterId: { _id: string; nom: string; prenom: string; email?: string } | string;
  targetType: 'post' | 'comment';
  targetId: string;
  reason: string;
  details: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  resolutionNote?: string;
  createdAt: string;
}

export interface Reminder {
  _id: string;
  title: string;
  message: string;
  type: 'mood' | 'journal' | 'exercise' | 'appointment' | 'custom';
  time: string;
  daysOfWeek: number[];
  isActive: boolean;
}

export interface DashboardData {
  todayMood: MoodEntry | null;
  todayMoods: MoodEntry[];
  moodEvolution: MoodEntry[];
  recentQuestionnaires: QuestionnaireResult[];
  upcomingAppointments: Appointment[];
  recommendedExercises: Exercise[];
  recentlyViewedArticles: { article: Article; viewedAt: string }[];
  reminders: Reminder[];
}
