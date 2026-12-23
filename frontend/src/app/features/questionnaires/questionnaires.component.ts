import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Questionnaire, QuestionnaireResult } from '../../core/models/mindcare.models';
import { MindcareApiService } from '../../core/services/mindcare-api.service';

@Component({
  selector: 'app-questionnaires',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="mc-container mc-page">
      <div class="mc-page-header">
        <div>
          <h1 class="mc-page-title">Questionnaires d'auto-évaluation</h1>
          <p class="mc-page-subtitle">Bilans indicatifs de bien-être — aucun diagnostic médical.</p>
        </div>
      </div>

      <div class="mc-alert mc-alert-info">
        <strong>Information importante :</strong> Ces questionnaires sont des outils indicatifs de réflexion personnelle
        et ne remplacent jamais l'avis d'un professionnel de santé.
      </div>

      @if (activeResult(); as res) {
        <div class="mc-card mc-card-soft" style="margin-bottom: 1.5rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
            <h2 style="margin: 0;">Résultat : {{ res.resultTitle }}</h2>
            <span class="mc-badge mc-badge-green">Score : {{ res.totalScore }}/{{ res.maxPossibleScore }} ({{ res.level }})</span>
          </div>
          <p style="margin-top: 0.75rem;">{{ res.interpretation }}</p>
          @if (res.recommendations.length > 0) {
            <strong>Recommandations :</strong>
            <ul>
              @for (rec of res.recommendations; track rec) {
                <li>{{ rec }}</li>
              }
            </ul>
          }
          <p class="mc-muted" style="font-size: 0.84rem;">{{ res.disclaimer }}</p>
          <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="activeResult.set(null)">
            Fermer le résultat
          </button>
        </div>
      }

      @if (selected(); as q) {
        <div class="mc-card" style="margin-bottom: 1.5rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <div>
              <h2 style="margin: 0;">{{ q.title }}</h2>
              <p class="mc-muted" style="margin: 0;">{{ q.description }}</p>
            </div>
            <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="selected.set(null)">← Retour</button>
          </div>

          @for (question of q.questions; track question._id; let idx = $index) {
            <div class="mc-question-block">
              <strong>{{ idx + 1 }}. {{ question.text }}</strong>
              <div class="mc-chips" style="margin-top: 0.65rem;">
                @for (opt of question.options; track opt._id) {
                  <button
                    type="button"
                    class="mc-chip"
                    [class.active]="answers()[question._id] === opt._id"
                    (click)="selectOption(question._id, opt._id)"
                  >
                    {{ opt.label }}
                  </button>
                }
              </div>
            </div>
          }

          <button
            type="button"
            class="mc-btn mc-btn-primary"
            [disabled]="!allAnswered(q) || submitting()"
            (click)="submit(q)"
          >
            {{ submitting() ? 'Calcul en cours...' : 'Valider mes réponses' }}
          </button>
        </div>
      } @else {
        <div class="mc-grid mc-grid-3" style="margin-bottom: 1.5rem;">
          @for (q of questionnaires(); track q._id) {
            <div class="mc-card">
              <span class="mc-badge mc-badge-blue">{{ q.category }}</span>
              <h3 style="margin-top: 0.6rem;">{{ q.title }}</h3>
              <p class="mc-muted" style="font-size: 0.9rem;">{{ q.description }}</p>
              <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="openQuestionnaire(q)">
                Commencer ({{ q.questions.length }} questions)
              </button>
            </div>
          } @empty {
            <div class="mc-empty">Aucun questionnaire disponible.</div>
          }
        </div>
      }

      <div class="mc-card">
        <h2 style="font-size: 1.15rem; margin-bottom: 0.85rem;">Mon historique de bilans</h2>
        @for (r of results(); track r._id) {
          <div class="mc-result-row">
            <div>
              <strong>{{ r.resultTitle }}</strong>
              <div class="mc-muted" style="font-size: 0.84rem;">
                Score : {{ r.totalScore }}/{{ r.maxPossibleScore }} • {{ r.completedAt | date:'dd/MM/yyyy HH:mm' }}
              </div>
            </div>
            <span class="mc-badge mc-badge-green">{{ r.level }}</span>
          </div>
        } @empty {
          <p class="mc-muted">Vous n'avez pas encore complété de questionnaire.</p>
        }
      </div>
    </div>
  `,
  styles: [`
    .mc-question-block {
      padding: 1rem;
      background: var(--mc-surface-muted);
      border-radius: var(--mc-radius-md);
      margin-bottom: 1rem;
    }
    .mc-result-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.65rem 0.85rem;
      border-bottom: 1px solid var(--mc-border);
    }
  `]
})
export class QuestionnairesComponent implements OnInit {
  private readonly api = inject(MindcareApiService);

  readonly questionnaires = signal<Questionnaire[]>([]);
  readonly results = signal<QuestionnaireResult[]>([]);
  readonly selected = signal<Questionnaire | null>(null);
  readonly activeResult = signal<QuestionnaireResult | null>(null);
  readonly answers = signal<Record<string, string>>({});
  readonly submitting = signal(false);

  ngOnInit(): void {
    this.api.getQuestionnaires().subscribe((res) => this.questionnaires.set(res.questionnaires));
    this.loadResults();
  }

  loadResults(): void {
    this.api.getMyQuestionnaireResults().subscribe((res) => this.results.set(res.results));
  }

  openQuestionnaire(q: Questionnaire): void {
    this.answers.set({});
    this.activeResult.set(null);
    this.selected.set(q);
  }

  selectOption(questionId: string, optionId: string): void {
    this.answers.update((prev) => ({ ...prev, [questionId]: optionId }));
  }

  allAnswered(q: Questionnaire): boolean {
    const map = this.answers();
    return q.questions.every((question) => !!map[question._id]);
  }

  submit(q: Questionnaire): void {
    this.submitting.set(true);
    const map = this.answers();
    const payload = q.questions.map((question) => ({
      questionId: question._id,
      optionId: map[question._id]
    }));

    this.api.submitQuestionnaire(q._id, payload).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.activeResult.set(res.result);
        this.selected.set(null);
        this.loadResults();
      },
      error: () => this.submitting.set(false)
    });
  }
}
