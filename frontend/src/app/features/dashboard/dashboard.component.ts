import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardData, MoodEmotion, Reminder } from '../../core/models/mindcare.models';
import { AuthService } from '../../core/services/auth.service';
import { MindcareApiService } from '../../core/services/mindcare-api.service';
import { EXERCISE_CATEGORY_LABELS, MOOD_META } from '../../core/utils/mindcare.constants';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, DatePipe, IconComponent],
  template: `
    <div class="mc-container mc-page">
      <!-- Top Greeting & Quick Actions -->
      <div class="mc-page-header">
        <div>
          <span class="mc-eyebrow-date">{{ todayDate | date:'EEEE d MMMM yyyy' }}</span>
          <h1 class="mc-page-title">Bonjour, {{ auth.currentUser()?.prenom }}</h1>
          <p class="mc-page-subtitle">Votre synthèse bien-être, votre évolution et vos prochaines étapes.</p>
        </div>
        <div class="mc-chips">
          <a routerLink="/moods" class="mc-btn mc-btn-primary mc-btn-sm">
            <app-icon name="plus" [size]="15" />
            <span>Noter mon humeur</span>
          </a>
          <a routerLink="/journals" class="mc-btn mc-btn-outline mc-btn-sm">
            <app-icon name="journal" [size]="15" />
            <span>Nouveau journal</span>
          </a>
          <a routerLink="/chatbot" class="mc-btn mc-btn-secondary mc-btn-sm">
            <app-icon name="sparkles" [size]="15" />
            <span>Assistant IA</span>
          </a>
        </div>
      </div>

      @if (auth.currentUser() && !auth.currentUser()?.isEmailVerified) {
        <div class="mc-alert mc-alert-warning mc-verify-banner">
          <div style="display: flex; align-items: center; gap: 0.6rem;">
            <app-icon name="mail" [size]="17" />
            <span>Votre adresse e-mail n'est pas encore vérifiée. Pensez à sécuriser votre compte.</span>
          </div>
          <a routerLink="/auth/verify" class="mc-btn mc-btn-outline mc-btn-sm">Vérifier maintenant</a>
        </div>
      }

      @if (loading()) {
        <div class="mc-card">Chargement de votre tableau de bord...</div>
      } @else if (data(); as d) {
        <!-- ROW 1: Hierarchical Bento (Deep Green Hero Card + 2 Complementary Cards) -->
        <div class="mc-dash-top">
          <!-- Primary Hero Card: Today's Mood & Balance -->
          <div class="mc-card-deep mc-hero-mood-card">
            <div class="mc-hm-head">
              <div>
                <div class="mc-hm-kicker">Humeur du jour</div>
                @if (d.todayMood) {
                  <div class="mc-hm-title">
                    {{ moodMeta[d.todayMood.mood].emoji }} {{ moodMeta[d.todayMood.mood].label }}
                  </div>
                  <div class="mc-hm-sub">Intensité ressentie : <strong>{{ d.todayMood.intensity }}/10</strong></div>
                } @else {
                  <div class="mc-hm-title">Prenez 10 secondes</div>
                  <div class="mc-hm-sub">Notez votre état émotionnel du jour pour enrichir votre suivi.</div>
                }
              </div>
              <div class="mc-score-ring">
                <svg viewBox="0 0 64 64" width="68" height="68" aria-hidden="true">
                  <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="6" />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="#A8DEC0"
                    stroke-width="6"
                    stroke-linecap="round"
                    [attr.stroke-dasharray]="wellnessDash() + ' 164'"
                    transform="rotate(-90 32 32)"
                  />
                </svg>
                <span>{{ wellnessScore() }}</span>
              </div>
            </div>

            @if (d.todayMood?.note) {
              <p class="mc-hm-quote">« {{ d.todayMood!.note }} »</p>
            }

            <div class="mc-hm-actions">
              <a routerLink="/moods" class="mc-hm-btn-light">
                {{ d.todayMood ? 'Mettre à jour mon humeur' : 'Faire mon check-in' }}
                <app-icon name="arrow-up-right" [size]="15" />
              </a>
              <span class="mc-hm-chip">
                {{ d.moodEvolution.length }} entrée(s) • 7 j
              </span>
            </div>
          </div>

          <!-- Secondary Card: Quick Journal & AI Insight -->
          <div class="mc-dash-mid-stack">
            <div class="mc-card mc-card-blue mc-insight-card">
              <div class="mc-kicker-row">
                <span class="mc-mini-icon blue"><app-icon name="sparkles" [size]="15" /></span>
                <span class="mc-card-kicker">Insight IA de progression</span>
              </div>
              @if (!auth.consent().aiMoodAnalysisConsent) {
                <p style="font-size: 0.9rem; margin: 0.5rem 0 0.85rem; color: var(--mc-text);">
                  Autorisez l'analyse locale de vos tendances pour recevoir une synthèse bienveillante.
                </p>
                <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="enableAiAnalysis()">
                  Activer l'analyse (consentement)
                </button>
              } @else {
                <p style="font-size: 0.92rem; margin: 0.5rem 0 0.65rem; color: var(--mc-text);">{{ aiTrendSummary() }}</p>
                <span class="mc-badge mc-badge-green"><app-icon name="shield" [size]="12" /> Outil indicatif</span>
              }
            </div>

            <a routerLink="/journals" class="mc-card mc-quick-journal">
              <div style="display: flex; align-items: center; gap: 0.8rem;">
                <span class="mc-mini-icon green"><app-icon name="journal" [size]="17" /></span>
                <div>
                  <strong style="display: block; color: var(--mc-text);">Accès rapide au Journal</strong>
                  <small class="mc-muted">Strictement privé • Écrire une note</small>
                </div>
              </div>
              <span class="mc-arrow-soft"><app-icon name="arrow-up-right" [size]="16" /></span>
            </a>
          </div>

          <!-- Third Card: Upcoming Appointments -->
          <div class="mc-card mc-apt-panel">
            <div class="mc-card-head">
              <div class="mc-kicker-row">
                <span class="mc-mini-icon green"><app-icon name="calendar" [size]="15" /></span>
                <h2 class="mc-card-title">Rendez-vous</h2>
              </div>
              <a routerLink="/appointments" class="mc-link-sm">Voir tout</a>
            </div>

            @if (d.upcomingAppointments.length === 0) {
              <div class="mc-apt-empty">
                <p class="mc-muted" style="font-size: 0.88rem; margin: 0 0 0.85rem;">
                  Aucun rendez-vous planifié pour le moment.
                </p>
                <a routerLink="/psychologists" class="mc-btn mc-btn-outline mc-btn-sm" style="width: 100%;">
                  Trouver un psychologue
                </a>
              </div>
            } @else {
              <div style="display: flex; flex-direction: column; gap: 0.65rem;">
                @for (apt of d.upcomingAppointments.slice(0, 3); track apt._id) {
                  <div class="mc-apt-item">
                    <div class="mc-apt-date-chip">
                      <strong>{{ apt.scheduledAt | date:'dd' }}</strong>
                      <small>{{ apt.scheduledAt | date:'MMM' }}</small>
                    </div>
                    <div style="min-width: 0; flex: 1;">
                      <strong style="display: block; font-size: 0.9rem;">{{ apt.scheduledAt | date:'HH:mm' }} • {{ apt.durationMinutes }} min</strong>
                      <span class="mc-muted" style="font-size: 0.82rem;">{{ apt.mode === 'en_ligne' ? 'Visioconférence' : 'Présentiel' }}</span>
                    </div>
                    <span class="mc-badge mc-badge-blue">{{ apt.status === 'confirmed' ? 'Confirmé' : 'En attente' }}</span>
                  </div>
                }
              </div>
            }
          </div>
        </div>

        <!-- ROW 2: 7-Day Evolution Chart (always structured) + Recommendations -->
        <div class="mc-dash-mid">
          <div class="mc-card">
            <div class="mc-card-head" style="margin-bottom: 1.1rem;">
              <div>
                <h2 class="mc-card-title">Évolution sur 7 jours</h2>
                <p class="mc-muted" style="font-size: 0.86rem; margin: 0;">Intensité émotionnelle quotidienne (1 à 10)</p>
              </div>
              <div class="mc-chart-stat-pill">
                <span>Moyenne :</span>
                <strong>{{ weeklyAverage() }}/10</strong>
              </div>
            </div>

            <div class="mc-week-chart">
              @for (slot of sevenDaySlots(); track slot.dateKey) {
                <div class="mc-wcol">
                  <div class="mc-wbar-area">
                    <div class="mc-wbar-track">
                      <div
                        class="mc-wbar-fill"
                        [class.empty]="!slot.entry"
                        [style.height.%]="slot.entry ? slot.entry.intensity * 10 : 12"
                        [style.background]="slot.entry ? moodMeta[slot.entry.mood].color : '#E7ECE9'"
                      ></div>
                    </div>
                    @if (slot.entry) {
                      <span class="mc-wbar-val">{{ slot.entry.intensity }}</span>
                    }
                  </div>
                  <div class="mc-wday-emoji">{{ slot.entry ? moodMeta[slot.entry.mood].emoji : '·' }}</div>
                  <div class="mc-wday-lbl" [class.today]="slot.isToday">{{ slot.dayLabel }}</div>
                </div>
              }
            </div>

            <div class="mc-chart-footer">
              <div class="mc-mini-kpi">
                <span class="mc-muted">Émotion dominante</span>
                <strong>{{ dominantMoodLabel() }}</strong>
              </div>
              <div class="mc-mini-kpi">
                <span class="mc-muted">Bilans réalisés</span>
                <strong>{{ d.recentQuestionnaires.length }}</strong>
              </div>
              <div class="mc-mini-kpi">
                <span class="mc-muted">Rappels actifs</span>
                <strong>{{ activeRemindersCount() }}</strong>
              </div>
            </div>
          </div>

          <div class="mc-card">
            <div class="mc-card-head" style="margin-bottom: 1rem;">
              <div>
                <h2 class="mc-card-title">Exercices recommandés</h2>
                <p class="mc-muted" style="font-size: 0.86rem; margin: 0;">Adaptés à votre humeur récente</p>
              </div>
              <a routerLink="/relaxation" class="mc-link-sm">Bibliothèque</a>
            </div>

            <div style="display: flex; flex-direction: column; gap: 0.7rem;">
              @for (ex of d.recommendedExercises; track ex._id) {
                <a routerLink="/relaxation" class="mc-rec-item">
                  <span class="mc-rec-icon"><app-icon name="wind" [size]="18" /></span>
                  <div style="flex: 1; min-width: 0;">
                    <strong style="display: block; color: var(--mc-text); font-size: 0.94rem;">{{ ex.title }}</strong>
                    <small class="mc-muted">{{ exerciseLabels[ex.category] || ex.category }} • {{ ex.durationMinutes }} min</small>
                  </div>
                  <span class="mc-rec-arrow"><app-icon name="arrow-up-right" [size]="15" /></span>
                </a>
              } @empty {
                <div class="mc-empty" style="padding: 1.5rem;">Découvrez nos exercices guidés dans l'espace Relaxation.</div>
              }
            </div>
          </div>
        </div>

        <!-- ROW 3: Recent Questionnaires + Reminders -->
        <div class="mc-grid mc-grid-2" style="margin-top: 1.25rem;">
          <div class="mc-card">
            <div class="mc-card-head" style="margin-bottom: 0.9rem;">
              <h2 class="mc-card-title">Derniers bilans indicatifs</h2>
              <a routerLink="/questionnaires" class="mc-link-sm">Nouveau bilan</a>
            </div>
            @for (res of d.recentQuestionnaires.slice(0, 3); track res._id) {
              <div class="mc-list-row">
                <div>
                  <strong style="font-size: 0.94rem;">{{ res.resultTitle }}</strong>
                  <div class="mc-muted" style="font-size: 0.83rem;">
                    Score : {{ res.totalScore }}/{{ res.maxPossibleScore }} • {{ res.completedAt | date:'dd/MM/yyyy' }}
                  </div>
                </div>
                <span class="mc-badge mc-badge-green">{{ res.level }}</span>
              </div>
            } @empty {
              <div class="mc-empty" style="padding: 1.5rem;">
                Aucun bilan complété. Faites un point stress ou sommeil en 2 minutes.
              </div>
            }
          </div>

          <div class="mc-card">
            <div class="mc-card-head" style="margin-bottom: 0.9rem;">
              <h2 class="mc-card-title">Mes rappels quotidiens</h2>
              <span class="mc-badge mc-badge-neutral">{{ activeRemindersCount() }} actifs</span>
            </div>
            <form [formGroup]="reminderForm" (ngSubmit)="addReminder()" class="mc-reminder-form">
              <input class="mc-input" style="flex: 1; min-width: 160px;" formControlName="title" placeholder="Ex : Pause respiration" />
              <input type="time" class="mc-input" style="max-width: 125px;" formControlName="time" />
              <button type="submit" class="mc-btn mc-btn-primary mc-btn-sm" [disabled]="reminderForm.invalid">Ajouter</button>
            </form>
            <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-top: 0.85rem;">
              @for (rem of reminders(); track rem._id) {
                <div class="mc-list-row">
                  <div style="display: flex; align-items: center; gap: 0.6rem;">
                    <span class="mc-badge mc-badge-blue">{{ rem.time }}</span>
                    <strong style="font-size: 0.92rem;">{{ rem.title }}</strong>
                  </div>
                  <div style="display: flex; gap: 0.4rem;">
                    <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="toggleReminder(rem)">
                      {{ rem.isActive ? 'Actif' : 'Pause' }}
                    </button>
                    <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="removeReminder(rem._id)">✕</button>
                  </div>
                </div>
              } @empty {
                <p class="mc-muted" style="font-size: 0.88rem; margin: 0.35rem 0 0;">Aucun rappel programmé pour le moment.</p>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .mc-eyebrow-date {
      display: inline-block;
      font-size: 0.82rem;
      font-weight: 600;
      text-transform: capitalize;
      color: var(--mc-primary);
      margin-bottom: 0.2rem;
    }
    .mc-verify-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    /* Bento Top */
    .mc-dash-top {
      display: grid;
      grid-template-columns: 1.35fr 1fr 1fr;
      gap: 1.25rem;
      margin-bottom: 1.25rem;
    }
    .mc-hero-mood-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1rem;
    }
    .mc-hm-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
    }
    .mc-hm-kicker {
      font-size: 0.76rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #B7DAC5;
      margin-bottom: 0.35rem;
    }
    .mc-hm-title {
      font-family: var(--mc-font-heading);
      font-size: 1.6rem;
      font-weight: 800;
      line-height: 1.2;
    }
    .mc-hm-sub {
      font-size: 0.9rem;
      color: #DCECE3;
      margin-top: 0.25rem;
    }
    .mc-score-ring {
      position: relative;
      width: 68px;
      height: 68px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
    }
    .mc-score-ring span {
      position: absolute;
      font-family: var(--mc-font-heading);
      font-weight: 800;
      font-size: 1.05rem;
      color: #FFFFFF;
    }
    .mc-hm-quote {
      margin: 0;
      font-size: 0.9rem;
      color: #E4F1E9;
      font-style: italic;
      background: rgba(255, 255, 255, 0.09);
      padding: 0.65rem 0.9rem;
      border-radius: 12px;
    }
    .mc-hm-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.6rem;
    }
    .mc-hm-btn-light {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      background: #FFFFFF;
      color: var(--mc-primary);
      font-weight: 700;
      font-size: 0.88rem;
      padding: 0.55rem 1.05rem;
      border-radius: 999px;
      text-decoration: none;
    }
    .mc-hm-btn-light:hover {
      background: var(--mc-primary-soft);
    }
    .mc-hm-chip {
      font-size: 0.8rem;
      font-weight: 600;
      color: #D7EAE0;
    }

    .mc-dash-mid-stack {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .mc-insight-card {
      flex: 1;
      padding: 1.25rem;
    }
    .mc-quick-journal {
      padding: 1rem 1.15rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
    }
    .mc-quick-journal:hover {
      border-color: var(--mc-primary);
      background: var(--mc-primary-tint);
    }
    .mc-kicker-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .mc-card-kicker {
      font-size: 0.8rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--mc-secondary-deep);
    }
    .mc-mini-icon {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .mc-mini-icon.green {
      background: var(--mc-primary-soft);
      color: var(--mc-primary);
    }
    .mc-mini-icon.blue {
      background: rgba(255, 255, 255, 0.75);
      color: var(--mc-secondary-deep);
    }
    .mc-arrow-soft {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--mc-primary-soft);
      color: var(--mc-primary);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .mc-card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.85rem;
    }
    .mc-card-title {
      font-size: 1.12rem;
      margin: 0;
    }
    .mc-link-sm {
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--mc-primary);
    }

    .mc-apt-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.65rem 0.75rem;
      border-radius: 12px;
      background: var(--mc-bg);
      border: 1px solid var(--mc-border);
    }
    .mc-apt-date-chip {
      width: 44px;
      height: 46px;
      border-radius: 10px;
      background: var(--mc-primary-soft);
      color: var(--mc-primary);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      line-height: 1.05;
      flex-shrink: 0;
    }
    .mc-apt-date-chip small {
      font-size: 0.7rem;
      text-transform: uppercase;
      font-weight: 700;
    }
    .mc-apt-empty {
      background: var(--mc-bg);
      border: 1px dashed var(--mc-border-strong);
      border-radius: 14px;
      padding: 1.15rem;
      text-align: center;
    }

    /* Middle Grid */
    .mc-dash-mid {
      display: grid;
      grid-template-columns: 1.45fr 1fr;
      gap: 1.25rem;
    }
    .mc-chart-stat-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.32rem 0.78rem;
      border-radius: 999px;
      background: var(--mc-primary-soft);
      color: var(--mc-primary);
      font-size: 0.84rem;
    }
    .mc-week-chart {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.65rem;
      height: 195px;
      padding: 0.75rem 0.5rem 0.5rem;
      background: var(--mc-bg);
      border: 1px solid var(--mc-border);
      border-radius: 16px;
    }
    .mc-wcol {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      height: 100%;
    }
    .mc-wbar-area {
      position: relative;
      flex: 1;
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
    }
    .mc-wbar-val {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--mc-text-muted);
      margin-bottom: 0.2rem;
      position: absolute;
      top: -2px;
    }
    .mc-wbar-track {
      width: 100%;
      max-width: 28px;
      height: calc(100% - 16px);
      background: #E8ECE9;
      border-radius: 999px;
      display: flex;
      align-items: flex-end;
      overflow: hidden;
    }
    .mc-wbar-fill {
      width: 100%;
      border-radius: 999px;
      transition: height 0.3s ease;
    }
    .mc-wday-emoji {
      font-size: 0.95rem;
      line-height: 1.2;
    }
    .mc-wday-lbl {
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--mc-text-muted);
      text-transform: capitalize;
    }
    .mc-wday-lbl.today {
      color: var(--mc-primary);
      font-weight: 800;
    }
    .mc-chart-footer {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.75rem;
      margin-top: 1rem;
    }
    .mc-mini-kpi {
      background: var(--mc-surface-muted);
      border-radius: 12px;
      padding: 0.65rem 0.85rem;
      display: flex;
      flex-direction: column;
      font-size: 0.8rem;
    }
    .mc-mini-kpi strong {
      font-size: 1rem;
      color: var(--mc-text);
      margin-top: 0.1rem;
    }

    .mc-rec-item {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      padding: 0.85rem 0.95rem;
      border-radius: 14px;
      background: var(--mc-bg);
      border: 1px solid var(--mc-border);
      transition: all 0.16s ease;
    }
    .mc-rec-item:hover {
      border-color: var(--mc-primary);
      background: var(--mc-primary-tint);
    }
    .mc-rec-icon {
      width: 40px;
      height: 40px;
      border-radius: 11px;
      background: var(--mc-primary-soft);
      color: var(--mc-primary);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .mc-rec-arrow {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: var(--mc-primary);
      color: #FFFFFF;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .mc-list-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      padding: 0.7rem 0.9rem;
      background: var(--mc-bg);
      border: 1px solid var(--mc-border);
      border-radius: 12px;
      margin-bottom: 0.45rem;
    }
    .mc-reminder-form {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    @media (max-width: 1120px) {
      .mc-dash-top,
      .mc-dash-mid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(MindcareApiService);
  private readonly fb = inject(FormBuilder);

  readonly todayDate = new Date();
  readonly loading = signal(true);
  readonly data = signal<DashboardData | null>(null);
  readonly reminders = signal<Reminder[]>([]);
  readonly moodMeta = MOOD_META;
  readonly exerciseLabels = EXERCISE_CATEGORY_LABELS;

  readonly reminderForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    time: ['09:00', Validators.required]
  });

  readonly sevenDaySlots = computed(() => {
    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const entries = this.data()?.moodEvolution || [];
    const todayStr = new Date().toDateString();
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const match =
        [...entries].reverse().find((e) => new Date(e.date).toDateString() === d.toDateString()) || null;
      out.push({
        dateKey: d.toISOString().slice(0, 10),
        dayLabel: days[d.getDay()],
        isToday: d.toDateString() === todayStr,
        entry: match
      });
    }
    return out;
  });

  readonly weeklyAverage = computed(() => {
    const entries = this.data()?.moodEvolution || [];
    if (entries.length === 0) return '—';
    return (entries.reduce((acc, e) => acc + e.intensity, 0) / entries.length).toFixed(1);
  });

  readonly wellnessScore = computed(() => {
    const entries = this.data()?.moodEvolution || [];
    if (entries.length === 0) return 0;
    const avg = entries.reduce((acc, e) => acc + e.intensity, 0) / entries.length;
    return Math.round((avg / 10) * 100);
  });

  readonly wellnessDash = computed(() => {
    const circumference = 163.36;
    return ((this.wellnessScore() / 100) * circumference).toFixed(1);
  });

  readonly dominantMoodLabel = computed(() => {
    const entries = this.data()?.moodEvolution || [];
    if (entries.length === 0) return '—';
    const counts: Record<string, number> = {};
    for (const e of entries) counts[e.mood] = (counts[e.mood] || 0) + 1;
    const topMood = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] as MoodEmotion | undefined;
    return topMood ? `${MOOD_META[topMood].emoji} ${MOOD_META[topMood].label}` : '—';
  });

  readonly activeRemindersCount = computed(
    () => this.reminders().filter((r) => r.isActive).length
  );

  readonly aiTrendSummary = computed(() => {
    const entries = this.data()?.moodEvolution || [];
    if (entries.length === 0) {
      return 'Enregistrez quelques humeurs pour générer une analyse de progression.';
    }
    return `Sur ${entries.length} entrées récentes, votre émotion dominante est ${this.dominantMoodLabel()} (moyenne ${this.weeklyAverage()}/10).`;
  });

  ngOnInit(): void {
    this.api.getDashboard(7).subscribe({
      next: (res) => {
        this.data.set(res);
        this.reminders.set(res.reminders || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  enableAiAnalysis(): void {
    this.auth.updateConsent({ aiMoodAnalysisConsent: true });
  }

  addReminder(): void {
    if (this.reminderForm.invalid) return;
    this.api.createReminder({ ...this.reminderForm.getRawValue(), type: 'custom' }).subscribe({
      next: (res) => {
        this.reminders.update((list) => [...list, res.reminder]);
        this.reminderForm.reset({ title: '', time: '09:00' });
      }
    });
  }

  toggleReminder(rem: Reminder): void {
    this.api.updateReminder(rem._id, { isActive: !rem.isActive }).subscribe({
      next: (res) => {
        this.reminders.update((list) => list.map((r) => (r._id === rem._id ? res.reminder : r)));
      }
    });
  }

  removeReminder(id: string): void {
    this.api.deleteReminder(id).subscribe({
      next: () => this.reminders.update((list) => list.filter((r) => r._id !== id))
    });
  }
}
