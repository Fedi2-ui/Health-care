import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Article, Exercise, ExerciseProgress } from '../../core/models/mindcare.models';
import { AuthService } from '../../core/services/auth.service';
import { MindcareApiService } from '../../core/services/mindcare-api.service';
import { ARTICLE_CATEGORY_LABELS, EXERCISE_CATEGORY_LABELS } from '../../core/utils/mindcare.constants';

@Component({
  selector: 'app-relaxation',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  template: `
    <div class="mc-container mc-page">
      <div class="mc-page-header">
        <div>
          <h1 class="mc-page-title">Relaxation & Bibliothèque Validée</h1>
          <p class="mc-page-subtitle">Exercices guidés, respiration immersive et articles validés par des professionnels.</p>
        </div>
        <div class="mc-chips">
          <button type="button" class="mc-chip" [class.active]="activeTab() === 'breathing'" (click)="activeTab.set('breathing')">
            🌬️ Respiration guidée
          </button>
          <button type="button" class="mc-chip" [class.active]="activeTab() === 'exercises'" (click)="activeTab.set('exercises')">
            🧘 Tous les exercices
          </button>
          <button type="button" class="mc-chip" [class.active]="activeTab() === 'articles'" (click)="activeTab.set('articles')">
            📖 Articles & Recherche
          </button>
        </div>
      </div>

      <!-- Immersive Breathing Mode (Inspired by Image 4) -->
      @if (activeTab() === 'breathing') {
        <div class="mc-breath-stage">
          <div class="mc-breath-top">
            <div>
              <h2 style="color: #ffffff; margin: 0;">Respiration 4 · 4 · 6 · 2</h2>
              <p style="color: #b5cbbd; margin: 0.25rem 0 0; font-size: 0.94rem;">
                Un cycle calme suffit pour apaiser votre système nerveux.
              </p>
            </div>
            <div style="display: flex; gap: 0.5rem;">
              <button type="button" class="mc-breath-ctrl" (click)="breathRunning() ? stopBreath() : startBreath()">
                {{ breathRunning() ? '⏸ Pause' : '▶ Démarrer' }}
              </button>
              <button type="button" class="mc-breath-ctrl" (click)="resetBreath()">↺ Réinitialiser</button>
            </div>
          </div>

          <div class="mc-breath-center">
            <div class="mc-breath-ring" [class.inhale]="breathPhase() === 'Inspirez'" [class.exhale]="breathPhase() === 'Expirez'">
              <span class="mc-phase-kicker">PHASE ACTUELLE</span>
              <strong class="mc-phase-title">{{ breathPhase() }}</strong>
              <span class="mc-phase-sec">{{ breathPhaseSeconds() }}s</span>
            </div>
          </div>

          <div class="mc-breath-bottom">
            <div class="mc-breath-timer">{{ formatSeconds(breathTotalLeft()) }}</div>
            <div class="mc-chips" style="justify-content: center;">
              @for (dur of [30, 60, 90, 120]; track dur) {
                <button
                  type="button"
                  class="mc-dur-pill"
                  [class.active]="breathDuration() === dur"
                  (click)="setBreathDuration(dur)"
                >
                  {{ dur === 120 ? '2 min' : dur + ' sec' }}
                </button>
              }
            </div>
          </div>
        </div>
      }

      @if (activeTab() === 'exercises') {
        @if (activeExercise(); as ex) {
          <div class="mc-card mc-card-soft" style="margin-bottom: 1.5rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
              <div>
                <span class="mc-badge mc-badge-green">{{ exerciseLabels[ex.category] || ex.category }}</span>
                <h2 style="margin-top: 0.45rem;">{{ ex.title }}</h2>
              </div>
              <div class="mc-timer-box">{{ formatSeconds(secondsLeft()) }}</div>
            </div>

            <p>{{ ex.description }}</p>
            @if (ex.instructions.length > 0) {
              <ol>
                @for (step of ex.instructions; track step) {
                  <li>{{ step }}</li>
                }
              </ol>
            }

            <div style="display: flex; flex-wrap: wrap; gap: 0.65rem; margin-top: 1rem;">
              @if (!timerRunning()) {
                <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="startTimer()">▶ Démarrer</button>
              } @else {
                <button type="button" class="mc-btn mc-btn-secondary mc-btn-sm" (click)="pauseTimer()">⏸ Pause</button>
              }
              @if (auth.isAuthenticated()) {
                <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="markCompleted(ex)">
                  ✓ Marquer comme terminé
                </button>
              }
              <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="closePlayer()">Fermer</button>
            </div>
            @if (completionMsg()) {
              <div class="mc-alert mc-alert-success" style="margin-top: 0.75rem;">{{ completionMsg() }}</div>
            }
          </div>
        }

        <div class="mc-chips" style="margin-bottom: 1rem;">
          <button type="button" class="mc-chip" [class.active]="selectedExerciseCat() === ''" (click)="filterExercises('')">
            Tous
          </button>
          @for (cat of exerciseCatKeys; track cat) {
            <button type="button" class="mc-chip" [class.active]="selectedExerciseCat() === cat" (click)="filterExercises(cat)">
              {{ exerciseLabels[cat] }}
            </button>
          }
        </div>

        <div class="mc-grid mc-grid-3">
          @for (ex of exercises(); track ex._id) {
            <article class="mc-card">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="mc-badge mc-badge-blue">{{ exerciseLabels[ex.category] || ex.category }}</span>
                <span class="mc-muted" style="font-size: 0.85rem;">{{ ex.durationMinutes }} min • {{ ex.difficulty }}</span>
              </div>
              <h3 style="margin-top: 0.7rem;">{{ ex.title }}</h3>
              <p class="mc-muted" style="font-size: 0.94rem;">{{ ex.description }}</p>
              <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="openPlayer(ex)">
                Lancer l'exercice
              </button>
            </article>
          } @empty {
            <div class="mc-empty">Aucun exercice trouvé.</div>
          }
        </div>

        @if (auth.isAuthenticated() && progress().length > 0) {
          <div class="mc-card" style="margin-top: 1.5rem;">
            <h2 style="font-size: 1.15rem;">Mes dernières séances</h2>
            @for (p of progress().slice(0, 5); track p._id) {
              <div style="padding: 0.5rem 0; border-bottom: 1px solid var(--mc-border);">
                ✓ Séance complétée le {{ p.completedAt | date:'dd/MM/yyyy HH:mm' }}
              </div>
            }
          </div>
        }
      }

      @if (activeTab() === 'articles') {
        <div class="mc-card" style="margin-bottom: 1.25rem;">
          <input
            class="mc-input"
            [(ngModel)]="articleSearch"
            (ngModelChange)="loadArticles()"
            placeholder="🔍 Recherche intelligente par thème ou symptôme (ex: insomnie, respiration, stress)..."
          />
          <div class="mc-chips" style="margin-top: 0.85rem;">
            <button type="button" class="mc-chip" [class.active]="selectedArticleCat() === ''" (click)="filterArticles('')">
              Toutes catégories
            </button>
            @for (cat of articleCatKeys; track cat) {
              <button type="button" class="mc-chip" [class.active]="selectedArticleCat() === cat" (click)="filterArticles(cat)">
                {{ articleLabels[cat] }}
              </button>
            }
          </div>
        </div>

        <div class="mc-grid mc-grid-3">
          @for (art of articles(); track art._id) {
            <article class="mc-card">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="mc-badge mc-badge-green">{{ articleLabels[art.category] || art.category }}</span>
                <span class="mc-muted" style="font-size: 0.85rem;">{{ art.readTimeMinutes }} min</span>
              </div>
              <h3 style="margin-top: 0.7rem;">{{ art.title }}</h3>
              <p class="mc-muted" style="font-size: 0.94rem;">{{ art.summary }}</p>
              <a [routerLink]="['/articles', art._id]" class="mc-btn mc-btn-outline mc-btn-sm">Lire l'article ↗</a>
            </article>
          } @empty {
            <div class="mc-empty">Aucun article ne correspond à votre recherche.</div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .mc-breath-stage {
      background: radial-gradient(circle at 50% 42%, #183625 0%, #0d1c14 75%);
      border-radius: 24px;
      padding: 2rem;
      color: #ffffff;
      box-shadow: var(--mc-shadow-lg);
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }
    .mc-breath-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .mc-breath-ctrl {
      padding: 0.55rem 1.1rem;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.25);
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
      font-weight: 600;
      cursor: pointer;
    }
    .mc-breath-center {
      display: grid;
      place-items: center;
      padding: 1rem 0;
    }
    .mc-breath-ring {
      width: 240px;
      height: 240px;
      border-radius: 50%;
      border: 2px solid rgba(168, 213, 186, 0.55);
      background: radial-gradient(circle, rgba(168, 213, 186, 0.22) 0%, rgba(16, 40, 26, 0.85) 70%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
      box-shadow: 0 0 50px rgba(168, 213, 186, 0.18);
      transition: transform 1.2s ease-in-out;
    }
    .mc-breath-ring.inhale {
      transform: scale(1.08);
    }
    .mc-breath-ring.exhale {
      transform: scale(0.95);
    }
    .mc-phase-kicker {
      font-size: 0.72rem;
      letter-spacing: 0.16em;
      color: #a8d5ba;
    }
    .mc-phase-title {
      font-family: var(--mc-font-heading);
      font-size: 2rem;
      font-weight: 700;
    }
    .mc-phase-sec {
      font-size: 1.2rem;
      color: #d7ebe0;
    }
    .mc-breath-bottom {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.85rem;
    }
    .mc-breath-timer {
      font-family: monospace;
      font-size: 1.15rem;
      letter-spacing: 0.12em;
      color: #d7ebe0;
    }
    .mc-dur-pill {
      padding: 0.45rem 1rem;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.22);
      background: transparent;
      color: #cfe3d7;
      font-weight: 600;
      cursor: pointer;
    }
    .mc-dur-pill.active {
      background: rgba(168, 213, 186, 0.24);
      border-color: #a8d5ba;
      color: #ffffff;
    }
    .mc-timer-box {
      font-family: var(--mc-font-heading);
      font-size: 1.6rem;
      font-weight: 700;
      padding: 0.45rem 1.1rem;
      border-radius: var(--mc-radius-md);
      background: var(--mc-surface);
      border: 1px solid var(--mc-primary-pastel);
      color: var(--mc-btn-dark);
    }
  `]
})
export class RelaxationComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly api = inject(MindcareApiService);

  readonly activeTab = signal<'breathing' | 'exercises' | 'articles'>('breathing');
  readonly exercises = signal<Exercise[]>([]);
  readonly articles = signal<Article[]>([]);
  readonly progress = signal<ExerciseProgress[]>([]);
  readonly selectedExerciseCat = signal('');
  readonly selectedArticleCat = signal('');
  readonly activeExercise = signal<Exercise | null>(null);
  readonly secondsLeft = signal(0);
  readonly timerRunning = signal(false);
  readonly completionMsg = signal('');

  // Breathing player state (4-4-6-2 cycle = 16s)
  readonly breathDuration = signal(60);
  readonly breathTotalLeft = signal(60);
  readonly breathRunning = signal(false);
  readonly breathElapsedInCycle = signal(0);

  readonly breathPhase = computed(() => {
    const t = this.breathElapsedInCycle() % 16;
    if (t < 4) return 'Inspirez';
    if (t < 8) return 'Retenez';
    if (t < 14) return 'Expirez';
    return 'Pause';
  });

  readonly breathPhaseSeconds = computed(() => {
    const t = this.breathElapsedInCycle() % 16;
    if (t < 4) return 4 - t;
    if (t < 8) return 8 - t;
    if (t < 14) return 14 - t;
    return 16 - t;
  });

  articleSearch = '';
  private timerId: ReturnType<typeof setInterval> | null = null;
  private breathId: ReturnType<typeof setInterval> | null = null;

  readonly exerciseLabels = EXERCISE_CATEGORY_LABELS;
  readonly articleLabels = ARTICLE_CATEGORY_LABELS;
  readonly exerciseCatKeys = Object.keys(EXERCISE_CATEGORY_LABELS);
  readonly articleCatKeys = Object.keys(ARTICLE_CATEGORY_LABELS);

  ngOnInit(): void {
    this.loadExercises();
    this.loadArticles();
    if (this.auth.isAuthenticated()) {
      this.api.getMyExerciseProgress().subscribe({
        next: (res) => this.progress.set(res.progress || []),
        error: () => {}
      });
    }
  }

  ngOnDestroy(): void {
    this.pauseTimer();
    this.stopBreath();
  }

  setBreathDuration(sec: number): void {
    this.stopBreath();
    this.breathDuration.set(sec);
    this.breathTotalLeft.set(sec);
    this.breathElapsedInCycle.set(0);
  }

  startBreath(): void {
    if (this.breathRunning()) return;
    this.breathRunning.set(true);
    this.breathId = setInterval(() => {
      if (this.breathTotalLeft() <= 1) {
        this.breathTotalLeft.set(0);
        this.stopBreath();
      } else {
        this.breathTotalLeft.update((v) => v - 1);
        this.breathElapsedInCycle.update((v) => v + 1);
      }
    }, 1000);
  }

  stopBreath(): void {
    this.breathRunning.set(false);
    if (this.breathId) {
      clearInterval(this.breathId);
      this.breathId = null;
    }
  }

  resetBreath(): void {
    this.stopBreath();
    this.breathTotalLeft.set(this.breathDuration());
    this.breathElapsedInCycle.set(0);
  }

  loadExercises(): void {
    this.api.getExercises(this.selectedExerciseCat() || undefined).subscribe((res) => {
      this.exercises.set(res.exercises);
    });
  }

  filterExercises(cat: string): void {
    this.selectedExerciseCat.set(cat);
    this.loadExercises();
  }

  loadArticles(): void {
    this.api.getArticles(this.selectedArticleCat() || undefined, this.articleSearch || undefined).subscribe((res) => {
      this.articles.set(res.articles);
    });
  }

  filterArticles(cat: string): void {
    this.selectedArticleCat.set(cat);
    this.loadArticles();
  }

  openPlayer(ex: Exercise): void {
    this.pauseTimer();
    this.completionMsg.set('');
    this.activeExercise.set(ex);
    this.secondsLeft.set(ex.durationMinutes * 60);
  }

  closePlayer(): void {
    this.pauseTimer();
    this.activeExercise.set(null);
  }

  startTimer(): void {
    if (this.timerRunning()) return;
    this.timerRunning.set(true);
    this.timerId = setInterval(() => {
      const next = this.secondsLeft() - 1;
      if (next <= 0) {
        this.secondsLeft.set(0);
        this.pauseTimer();
      } else {
        this.secondsLeft.set(next);
      }
    }, 1000);
  }

  pauseTimer(): void {
    this.timerRunning.set(false);
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  markCompleted(ex: Exercise): void {
    this.api.completeExercise(ex._id, ex.durationMinutes, 'calme').subscribe({
      next: () => {
        this.completionMsg.set('Bravo ! Séance enregistrée dans votre suivi.');
        this.api.getMyExerciseProgress().subscribe((res) => this.progress.set(res.progress || []));
      }
    });
  }

  formatSeconds(total: number): string {
    const m = Math.floor(total / 60).toString().padStart(2, '0');
    const s = (total % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }
}
