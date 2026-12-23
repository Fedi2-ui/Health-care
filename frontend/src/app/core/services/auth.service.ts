import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, User } from '../models/mindcare.models';

export interface ConsentSettings {
  aiChatbotConsent: boolean;
  aiMoodAnalysisConsent: boolean;
  saveChatHistory: boolean;
  privacyPolicyAccepted: boolean;
}

const TOKEN_KEY = 'mindcare_token';
const USER_KEY = 'mindcare_user';
const CONSENT_KEY = 'mindcare_consent';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private readonly userSignal = signal<User | null>(this.loadStoredUser());
  private readonly consentSignal = signal<ConsentSettings>(this.loadConsent());

  readonly currentUser = this.userSignal.asReadonly();
  readonly consent = this.consentSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.userSignal() && !!this.getToken());
  readonly isAdmin = computed(() => this.userSignal()?.role === 'admin');
  readonly isPsychologist = computed(() => this.userSignal()?.role === 'psychologist');

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  register(payload: {
    nom: string;
    prenom: string;
    email: string;
    password: string;
    telephone: string;
    role: 'user' | 'psychologist';
  }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, payload);
  }

  login(payload: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, payload).pipe(
      tap((res) => this.persistSession(res.token, res.user))
    );
  }

  fetchMe(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.apiUrl}/me`).pipe(
      tap((res) => {
        localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        this.userSignal.set(res.user);
      })
    );
  }

  updateMe(payload: Partial<User>): Observable<{ message: string; user: User }> {
    return this.http.put<{ message: string; user: User }>(`${this.apiUrl}/me`, payload).pipe(
      tap((res) => {
        localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        this.userSignal.set(res.user);
      })
    );
  }

  changePassword(payload: { currentPassword: string; newPassword: string }): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/change-password`, payload);
  }

  verifyEmail(token: string): Observable<{ message: string; user: User }> {
    return this.http.post<{ message: string; user: User }>(`${this.apiUrl}/verify-email`, { token }).pipe(
      tap((res) => {
        if (this.getToken()) {
          localStorage.setItem(USER_KEY, JSON.stringify(res.user));
          this.userSignal.set(res.user);
        }
      })
    );
  }

  resendVerification(): Observable<{ message: string; verificationToken?: string }> {
    return this.http.post<{ message: string; verificationToken?: string }>(`${this.apiUrl}/resend-verification`, {});
  }

  forgotPassword(email: string): Observable<{ message: string; resetToken?: string }> {
    return this.http.post<{ message: string; resetToken?: string }>(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(payload: { token: string; newPassword: string }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/reset-password`, payload);
  }

  deleteAccount(): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/me`).pipe(
      tap(() => {
        this.clearSession();
        this.router.navigate(['/']);
      })
    );
  }

  logout(): void {
    const token = this.getToken();
    if (token) {
      this.http.post(`${this.apiUrl}/logout`, {}).subscribe({ error: () => {} });
    }
    this.clearSession();
    this.router.navigate(['/auth/login']);
  }

  updateConsent(partial: Partial<ConsentSettings>): void {
    const next = { ...this.consentSignal(), ...partial };
    this.consentSignal.set(next);
    localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.userSignal.set(null);
  }

  private persistSession(token: string, user: User): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.userSignal.set(user);
  }

  private loadStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }

  private loadConsent(): ConsentSettings {
    try {
      const raw = localStorage.getItem(CONSENT_KEY);
      if (raw) return JSON.parse(raw) as ConsentSettings;
    } catch {
      // ignore
    }
    return {
      aiChatbotConsent: false,
      aiMoodAnalysisConsent: false,
      saveChatHistory: true,
      privacyPolicyAccepted: false
    };
  }
}
