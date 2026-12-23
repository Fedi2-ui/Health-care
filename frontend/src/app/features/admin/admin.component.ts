import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  Article,
  CommunityReport,
  MoodEmotion,
  PsychologistDocument,
  PsychologistDocumentType,
  PsychologistProfile,
  User
} from '../../core/models/mindcare.models';
import { MindcareApiService } from '../../core/services/mindcare-api.service';
import { MOOD_META } from '../../core/utils/mindcare.constants';
import { IconComponent } from '../../shared/components/icon/icon.component';

type AdminTab = 'overview' | 'psychologists' | 'reports' | 'users' | 'content';

const DOC_TYPE_LABELS: Record<PsychologistDocumentType, string> = {
  diplome: 'Diplôme',
  identite: "Pièce d'identité",
  attestation_professionnelle: 'Attestation pro',
  attestation_experience: "Attestation d'expérience"
};

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, DatePipe, IconComponent],
  template: `
    <div class="mc-container mc-page">
      <div class="mc-page-header">
        <div>
          <span class="mc-badge mc-badge-blue" style="margin-bottom: 0.45rem;">Espace Administrateur</span>
          <h1 class="mc-page-title">Administration & Modération</h1>
          <p class="mc-page-subtitle">Gestion des utilisateurs, validation des praticiens, modération et statistiques anonymisées.</p>
        </div>
        <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="loadAll()">
          <app-icon name="refresh" [size]="15" />
          <span>Actualiser</span>
        </button>
      </div>

      @if (feedback()) {
        <div class="mc-alert mc-alert-success">{{ feedback() }}</div>
      }
      @if (errorMsg()) {
        <div class="mc-alert mc-alert-danger">{{ errorMsg() }}</div>
      }

      <!-- KPI Cards -->
      @if (stats(); as s) {
        <div class="mc-grid mc-grid-4" style="margin-bottom: 1.4rem;">
          <div class="mc-card-deep">
            <div style="font-size: 0.82rem; color: #C6E2D1; font-weight: 600;">Utilisateurs totaux</div>
            <strong class="mc-admin-kpi">{{ s['users']?.total ?? users().length }}</strong>
            <div style="font-size: 0.8rem; color: #DCECE3;">
              {{ s['users']?.byRole?.user ?? 0 }} patients • {{ s['users']?.byRole?.psychologist ?? 0 }} psy • {{ s['users']?.byRole?.admin ?? 0 }} admin
            </div>
          </div>
          <div class="mc-card mc-card-soft">
            <div class="mc-muted" style="font-size: 0.84rem; font-weight: 600;">Psychologues validés</div>
            <strong class="mc-admin-kpi">{{ s['psychologists']?.approved ?? 0 }}</strong>
            <div class="mc-muted" style="font-size: 0.8rem;">
              {{ s['psychologists']?.pending ?? pendingPsychologists().length }} en attente • {{ incompletePsychologists().length }} sans dossier
            </div>
          </div>
          <div class="mc-card">
            <div class="mc-muted" style="font-size: 0.84rem; font-weight: 600;">Rendez-vous</div>
            <strong class="mc-admin-kpi">{{ totalAppointments(s) }}</strong>
            <div class="mc-muted" style="font-size: 0.8rem;">
              {{ s['appointments']?.pending ?? 0 }} en attente • {{ s['appointments']?.confirmed ?? 0 }} confirmés
            </div>
          </div>
          <div class="mc-card mc-card-blue">
            <div style="font-size: 0.84rem; font-weight: 600; color: var(--mc-secondary-deep);">Signalements ouverts</div>
            <strong class="mc-admin-kpi" style="color: var(--mc-secondary-deep);">{{ s['engagement']?.pendingReports ?? 0 }}</strong>
            <div style="font-size: 0.8rem; color: var(--mc-secondary-deep); opacity: 0.85;">
              {{ s['engagement']?.activeCommunityPosts ?? 0 }} publications actives
            </div>
          </div>
        </div>
      }

      <!-- Tabs -->
      <div class="mc-chips" style="margin-bottom: 1.25rem;">
        <button type="button" class="mc-chip" [class.active]="tab() === 'overview'" (click)="switchTab('overview')">
          Vue d'ensemble
        </button>
        <button type="button" class="mc-chip" [class.active]="tab() === 'psychologists'" (click)="switchTab('psychologists')">
          Validation psy ({{ pendingPsychologists().length }})
        </button>
        <button type="button" class="mc-chip" [class.active]="tab() === 'reports'" (click)="switchTab('reports')">
          Signalements ({{ reports().length }})
        </button>
        <button type="button" class="mc-chip" [class.active]="tab() === 'users'" (click)="switchTab('users')">
          Utilisateurs ({{ users().length }})
        </button>
        <button type="button" class="mc-chip" [class.active]="tab() === 'content'" (click)="switchTab('content')">
          Contenu & RAG ({{ articles().length }})
        </button>
      </div>

      <!-- OVERVIEW -->
      @if (tab() === 'overview') {
        <div class="mc-grid mc-grid-2">
          <div class="mc-card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
              <h2 style="font-size: 1.15rem; margin: 0;">Tendances émotionnelles anonymisées</h2>
              <span class="mc-badge mc-badge-green"><app-icon name="shield" [size]="12" /> Anonyme</span>
            </div>
            @if (moodTrendBars().length === 0) {
              <div class="mc-empty">Aucune donnée d'humeur agrégée pour le moment.</div>
            } @else {
              <div style="display: flex; flex-direction: column; gap: 0.7rem;">
                @for (item of moodTrendBars(); track item.key) {
                  <div class="mc-trend-row">
                    <div class="mc-trend-label">{{ item.emoji }} {{ item.label }}</div>
                    <div class="mc-trend-track">
                      <div class="mc-trend-fill" [style.width.%]="item.pct" [style.background]="item.color"></div>
                    </div>
                    <strong class="mc-trend-count">{{ item.count }}</strong>
                  </div>
                }
              </div>
            }
          </div>

          <div style="display: flex; flex-direction: column; gap: 1.25rem;">
            <div class="mc-card">
              <h2 style="font-size: 1.15rem; margin-bottom: 0.85rem;">Engagement global</h2>
              @if (stats(); as s) {
                <div class="mc-eng-grid">
                  <div class="mc-eng-item">
                    <span class="mc-muted">Bilans complétés</span>
                    <strong>{{ s['engagement']?.questionnaireSubmissions ?? 0 }}</strong>
                  </div>
                  <div class="mc-eng-item">
                    <span class="mc-muted">Exercices réalisés</span>
                    <strong>{{ s['engagement']?.exerciseCompletions ?? 0 }}</strong>
                  </div>
                  <div class="mc-eng-item">
                    <span class="mc-muted">Articles validés</span>
                    <strong>{{ s['engagement']?.publishedArticles ?? articles().length }}</strong>
                  </div>
                  <div class="mc-eng-item">
                    <span class="mc-muted">Publications actives</span>
                    <strong>{{ s['engagement']?.activeCommunityPosts ?? 0 }}</strong>
                  </div>
                </div>
              }
            </div>

            <div class="mc-card mc-card-soft">
              <h2 style="font-size: 1.12rem; margin-bottom: 0.65rem;">Actions prioritaires</h2>
              <div style="display: flex; flex-direction: column; gap: 0.55rem;">
                <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" style="justify-content: space-between;" (click)="switchTab('psychologists')">
                  <span>Valider les dossiers psychologues</span>
                  <span>{{ pendingPsychologists().length }} en attente →</span>
                </button>
                <button type="button" class="mc-btn mc-btn-secondary mc-btn-sm" style="justify-content: space-between;" (click)="switchTab('reports')">
                  <span>Modérer les signalements</span>
                  <span>{{ pendingReportsCount() }} ouverts →</span>
                </button>
                <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" style="justify-content: space-between;" (click)="switchTab('users')">
                  <span>Gérer les comptes utilisateurs</span>
                  <span>{{ users().length }} comptes →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- PSYCHOLOGISTS VALIDATION -->
      @if (tab() === 'psychologists') {
        <div class="mc-card">
          <h2 style="font-size: 1.18rem; margin-bottom: 1rem;">Dossiers en attente de validation</h2>
          @for (psy of pendingPsychologists(); track psy._id) {
            <div class="mc-admin-psy-card">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap;">
                <div>
                  <strong style="font-size: 1.05rem;">Dr {{ psy.userId.prenom }} {{ psy.userId.nom }}</strong>
                  <div class="mc-muted" style="font-size: 0.88rem;">
                    {{ psy.specialite }} • Diplôme : {{ psy.diplome }} • {{ psy.experience }} ans d'exp.
                  </div>
                </div>
                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                  <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="approvePsy(psy._id)">Approuver</button>
                  <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="openReject(psy._id)">Rejeter</button>
                </div>
              </div>

              <div class="mc-admin-docs">
                <strong style="font-size: 0.86rem;">Justificatifs déposés :</strong>
                @if (psy.documents && psy.documents.length > 0) {
                  <div class="mc-chips" style="margin-top: 0.45rem;">
                    @for (doc of psy.documents; track doc._id || $index) {
                      <button type="button" class="mc-btn mc-btn-secondary mc-btn-sm" (click)="viewDocument(psy._id, doc)">
                        <app-icon name="file" [size]="14" />
                        <span>{{ docLabel(doc.type) }}</span>
                      </button>
                    }
                  </div>
                } @else {
                  <span class="mc-badge mc-badge-warning" style="margin-left: 0.4rem;">Aucun document joint</span>
                }
              </div>

              @if (rejectingId() === psy._id) {
                <div style="display: flex; gap: 0.5rem; margin-top: 0.85rem; flex-wrap: wrap;">
                  <input class="mc-input" style="flex: 1; min-width: 220px;" [(ngModel)]="rejectionReasonDraft" placeholder="Motif du refus..." />
                  <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="confirmReject(psy._id)">Confirmer</button>
                  <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="rejectingId.set(null)">Annuler</button>
                </div>
              }
            </div>
          } @empty {
            <div class="mc-empty">Aucun psychologue en attente de vérification.</div>
          }

          @if (incompletePsychologists().length > 0) {
            <div style="margin-top: 1.75rem;">
              <h3 style="font-size: 1.05rem; margin-bottom: 0.35rem;">
                Comptes psychologues sans dossier soumis ({{ incompletePsychologists().length }})
              </h3>
              <p class="mc-muted" style="font-size: 0.88rem; margin-bottom: 0.85rem;">
                Inscrits avec le rôle psychologue, mais aucun justificatif déposé pour l'instant.
              </p>
              <div class="mc-table-wrap">
                <table class="mc-table">
                  <thead>
                    <tr>
                      <th>Praticien</th>
                      <th>E-mail</th>
                      <th>Téléphone</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (u of incompletePsychologists(); track u._id || u.id) {
                      <tr>
                        <td><strong>{{ u.prenom }} {{ u.nom }}</strong></td>
                        <td>{{ u.email }}</td>
                        <td>{{ u.telephone || '—' }}</td>
                        <td><span class="mc-badge mc-badge-neutral">Dossier non déposé</span></td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }
        </div>
      }

      <!-- REPORTS -->
      @if (tab() === 'reports') {
        <div class="mc-card">
          <h2 style="font-size: 1.18rem; margin-bottom: 1rem;">File de modération</h2>
          @if (reports().length === 0) {
            <div class="mc-empty">Aucun signalement à traiter.</div>
          } @else {
            <div class="mc-table-wrap">
              <table class="mc-table">
                <thead>
                  <tr>
                    <th>Cible</th>
                    <th>Motif</th>
                    <th>Détails</th>
                    <th>Date</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (rep of reports(); track rep._id) {
                    <tr>
                      <td><strong>{{ rep.targetType }}</strong></td>
                      <td>{{ rep.reason }}</td>
                      <td class="mc-muted">{{ rep.details || '—' }}</td>
                      <td>{{ rep.createdAt | date:'dd/MM/yyyy' }}</td>
                      <td>
                        <span class="mc-badge" [class.mc-badge-warning]="rep.status === 'pending'" [class.mc-badge-green]="rep.status === 'resolved'" [class.mc-badge-neutral]="rep.status === 'dismissed'">
                          {{ rep.status }}
                        </span>
                      </td>
                      <td>
                        @if (rep.status === 'pending') {
                          <div style="display: flex; gap: 0.4rem;">
                            <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="resolveReport(rep._id, 'resolved')">Résoudre</button>
                            <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="resolveReport(rep._id, 'dismissed')">Rejeter</button>
                          </div>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      }

      <!-- USERS MANAGEMENT TABLE -->
      @if (tab() === 'users') {
        <div class="mc-card">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.85rem; margin-bottom: 1rem;">
            <h2 style="font-size: 1.18rem; margin: 0;">Gestion des comptes</h2>
            <div style="display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center;">
              <input
                class="mc-input"
                style="max-width: 240px; min-height: 38px; padding: 0.4rem 0.85rem;"
                [(ngModel)]="userSearch"
                placeholder="Rechercher nom ou email..."
              />
              <div class="mc-chips">
                @for (r of ['', 'user', 'psychologist', 'admin']; track r) {
                  <button type="button" class="mc-chip" [class.active]="userRoleFilter() === r" (click)="userRoleFilter.set(r)">
                    {{ r === '' ? 'Tous' : r }}
                  </button>
                }
              </div>
            </div>
          </div>

          <div class="mc-table-wrap">
            <table class="mc-table">
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>E-mail</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                @for (u of filteredUsers(); track u._id || u.id) {
                  <tr>
                    <td><strong>{{ u.prenom }} {{ u.nom }}</strong></td>
                    <td class="mc-muted">{{ u.email }}</td>
                    <td>
                      <span class="mc-badge" [class.mc-badge-blue]="u.role === 'psychologist'" [class.mc-badge-green]="u.role === 'admin'" [class.mc-badge-neutral]="u.role === 'user'">
                        {{ u.role }}
                      </span>
                    </td>
                    <td>
                      <span class="mc-badge" [class.mc-badge-green]="u.isActive" [class.mc-badge-danger]="!u.isActive">
                        {{ u.isActive ? 'Actif' : 'Désactivé' }}
                      </span>
                    </td>
                    <td>
                      <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="toggleUserActive(u)">
                        {{ u.isActive ? 'Désactiver' : 'Réactiver' }}
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- CONTENT & RAG -->
      @if (tab() === 'content') {
        <div class="mc-grid mc-grid-2">
          <div class="mc-card">
            <h2 style="font-size: 1.15rem; margin-bottom: 1rem;">Ajouter un article validé (RAG)</h2>
            <form [formGroup]="articleForm" (ngSubmit)="createArticle()">
              <div class="mc-form-group">
                <label class="mc-label">Titre</label>
                <input class="mc-input" formControlName="title" />
              </div>
              <div class="mc-form-group">
                <label class="mc-label">Catégorie</label>
                <select class="mc-select" formControlName="category">
                  <option value="stress">Stress</option>
                  <option value="sommeil">Sommeil</option>
                  <option value="anxiete">Anxiété</option>
                  <option value="emotions">Émotions</option>
                  <option value="pleine_conscience">Pleine conscience</option>
                </select>
              </div>
              <div class="mc-form-group">
                <label class="mc-label">Résumé</label>
                <input class="mc-input" formControlName="summary" />
              </div>
              <div class="mc-form-group">
                <label class="mc-label">Contenu</label>
                <textarea class="mc-textarea" formControlName="content"></textarea>
              </div>
              <button type="submit" class="mc-btn mc-btn-primary" [disabled]="articleForm.invalid">Publier l'article</button>
            </form>
          </div>

          <div class="mc-card">
            <h2 style="font-size: 1.15rem; margin-bottom: 1rem;">Articles publiés ({{ articles().length }})</h2>
            @for (art of articles(); track art._id) {
              <div class="mc-admin-row">
                <div>
                  <strong>{{ art.title }}</strong>
                  <div class="mc-muted" style="font-size: 0.84rem;">{{ art.category }} • {{ art.readTimeMinutes }} min</div>
                </div>
                <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="deleteArticle(art._id)">Supprimer</button>
              </div>
            } @empty {
              <div class="mc-empty">Aucun article publié.</div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .mc-admin-kpi {
      display: block;
      font-family: var(--mc-font-heading);
      font-size: 2rem;
      line-height: 1.15;
      margin: 0.25rem 0 0.2rem;
    }
    .mc-admin-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      padding: 0.8rem 0;
      border-bottom: 1px solid var(--mc-border);
      flex-wrap: wrap;
    }
    .mc-admin-psy-card {
      padding: 1.1rem;
      border-radius: 16px;
      background: var(--mc-bg);
      border: 1px solid var(--mc-border);
      margin-bottom: 0.9rem;
    }
    .mc-admin-docs {
      margin-top: 0.75rem;
      padding-top: 0.75rem;
      border-top: 1px solid var(--mc-border);
    }
    .mc-trend-row {
      display: grid;
      grid-template-columns: 145px 1fr 36px;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.9rem;
    }
    .mc-trend-track {
      height: 11px;
      border-radius: 999px;
      background: var(--mc-surface-muted);
      overflow: hidden;
    }
    .mc-trend-fill {
      height: 100%;
      border-radius: 999px;
    }
    .mc-trend-count {
      text-align: right;
    }
    .mc-eng-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.75rem;
    }
    .mc-eng-item {
      background: var(--mc-bg);
      border: 1px solid var(--mc-border);
      border-radius: 12px;
      padding: 0.8rem 0.95rem;
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      font-size: 0.86rem;
    }
    .mc-eng-item strong {
      font-size: 1.4rem;
      font-family: var(--mc-font-heading);
    }
  `]
})
export class AdminComponent implements OnInit {
  private readonly api = inject(MindcareApiService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly tab = signal<AdminTab>('overview');
  readonly stats = signal<Record<string, any> | null>(null);
  readonly pendingPsychologists = signal<PsychologistProfile[]>([]);
  readonly incompletePsychologists = signal<User[]>([]);
  readonly reports = signal<CommunityReport[]>([]);
  readonly users = signal<User[]>([]);
  readonly articles = signal<Article[]>([]);
  readonly userRoleFilter = signal('');
  readonly feedback = signal('');
  readonly errorMsg = signal('');
  readonly rejectingId = signal<string | null>(null);
  rejectionReasonDraft = '';
  userSearch = '';

  readonly filteredUsers = computed(() => {
    const role = this.userRoleFilter();
    const q = this.userSearch.trim().toLowerCase();
    return this.users().filter((u) => {
      const roleMatch = !role || u.role === role;
      const searchMatch =
        !q ||
        `${u.prenom} ${u.nom}`.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return roleMatch && searchMatch;
    });
  });

  readonly pendingReportsCount = computed(
    () => this.reports().filter((r) => r.status === 'pending').length
  );

  readonly moodTrendBars = computed(() => {
    const trends = this.stats()?.['anonymizedMoodTrends'] as Record<string, number> | undefined;
    if (!trends) return [];
    const entries = Object.entries(trends);
    const max = Math.max(...entries.map(([, c]) => Number(c) || 0), 1);
    return entries
      .sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0))
      .map(([key, count]) => {
        const meta = MOOD_META[key as MoodEmotion];
        return {
          key,
          label: meta?.label || key,
          emoji: meta?.emoji || '•',
          color: meta?.color || '#123F32',
          count: Number(count) || 0,
          pct: Math.round(((Number(count) || 0) / max) * 100)
        };
      });
  });

  readonly articleForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    category: ['stress', Validators.required],
    summary: ['', Validators.required],
    content: ['', Validators.required]
  });

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const q = params.get('tab') as AdminTab | null;
      if (q && ['overview', 'psychologists', 'reports', 'users', 'content'].includes(q)) {
        this.tab.set(q);
      } else {
        this.tab.set('overview');
      }
    });
    this.loadAll();
  }

  switchTab(next: AdminTab): void {
    this.tab.set(next);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: next },
      replaceUrl: true
    });
  }

  loadAll(): void {
    this.api.getAdminStats().subscribe((res) => this.stats.set(res));
    this.api.getPendingPsychologists().subscribe((res) => this.pendingPsychologists.set(res.psychologists));
    this.api.getIncompletePsychologistAccounts().subscribe((res) => this.incompletePsychologists.set(res.users));
    this.api.getAdminReports().subscribe((res) => this.reports.set(res.reports));
    this.api.getAdminUsers().subscribe((res) => this.users.set(res.users));
    this.api.getArticles().subscribe((res) => this.articles.set(res.articles));
  }

  totalAppointments(s: Record<string, any>): number {
    const map = s?.['appointments'];
    if (!map || typeof map !== 'object') return 0;
    return Object.values(map).reduce((sum: number, val) => sum + (Number(val) || 0), 0);
  }

  docLabel(type: PsychologistDocumentType): string {
    return DOC_TYPE_LABELS[type] || type;
  }

  viewDocument(psychologistId: string, doc: PsychologistDocument): void {
    if (!doc._id) return;
    this.errorMsg.set('');
    this.api.getPsychologistDocumentBlob(psychologistId, doc._id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank', 'noopener');
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      },
      error: () => this.errorMsg.set("Impossible d'ouvrir ce justificatif.")
    });
  }

  approvePsy(id: string): void {
    this.api.approvePsychologist(id).subscribe(() => {
      this.feedback.set('Psychologue validé avec succès.');
      this.rejectingId.set(null);
      this.loadAll();
    });
  }

  openReject(id: string): void {
    this.rejectingId.set(id);
    this.rejectionReasonDraft = '';
    this.errorMsg.set('');
  }

  confirmReject(id: string): void {
    const reason = this.rejectionReasonDraft.trim();
    if (!reason) {
      this.errorMsg.set('Veuillez préciser le motif du refus.');
      return;
    }
    this.api.rejectPsychologist(id, reason).subscribe({
      next: () => {
        this.feedback.set('Demande rejetée.');
        this.rejectingId.set(null);
        this.rejectionReasonDraft = '';
        this.loadAll();
      },
      error: (err) => this.errorMsg.set(err.error?.message || 'Erreur lors du refus.')
    });
  }

  resolveReport(id: string, status: 'resolved' | 'dismissed'): void {
    this.api.resolveAdminReport(id, status, 'Traité par la modération').subscribe(() => {
      this.feedback.set('Signalement mis à jour.');
      this.loadAll();
    });
  }

  toggleUserActive(u: User): void {
    const id = u._id || u.id;
    this.api.updateAdminUser(id, { isActive: !u.isActive }).subscribe(() => {
      this.feedback.set('Statut utilisateur mis à jour.');
      this.loadAll();
    });
  }

  createArticle(): void {
    if (this.articleForm.invalid) return;
    const raw = this.articleForm.getRawValue();
    const slug = raw.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    this.api.createAdminArticle({ ...raw, slug, readTimeMinutes: 4 } as any).subscribe(() => {
      this.feedback.set('Article ajouté à la bibliothèque validée.');
      this.articleForm.reset({ title: '', category: 'stress', summary: '', content: '' });
      this.loadAll();
    });
  }

  deleteArticle(id: string): void {
    this.api.deleteAdminArticle(id).subscribe(() => {
      this.feedback.set('Article supprimé.');
      this.loadAll();
    });
  }
}
