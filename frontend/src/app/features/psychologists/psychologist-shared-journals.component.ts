import { DatePipe, UpperCasePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { JournalEntry, PsychologistProfile } from '../../core/models/mindcare.models';
import { MindcareApiService } from '../../core/services/mindcare-api.service';

@Component({
  selector: 'app-psychologist-shared-journals',
  standalone: true,
  imports: [RouterLink, DatePipe, UpperCasePipe],
  template: `
    <div class="mc-container mc-page">
      <div class="mc-page-header">
        <div>
          <span class="mc-badge mc-badge-blue" style="margin-bottom: 0.4rem;">Espace Praticien</span>
          <h1 class="mc-page-title">Journaux partagés par mes patients</h1>
          <p class="mc-page-subtitle">
            Strictement limité aux entrées explicitement partagées avec vous par les patients.
          </p>
        </div>
      </div>

      @if (loading()) {
        <div class="mc-card">Chargement des journaux partagés...</div>
      } @else if (profile()?.status !== 'approved') {
        <div class="mc-card mc-card-soft">
          <h2>Profil en attente de validation</h2>
          <p class="mc-muted">
            Votre compte psychologue doit être validé par un administrateur avant de pouvoir consulter les journaux partagés par vos patients.
          </p>
          <a routerLink="/psychologist/profile" class="mc-btn mc-btn-primary">Vérifier mon dossier & justificatifs</a>
        </div>
      } @else {
        <div class="mc-alert mc-alert-info">
          🔒 Seules les entrées marquées comme partagées avec votre profil apparaissent ici. Les journaux privés restent strictement inaccessibles.
        </div>

        <div style="display: flex; flex-direction: column; gap: 1.15rem;">
          @for (j of journals(); track j._id) {
            <article class="mc-card mc-shared-card">
              <div class="mc-date-badge">
                <span class="mc-date-dow">{{ j.date | date:'EEE' | uppercase }}</span>
                <span class="mc-date-num">{{ j.date | date:'dd' }}</span>
              </div>

              <div style="flex: 1; min-width: 0;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem; flex-wrap: wrap;">
                  <div>
                    <h2 style="font-size: 1.18rem; margin: 0;">{{ j.title }}</h2>
                    <div class="mc-muted" style="font-size: 0.88rem; margin-top: 0.2rem;">
                      Patient : <strong>{{ authorName(j) }}</strong> • {{ j.date | date:'MMMM yyyy • HH:mm' }}
                    </div>
                  </div>
                  <span class="mc-badge mc-badge-green">Partagé avec vous</span>
                </div>

                <p style="margin: 0.85rem 0; white-space: pre-line; font-size: 0.98rem;">{{ j.content }}</p>

                @if (j.tags.length > 0) {
                  <div class="mc-chips">
                    @for (t of j.tags; track t) {
                      <span class="mc-badge mc-badge-neutral">#{{ t }}</span>
                    }
                  </div>
                }
              </div>
            </article>
          } @empty {
            <div class="mc-empty">
              Aucun patient n'a encore partagé d'entrée de journal avec vous.
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .mc-shared-card {
      display: flex;
      gap: 1.25rem;
      align-items: flex-start;
    }
    .mc-date-badge {
      width: 60px;
      height: 64px;
      border-radius: 14px;
      background: var(--mc-primary-tint);
      border: 1px solid var(--mc-primary-pastel);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .mc-date-dow {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--mc-btn-dark);
    }
    .mc-date-num {
      font-family: var(--mc-font-heading);
      font-size: 1.35rem;
      font-weight: 700;
      line-height: 1.1;
    }
    @media (max-width: 640px) {
      .mc-shared-card {
        flex-direction: column;
      }
    }
  `]
})
export class PsychologistSharedJournalsComponent implements OnInit {
  private readonly api = inject(MindcareApiService);

  readonly loading = signal(true);
  readonly profile = signal<PsychologistProfile | null>(null);
  readonly journals = signal<JournalEntry[]>([]);

  ngOnInit(): void {
    this.api.getMyPsychologistProfile().subscribe({
      next: (res) => {
        this.profile.set(res.psychologist);
        if (res.psychologist.status === 'approved') {
          this.api.getSharedJournals().subscribe({
            next: (jRes) => {
              this.journals.set(jRes.journals || []);
              this.loading.set(false);
            },
            error: () => this.loading.set(false)
          });
        } else {
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false)
    });
  }

  authorName(j: JournalEntry): string {
    if (typeof j.userId === 'object' && j.userId) {
      return `${j.userId.prenom} ${j.userId.nom}`;
    }
    return 'Patient';
  }
}
