import { DatePipe, UpperCasePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { JournalEntry, PsychologistProfile } from '../../core/models/mindcare.models';
import { MindcareApiService } from '../../core/services/mindcare-api.service';

@Component({
  selector: 'app-journal',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, DatePipe, UpperCasePipe],
  template: `
    <div class="mc-container mc-page">
      <div class="mc-page-header">
        <div>
          <h1 class="mc-page-title">Journal Privé</h1>
          <p class="mc-page-subtitle">
            Espace strictement confidentiel. Vos écrits ne sont jamais envoyés automatiquement à l'IA.
          </p>
        </div>
        <button type="button" class="mc-btn mc-btn-primary" (click)="showEditor.set(!showEditor())">
          {{ showEditor() ? 'Fermer l’éditeur' : '✎ Nouvelle entrée' }}
        </button>
      </div>

      @if (feedback()) {
        <div class="mc-alert mc-alert-success">{{ feedback() }}</div>
      }

      @if (showEditor() || editingId()) {
        <div class="mc-card" style="margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">
            {{ editingId() ? 'Modifier la page' : 'Nouvelle réflexion' }}
          </h2>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="mc-grid mc-grid-2">
              <div class="mc-form-group">
                <label class="mc-label" for="jTitle">Titre</label>
                <input id="jTitle" class="mc-input" formControlName="title" placeholder="Ex : Mes réflexions du soir" />
              </div>
              <div class="mc-form-group">
                <label class="mc-label" for="jTags">Mots-clés (séparés par des virgules)</label>
                <input id="jTags" class="mc-input" formControlName="tagsText" placeholder="gratitude, sommeil, apaisement" />
              </div>
            </div>
            <div class="mc-form-group">
              <label class="mc-label" for="jContent">Contenu</label>
              <textarea id="jContent" class="mc-textarea" style="min-height: 150px;" formControlName="content" placeholder="Écrivez librement..."></textarea>
            </div>
            <div style="display: flex; gap: 0.75rem;">
              <button type="submit" class="mc-btn mc-btn-primary" [disabled]="form.invalid">
                {{ editingId() ? 'Mettre à jour' : 'Enregistrer' }}
              </button>
              <button type="button" class="mc-btn mc-btn-outline" (click)="cancelEdit()">Annuler</button>
            </div>
          </form>
        </div>
      }

      <!-- Search bar (Image 2 style) -->
      <div class="mc-search-bar" style="margin-bottom: 1.4rem;">
        <input
          class="mc-input"
          [(ngModel)]="searchQuery"
          (ngModelChange)="loadJournals()"
          placeholder="🔍 Rechercher dans votre journal..."
        />
      </div>

      <!-- Timeline Cards with Rounded Date Badges (Image 2) -->
      <div class="mc-journal-timeline">
        @for (j of journals(); track j._id) {
          <article class="mc-card mc-journal-item">
            <div class="mc-date-badge">
              <span class="mc-date-dow">{{ j.date | date:'EEE' | uppercase }}</span>
              <span class="mc-date-num">{{ j.date | date:'dd' }}</span>
            </div>

            <div class="mc-journal-body">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem; flex-wrap: wrap;">
                <div>
                  <h3 style="margin: 0;">{{ j.title }}</h3>
                  <span class="mc-muted" style="font-size: 0.85rem;">{{ j.date | date:'MMMM yyyy • HH:mm' }}</span>
                </div>
                <span class="mc-badge" [class.mc-badge-green]="j.isPrivate" [class.mc-badge-blue]="!j.isPrivate">
                  {{ j.isPrivate ? '🔒 Privé' : '🩺 Partagé (psy)' }}
                </span>
              </div>

              <p style="margin: 0.75rem 0; white-space: pre-line; font-size: 0.98rem;">{{ j.content }}</p>

              @if (j.tags.length > 0) {
                <div class="mc-chips" style="margin-bottom: 0.85rem;">
                  @for (t of j.tags; track t) {
                    <span class="mc-tag-pill">{{ t | uppercase }}</span>
                  }
                </div>
              }

              <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
                <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="editJournal(j)">Modifier</button>
                <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="removeJournal(j._id)">Supprimer</button>
                @if (psychologists().length > 0) {
                  <select class="mc-select" style="max-width: 230px; min-height: 38px; padding: 0.35rem 0.75rem;" #psySel>
                    <option value="">Partager avec un psy...</option>
                    @for (p of psychologists(); track p._id) {
                      <option [value]="p._id">Dr {{ p.userId.prenom }} {{ p.userId.nom }}</option>
                    }
                  </select>
                  <button
                    type="button"
                    class="mc-btn mc-btn-secondary mc-btn-sm"
                    [disabled]="!psySel.value"
                    (click)="shareWithPsy(j._id, psySel.value, true)"
                  >
                    Partager
                  </button>
                }
              </div>
            </div>
          </article>
        } @empty {
          <div class="mc-empty">
            Votre journal est vide. Cliquez sur <strong>✎ Nouvelle entrée</strong> pour commencer.
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .mc-journal-timeline {
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }
    .mc-journal-item {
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
    .mc-journal-body {
      flex: 1;
      min-width: 0;
    }
    .mc-tag-pill {
      padding: 0.25rem 0.65rem;
      border-radius: 6px;
      background: var(--mc-surface-muted);
      border: 1px solid var(--mc-border);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: var(--mc-text-muted);
    }
    @media (max-width: 640px) {
      .mc-journal-item {
        flex-direction: column;
      }
    }
  `]
})
export class JournalComponent implements OnInit {
  private readonly api = inject(MindcareApiService);
  private readonly fb = inject(FormBuilder);

