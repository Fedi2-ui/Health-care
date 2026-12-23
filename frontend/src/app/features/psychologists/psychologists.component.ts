import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PsychologistProfile } from '../../core/models/mindcare.models';
import { AuthService } from '../../core/services/auth.service';
import { MindcareApiService } from '../../core/services/mindcare-api.service';

const DAYS_FR = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

@Component({
  selector: 'app-psychologists',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="mc-container mc-page">
      <div class="mc-page-header">
        <div>
          <h1 class="mc-page-title">Rencontrez nos experts en santé mentale</h1>
          <p class="mc-page-subtitle">
            Praticiens diplômés et vérifiés par l'administration.
          </p>
        </div>
        @if (auth.isPsychologist()) {
          <a routerLink="/psychologist/profile" class="mc-btn mc-btn-secondary">
            Gérer mon profil praticien
          </a>
        }
      </div>

      <!-- Filter Bar (Image 5 style) -->
      <div class="mc-card" style="margin-bottom: 1.5rem;">
        <div class="mc-grid mc-grid-3">
          <input
            class="mc-input"
            [(ngModel)]="specialite"
            (ngModelChange)="load()"
            placeholder="🔍 Spécialité (TCC, Anxiété, Sommeil...)"
          />
          <select class="mc-select" [(ngModel)]="mode" (ngModelChange)="load()">
            <option value="">Tous les modes de consultation</option>
            <option value="en_ligne">En ligne (visioconférence)</option>
            <option value="presentiel">En présentiel</option>
          </select>
          <input
            class="mc-input"
            [(ngModel)]="language"
            (ngModelChange)="load()"
            placeholder="🌐 Langue (Francais, Anglais...)"
          />
        </div>
      </div>

      <!-- Expert Cards Grid -->
      <div class="mc-experts-grid">
        @for (psy of psychologists(); track psy._id) {
          <article class="mc-card mc-expert-card">
            <div class="mc-expert-head">
              <div class="mc-expert-avatar">
                {{ initials(psy) }}
              </div>
              <div>
                <h2 style="font-size: 1.15rem; margin: 0;">
                  Dr {{ formatName(psy.userId.prenom, psy.userId.nom) }}
                </h2>
                <div class="mc-muted" style="font-size: 0.88rem;">
                  {{ capitalize(psy.specialite) }} • {{ psy.experience }} ans d'exp.
                </div>
                <div style="font-size: 0.84rem; margin-top: 0.25rem;">
                  <span class="mc-badge mc-badge-green">✓ Vérifié</span>
                </div>
              </div>
            </div>

            <div class="mc-chips" style="margin: 0.85rem 0;">
              @for (m of psy.consultationModes; track m) {
                <span class="mc-badge mc-badge-blue">{{ m === 'en_ligne' ? 'En ligne' : 'Présentiel' }}</span>
              }
              @for (lang of psy.languages; track lang) {
                <span class="mc-badge mc-badge-neutral">{{ lang }}</span>
              }
            </div>

            <p class="mc-muted" style="font-size: 0.92rem; flex: 1;">
              {{ displayBio(psy) }}
            </p>

            @if (psy.availabilities.length > 0) {
              <div class="mc-avail-pill">
                Dispo :
                @for (slot of psy.availabilities.slice(0, 3); track slot._id || $index) {
                  @if (slot.isActive) {
                    <span>{{ days[slot.dayOfWeek] }} {{ slot.startTime }}</span>
                  }
                }
              </div>
            }

            <div class="mc-expert-footer">
              <div>
                <span class="mc-muted" style="font-size: 0.82rem;">Séance 50 min</span>
                <div style="font-weight: 700; font-size: 1.15rem;">{{ psy.tarif }} €</div>
              </div>
              <a
                [routerLink]="['/appointments']"
                [queryParams]="{ psychologistId: psy._id }"
                class="mc-btn mc-btn-primary mc-btn-sm"
              >
                Réserver
              </a>
            </div>
          </article>
        } @empty {
          <div class="mc-empty">Aucun psychologue vérifié ne correspond aux critères.</div>
        }
      </div>
    </div>
  `,
  styles: [`
    .mc-experts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 390px));
      gap: 1.25rem;
    }
    .mc-expert-card {
      display: flex;
      flex-direction: column;
    }
    .mc-expert-head {
      display: flex;
      align-items: center;
      gap: 0.9rem;
    }
    .mc-expert-avatar {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--mc-primary-soft), var(--mc-secondary-soft));
      border: 2px solid var(--mc-primary-pastel);
      color: var(--mc-btn-dark);
      font-family: var(--mc-font-heading);
      font-weight: 700;
      font-size: 1.15rem;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .mc-avail-pill {
      background: var(--mc-primary-tint);
      border: 1px solid var(--mc-primary-pastel);
      color: var(--mc-btn-dark);
      padding: 0.45rem 0.75rem;
      border-radius: 10px;
      font-size: 0.84rem;
      font-weight: 600;
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      margin-bottom: 0.9rem;
    }
    .mc-expert-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 0.85rem;
      border-top: 1px solid var(--mc-border);
    }
  `]
})
export class PsychologistsComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(MindcareApiService);

  readonly psychologists = signal<PsychologistProfile[]>([]);
  readonly days = DAYS_FR;

  specialite = '';
  mode = '';
  language = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api
      .getApprovedPsychologists({
        specialite: this.specialite || undefined,
        mode: this.mode || undefined,
        language: this.language || undefined
      })
      .subscribe((res) => this.psychologists.set(res.psychologists));
  }

  capitalize(value?: string): string {
    if (!value) return '';
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  formatName(prenom?: string, nom?: string): string {
    return [this.capitalize(prenom), this.capitalize(nom)].filter(Boolean).join(' ');
  }

  initials(psy: PsychologistProfile): string {
    return `${psy.userId?.prenom?.[0] || ''}${psy.userId?.nom?.[0] || ''}`.toUpperCase() || 'DR';
  }

  displayBio(psy: PsychologistProfile): string {
    const desc = (psy.description || '').trim();
    if (desc.length >= 15) return desc;
    return `Psychologue ${psy.specialite} • Diplôme : ${this.capitalize(psy.diplome)}.`;
  }
}
