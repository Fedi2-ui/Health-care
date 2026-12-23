import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Appointment,
  Article,
  AvailabilitySlot,
  ChatMessage,
  ChatSession,
  CommunityComment,
  CommunityPost,
  CommunityReport,
  DashboardData,
  Exercise,
  ExerciseProgress,
  JournalEntry,
  MoodEmotion,
  MoodEntry,
  MoodStats,
  PsychologistDocument,
  PsychologistDocumentType,
  PsychologistProfile,
  Questionnaire,
  QuestionnaireResult,
  Reminder,
  User
} from '../models/mindcare.models';

@Injectable({ providedIn: 'root' })
export class MindcareApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  // --- Dashboard & Reminders ---
  getDashboard(days = 7): Observable<DashboardData> {
    return this.http.get<DashboardData>(`${this.base}/dashboard`, {
      params: new HttpParams().set('days', days)
    });
  }

  getReminders(): Observable<{ reminders: Reminder[] }> {
    return this.http.get<{ reminders: Reminder[] }>(`${this.base}/dashboard/reminders`);
  }

  createReminder(payload: Partial<Reminder>): Observable<{ message: string; reminder: Reminder }> {
    return this.http.post<{ message: string; reminder: Reminder }>(`${this.base}/dashboard/reminders`, payload);
  }

  updateReminder(id: string, payload: Partial<Reminder>): Observable<{ message: string; reminder: Reminder }> {
    return this.http.put<{ message: string; reminder: Reminder }>(`${this.base}/dashboard/reminders/${id}`, payload);
  }

  deleteReminder(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/dashboard/reminders/${id}`);
  }

  // --- Mood Tracker ---
  getMoods(days?: number): Observable<{ moods: MoodEntry[] }> {
    let params = new HttpParams();
    if (days) params = params.set('days', days);
    return this.http.get<{ moods: MoodEntry[] }>(`${this.base}/moods`, { params });
  }

  getMoodStats(days = 30): Observable<MoodStats> {
    return this.http.get<MoodStats>(`${this.base}/moods/stats`, {
      params: new HttpParams().set('days', days)
    });
  }

  createMood(payload: {
    mood: MoodEmotion;
    intensity: number;
    note?: string;
    factors?: string[];
    date?: string;
  }): Observable<{ message: string; mood: MoodEntry }> {
    return this.http.post<{ message: string; mood: MoodEntry }>(`${this.base}/moods`, payload);
  }

  updateMood(
    id: string,
    payload: Partial<{ mood: MoodEmotion; intensity: number; note: string; factors: string[]; date: string }>
  ): Observable<{ message: string; mood: MoodEntry }> {
    return this.http.put<{ message: string; mood: MoodEntry }>(`${this.base}/moods/${id}`, payload);
  }

  deleteMood(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/moods/${id}`);
  }

  // --- Journal ---
  getJournals(search?: string, tag?: string): Observable<{ journals: JournalEntry[] }> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (tag) params = params.set('tag', tag);
    return this.http.get<{ journals: JournalEntry[] }>(`${this.base}/journals`, { params });
  }

  getSharedJournals(): Observable<{ journals: JournalEntry[] }> {
    return this.http.get<{ journals: JournalEntry[] }>(`${this.base}/journals/shared`);
  }

  createJournal(payload: { title: string; content: string; tags?: string[]; date?: string }): Observable<{ message: string; journal: JournalEntry }> {
    return this.http.post<{ message: string; journal: JournalEntry }>(`${this.base}/journals`, payload);
  }

  updateJournal(id: string, payload: Partial<JournalEntry>): Observable<{ message: string; journal: JournalEntry }> {
    return this.http.put<{ message: string; journal: JournalEntry }>(`${this.base}/journals/${id}`, payload);
  }

  deleteJournal(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/journals/${id}`);
  }

  shareJournal(id: string, psychologistId: string, share: boolean): Observable<{ message: string; journal: JournalEntry }> {
    return this.http.patch<{ message: string; journal: JournalEntry }>(`${this.base}/journals/${id}/share`, {
      psychologistId,
      share
    });
  }

  // --- Questionnaires ---
  getQuestionnaires(): Observable<{ questionnaires: Questionnaire[] }> {
    return this.http.get<{ questionnaires: Questionnaire[] }>(`${this.base}/questionnaires`);
  }

  getQuestionnaireById(id: string): Observable<{ questionnaire: Questionnaire }> {
    return this.http.get<{ questionnaire: Questionnaire }>(`${this.base}/questionnaires/${id}`);
  }

  submitQuestionnaire(
    id: string,
    answers: { questionId: string; optionId: string }[]
  ): Observable<{ message: string; result: QuestionnaireResult }> {
    return this.http.post<{ message: string; result: QuestionnaireResult }>(
      `${this.base}/questionnaires/${id}/submit`,
      { answers }
    );
  }

  getMyQuestionnaireResults(): Observable<{ results: QuestionnaireResult[] }> {
    return this.http.get<{ results: QuestionnaireResult[] }>(`${this.base}/questionnaires/results/me`);
  }

  // --- Chatbot IA ---
  getChatSessions(): Observable<{ sessions: ChatSession[] }> {
    return this.http.get<{ sessions: ChatSession[] }>(`${this.base}/chatbot/sessions`);
  }

  getChatSessionById(id: string): Observable<{ session: ChatSession }> {
    return this.http.get<{ session: ChatSession }>(`${this.base}/chatbot/sessions/${id}`);
  }

  sendChatMessage(message: string, sessionId?: string): Observable<{ sessionId: string; reply: ChatMessage }> {
    return this.http.post<{ sessionId: string; reply: ChatMessage }>(`${this.base}/chatbot/message`, {
      message,
      ...(sessionId ? { sessionId } : {})
    });
  }

  deleteChatSession(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/chatbot/sessions/${id}`);
  }

  // --- Relaxation Exercises & Articles ---
  getExercises(category?: string): Observable<{ exercises: Exercise[] }> {
    let params = new HttpParams();
    if (category) params = params.set('category', category);
    return this.http.get<{ exercises: Exercise[] }>(`${this.base}/exercises`, { params });
  }

  completeExercise(id: string, durationCompletedMinutes?: number, feelingAfter?: string): Observable<{ message: string; progress: ExerciseProgress }> {
    return this.http.post<{ message: string; progress: ExerciseProgress }>(`${this.base}/exercises/${id}/complete`, {
      durationCompletedMinutes,
      feelingAfter
    });
  }

  getMyExerciseProgress(): Observable<{ progress: ExerciseProgress[] }> {
    return this.http.get<{ progress: ExerciseProgress[] }>(`${this.base}/exercises/progress/me`);
  }

  getArticles(category?: string, search?: string): Observable<{ articles: Article[] }> {
    let params = new HttpParams();
    if (category) params = params.set('category', category);
    if (search) params = params.set('search', search);
    return this.http.get<{ articles: Article[] }>(`${this.base}/articles`, { params });
  }

  getArticleById(id: string): Observable<{ article: Article }> {
    return this.http.get<{ article: Article }>(`${this.base}/articles/${id}`);
  }

  // --- Psychologists ---
  getApprovedPsychologists(filters?: { specialite?: string; mode?: string; language?: string }): Observable<{ psychologists: PsychologistProfile[] }> {
    let params = new HttpParams();
    if (filters?.specialite) params = params.set('specialite', filters.specialite);
    if (filters?.mode) params = params.set('mode', filters.mode);
    if (filters?.language) params = params.set('language', filters.language);
    return this.http.get<{ psychologists: PsychologistProfile[] }>(`${this.base}/psychologists`, { params });
  }

  getPsychologistById(id: string): Observable<{ psychologist: PsychologistProfile }> {
    return this.http.get<{ psychologist: PsychologistProfile }>(`${this.base}/psychologists/${id}`);
  }

  getPsychologistAvailability(id: string): Observable<{ availabilities: AvailabilitySlot[] }> {
    return this.http.get<{ availabilities: AvailabilitySlot[] }>(`${this.base}/psychologists/${id}/availability`);
  }

  getMyPsychologistProfile(): Observable<{ psychologist: PsychologistProfile }> {
    return this.http.get<{ psychologist: PsychologistProfile }>(`${this.base}/psychologists/profile/me`);
  }

  createPsychologistProfile(payload: Partial<PsychologistProfile> | FormData): Observable<{ message: string; psychologist: PsychologistProfile }> {
    return this.http.post<{ message: string; psychologist: PsychologistProfile }>(`${this.base}/psychologists/profile`, payload);
  }

  uploadPsychologistDocument(
    type: PsychologistDocumentType,
    file: File
  ): Observable<{ message: string; documents: PsychologistDocument[]; psychologist: PsychologistProfile }> {
    const formData = new FormData();
    formData.append('type', type);
    formData.append('file', file);
    return this.http.post<{ message: string; documents: PsychologistDocument[]; psychologist: PsychologistProfile }>(
      `${this.base}/psychologists/profile/documents`,
      formData
    );
  }

  deletePsychologistDocument(docId: string): Observable<{ message: string; documents: PsychologistDocument[] }> {
    return this.http.delete<{ message: string; documents: PsychologistDocument[] }>(
      `${this.base}/psychologists/profile/documents/${docId}`
    );
  }

  getPsychologistDocumentBlob(psychologistId: string, docId: string): Observable<Blob> {
    return this.http.get(`${this.base}/psychologists/${psychologistId}/documents/${docId}`, {
      responseType: 'blob'
    });
  }

  updateMyPsychologistProfile(payload: Partial<PsychologistProfile>): Observable<{ message: string; psychologist: PsychologistProfile }> {
    return this.http.put<{ message: string; psychologist: PsychologistProfile }>(`${this.base}/psychologists/profile`, payload);
  }

  updatePsychologistAvailability(availabilities: AvailabilitySlot[]): Observable<{ message: string; availabilities: AvailabilitySlot[] }> {
    return this.http.put<{ message: string; availabilities: AvailabilitySlot[] }>(`${this.base}/psychologists/availability`, { availabilities });
  }

  // --- Appointments ---
  requestAppointment(payload: {
    psychologistId: string;
    scheduledAt: string;
    durationMinutes?: number;
    mode: 'en_ligne' | 'presentiel';
    reason?: string;
  }): Observable<{ message: string; appointment: Appointment }> {
    return this.http.post<{ message: string; appointment: Appointment }>(`${this.base}/appointments`, payload);
  }

  getMyAppointments(): Observable<{ appointments: Appointment[] }> {
    return this.http.get<{ appointments: Appointment[] }>(`${this.base}/appointments/me`);
  }

  cancelAppointment(id: string, cancellationReason?: string): Observable<{ message: string; appointment: Appointment }> {
    return this.http.patch<{ message: string; appointment: Appointment }>(`${this.base}/appointments/${id}/cancel`, {
      cancellationReason
    });
  }

  getPsychologistAppointments(): Observable<{ appointments: Appointment[] }> {
    return this.http.get<{ appointments: Appointment[] }>(`${this.base}/appointments/psychologist`);
  }

  respondToAppointment(id: string, action: 'confirm' | 'reject', psychologistNotes?: string): Observable<{ message: string; appointment: Appointment }> {
    return this.http.patch<{ message: string; appointment: Appointment }>(`${this.base}/appointments/${id}/respond`, {
      action,
      psychologistNotes
    });
  }

  completeAppointment(id: string, psychologistNotes?: string): Observable<{ message: string; appointment: Appointment }> {
    return this.http.patch<{ message: string; appointment: Appointment }>(`${this.base}/appointments/${id}/complete`, {
      psychologistNotes
    });
  }

  // --- Community ---
  getCommunityPosts(category?: string): Observable<{ posts: CommunityPost[] }> {
    let params = new HttpParams();
    if (category) params = params.set('category', category);
    return this.http.get<{ posts: CommunityPost[] }>(`${this.base}/community/posts`, { params });
  }

  getCommunityPostById(id: string): Observable<{ post: CommunityPost; comments: CommunityComment[] }> {
    return this.http.get<{ post: CommunityPost; comments: CommunityComment[] }>(`${this.base}/community/posts/${id}`);
  }

  createCommunityPost(payload: {
    title: string;
    content: string;
    category: CommunityPost['category'];
    tags?: string[];
    isAnonymous?: boolean;
  }): Observable<{ message: string; post: CommunityPost }> {
    return this.http.post<{ message: string; post: CommunityPost }>(`${this.base}/community/posts`, payload);
  }

  deleteMyCommunityPost(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/community/posts/${id}`);
  }

  toggleLikePost(id: string): Observable<{ liked: boolean; likesCount: number }> {
    return this.http.post<{ liked: boolean; likesCount: number }>(`${this.base}/community/posts/${id}/like`, {});
  }

  createComment(postId: string, payload: { content: string; isAnonymous?: boolean }): Observable<{ message: string; comment: CommunityComment }> {
    return this.http.post<{ message: string; comment: CommunityComment }>(`${this.base}/community/posts/${postId}/comments`, payload);
  }

  createReport(payload: {
    targetType: 'post' | 'comment';
    targetId: string;
    reason: string;
    details?: string;
  }): Observable<{ message: string; report: CommunityReport }> {
    return this.http.post<{ message: string; report: CommunityReport }>(`${this.base}/community/reports`, payload);
  }

  // --- Admin ---
  getAdminStats(): Observable<Record<string, any>> {
    return this.http.get<Record<string, any>>(`${this.base}/admin/stats`);
  }

  getAdminUsers(): Observable<{ users: User[] }> {
    return this.http.get<{ users: User[] }>(`${this.base}/admin/users`);
  }

  updateAdminUser(id: string, payload: { isActive?: boolean; role?: string }): Observable<{ message: string; user: User }> {
    return this.http.patch<{ message: string; user: User }>(`${this.base}/admin/users/${id}`, payload);
  }

  getPendingPsychologists(): Observable<{ psychologists: PsychologistProfile[] }> {
    return this.http.get<{ psychologists: PsychologistProfile[] }>(`${this.base}/admin/psychologists/pending`);
  }

  getIncompletePsychologistAccounts(): Observable<{ users: User[] }> {
    return this.http.get<{ users: User[] }>(`${this.base}/admin/psychologists/incomplete`);
  }

  approvePsychologist(id: string): Observable<{ message: string; psychologist: PsychologistProfile }> {
    return this.http.patch<{ message: string; psychologist: PsychologistProfile }>(`${this.base}/admin/psychologists/${id}/approve`, {});
  }

  rejectPsychologist(id: string, rejectionReason: string): Observable<{ message: string; psychologist: PsychologistProfile }> {
    return this.http.patch<{ message: string; psychologist: PsychologistProfile }>(`${this.base}/admin/psychologists/${id}/reject`, {
      rejectionReason
    });
  }

  getAdminReports(): Observable<{ reports: CommunityReport[] }> {
    return this.http.get<{ reports: CommunityReport[] }>(`${this.base}/admin/reports`);
  }

  resolveAdminReport(id: string, status: 'resolved' | 'dismissed' | 'reviewed', resolutionNote?: string): Observable<{ message: string; report: CommunityReport }> {
    return this.http.patch<{ message: string; report: CommunityReport }>(`${this.base}/admin/reports/${id}`, {
      status,
      resolutionNote
    });
  }

  moderatePost(id: string, status: 'active' | 'hidden' | 'removed', moderationNote?: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.base}/admin/posts/${id}/moderate`, { status, moderationNote });
  }

  createAdminArticle(payload: Partial<Article>): Observable<{ message: string; article: Article }> {
    return this.http.post<{ message: string; article: Article }>(`${this.base}/admin/articles`, payload);
  }

  deleteAdminArticle(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/admin/articles/${id}`);
  }

  createAdminExercise(payload: Partial<Exercise>): Observable<{ message: string; exercise: Exercise }> {
    return this.http.post<{ message: string; exercise: Exercise }>(`${this.base}/admin/exercises`, payload);
  }

  deleteAdminExercise(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/admin/exercises/${id}`);
  }
}