  readonly journals = signal<JournalEntry[]>([]);
  readonly psychologists = signal<PsychologistProfile[]>([]);
  readonly editingId = signal<string | null>(null);
  readonly showEditor = signal(false);
  readonly feedback = signal('');
  searchQuery = '';

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    tagsText: [''],
    content: ['', Validators.required]
  });

  ngOnInit(): void {
    this.loadJournals();
    this.api.getApprovedPsychologists().subscribe({
      next: (res) => this.psychologists.set(res.psychologists || []),
      error: () => {}
    });
  }

  loadJournals(): void {
    this.api.getJournals(this.searchQuery).subscribe((res) => this.journals.set(res.journals));
  }

  onSubmit(): void {
    const { title, tagsText, content } = this.form.getRawValue();
    const tags = tagsText.split(',').map((t) => t.trim()).filter(Boolean);
    const id = this.editingId();

    if (id) {
      this.api.updateJournal(id, { title, tags, content }).subscribe(() => {
        this.feedback.set('Entrée mise à jour.');
        this.cancelEdit();
        this.loadJournals();
      });
    } else {
      this.api.createJournal({ title, tags, content }).subscribe(() => {
        this.feedback.set('Entrée enregistrée.');
        this.showEditor.set(false);
        this.form.reset({ title: '', tagsText: '', content: '' });
        this.loadJournals();
      });
    }
  }

  editJournal(j: JournalEntry): void {
    this.editingId.set(j._id);
    this.showEditor.set(true);
    this.form.patchValue({
      title: j.title,
      tagsText: j.tags.join(', '),
      content: j.content
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.showEditor.set(false);
    this.form.reset({ title: '', tagsText: '', content: '' });
  }

  removeJournal(id: string): void {
    this.api.deleteJournal(id).subscribe(() => {
      this.feedback.set('Entrée supprimée.');
      this.loadJournals();
    });
  }

  shareWithPsy(journalId: string, psychologistId: string, share: boolean): void {
    if (!psychologistId) return;
    this.api.shareJournal(journalId, psychologistId, share).subscribe(() => {
      this.feedback.set('Préférence de partage mise à jour.');
      this.loadJournals();
    });
  }
}
