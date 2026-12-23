import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Appointment, PsychologistProfile } from '../../core/models/mindcare.models';
import { MindcareApiService } from '../../core/services/mindcare-api.service';

type StatusFilter = '' | 'pending' | 'confirmed' | 'completed' | 'closed';

@Component({
  selector: 'app-psychologist-appointments',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  template: `
    <div class="mc-container mc-page">
      <div class="mc-page-header">
        <div>
          <span class="mc-badge mc-badge-blue" style="margin-bottom: 0.4rem;">Espace Praticien</span>
          <h1 class="mc-page-title">Rendez-vous de mes patients</h1>
          <p class="mc-page-subtitle">
            Acceptez, refusez, annulez ou clôturez vos consultations avec des notes de suivi.
          </p>
        </div>
        <a routerLink="/psychologist/profile" class="mc-btn mc-btn-outline">Gérer mes disponibilités</a>
      </div>

      @if (feedback()) {
        <div class="mc-alert mc-alert-success">{{ feedback() }}</div>
      }
      @if (errorMsg()) {
        <div class="mc-alert mc-alert-danger">{{ errorMsg() }}</div>
      }

      @if (!loading() && profile()?.status !== 'approved') {
        <div class="mc-card mc-card-soft">
          <h2>Profil en attente de validation</h2>
          <p class="mc-muted">
            Votre compte psychologue doit être validé par un administrateur
            avant de pouvoir recevoir et gérer des rendez-vous patients.
          </p>
          <a routerLink="/psychologist/profile" class="mc-btn mc-btn-primary">Vérifier mon dossier & justificatifs</a>
        </div>
      } @else {
        <!-- Status Filters -->
        <div class="mc-chips" style="margin-bottom: 1.25rem;">
          @for (f of filters; track f.value) {
            <button
              type="button"
              class="mc-chip"
              [class.active]="activeFilter() === f.value"
              (click)="activeFilter.set(f.value)"
            >
              {{ f.label }}
            </button>
          }
        </div>

        <div style="display: flex; flex-direction: column; gap: 1rem;">
          @for (apt of filteredAppointments(); track apt._id) {
            <article class="mc-card">
              <div class="mc-apt-head">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;">
                    <h2 style="font-size: 1.18rem; margin: 0;">{{ patientName(apt) }}</h2>
                    <span
                      class="mc-badge"
                      [class.mc-badge-warning]="apt.status === 'pending'"
                      [class.mc-badge-green]="apt.status === 'confirmed' || apt.status === 'completed'"
                      [class.mc-badge-danger]="apt.status === 'rejected' || apt.status === 'cancelled'"
                    >
                      {{ statusLabel(apt.status) }}
                    </span>
                  </div>
                  <div class="mc-muted" style="font-size: 0.9rem; margin-top: 0.25rem;">
                    📅 {{ apt.scheduledAt | date:'dd/MM/yyyy HH:mm' }} • {{ apt.durationMinutes }} min •
                    {{ apt.mode === 'en_ligne' ? 'En ligne (visio)' : 'Présentiel' }}
                  </div>
                  @if (patientContact(apt); as contact) {
                    <div class="mc-muted" style="font-size: 0.86rem; margin-top: 0.2rem;">
                      {{ contact }}
                    </div>
                  }
                </div>

                @if (apt.status === 'pending') {
                  <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="respond(apt._id, 'confirm')">
                      ✓ Accepter
                    </button>
                    <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="respond(apt._id, 'reject')">
                      Refuser
                    </button>
                  </div>
                } @else if (apt.status === 'confirmed') {
                  <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="toggleNoteEditor(apt)">
                      ✓ Terminer la séance
                    </button>
                    <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="cancel(apt._id)">
                      Annuler
                    </button>
                  </div>
                }
              </div>

              @if (apt.reason) {
                <div class="mc-reason-box">
                  <strong>Motif du patient :</strong> {{ apt.reason }}
                </div>
              }

              @if (apt.psychologistNotes && editingNoteId() !== apt._id) {
                <div class="mc-notes-box">
                  <strong>Notes de consultation :</strong> {{ apt.psychologistNotes }}
                </div>
              }

              @if (editingNoteId() === apt._id) {
                <div class="mc-note-editor">
                  <label class="mc-label">Notes de séance (optionnelles, réservées à votre suivi)</label>
                  <textarea
                    class="mc-textarea"
                    [(ngModel)]="noteDraft"
                    placeholder="Points clés abordés, recommandations pour la prochaine séance..."
                  ></textarea>
                  <div style="display: flex; gap: 0.55rem; margin-top: 0.6rem; flex-wrap: wrap;">
                    <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="complete(apt._id)">
                      Confirmer la clôture
                    </button>
                    <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="editingNoteId.set(null)">
                      Annuler
                    </button>
                  </div>
                </div>
              }
            </article>
          } @empty {
            <div class="mc-empty">Aucun rendez-vous dans cette catégorie.</div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .mc-apt-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .mc-reason-box {
      margin-top: 0.85rem;
      padding: 0.7rem 0.95rem;
      border-radius: var(--mc-radius-sm);
      background: var(--mc-surface-muted);
      font-size: 0.92rem;
    }
    .mc-notes-box {
      margin-top: 0.65rem;
      padding: 0.7rem 0.95rem;
      border-radius: var(--mc-radius-sm);
      background: var(--mc-secondary-soft);
      border: 1px solid var(--mc-secondary-blue);
      font-size: 0.92rem;
    }
    .mc-note-editor {
      margin-top: 0.9rem;
      padding-top: 0.9rem;
      border-top: 1px solid var(--mc-border);
    }
  `]
})
export class PsychologistAppointmentsComponent implements OnInit {
  private readonly api = inject(MindcareApiService);

  readonly loading = signal(true);
  readonly profile = signal<PsychologistProfile | null>(null);
  readonly appointments = signal<Appointment[]>([]);
  readonly activeFilter = signal<StatusFilter>('');
  readonly editingNoteId = signal<string | null>(null);
  readonly feedback = signal('');
  readonly errorMsg = signal('');
  noteDraft = '';

  readonly filters: { value: StatusFilter; label: string }[] = [
    { value: '', label: 'Tous' },
    { value: 'pending', label: 'En attente' },
    { value: 'confirmed', label: 'Confirmés' },
    { value: 'completed', label: 'Terminés' },
    { value: 'closed', label: 'Annulés / Refusés' }
  ];

  readonly filteredAppointments = computed(() => {
    const f = this.activeFilter();
    const list = this.appointments();
    if (!f) return list;
    if (f === 'closed') return list.filter((a) => a.status === 'cancelled' || a.status === 'rejected');
    return list.filter((a) => a.status === f);
  });

  ngOnInit(): void {
    this.api.getMyPsychologistProfile().subscribe({
      next: (res) => {
        this.profile.set(res.psychologist);
        if (res.psychologist.status === 'approved') {
          this.loadAppointments();
        } else {
          this.loading.set(false);
        }
      },
      error: () => this.loading.set(false)
    });
  }

  loadAppointments(): void {
    this.api.getPsychologistAppointments().subscribe({
      next: (res) => {
        this.appointments.set(res.appointments || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  patientName(apt: Appointment): string {
    if (typeof apt.userId === 'object' && apt.userId) {
      return `${apt.userId.prenom} ${apt.userId.nom}`;
    }
    return 'Patient';
  }

  patientContact(apt: Appointment): string {
    if (typeof apt.userId !== 'object' || !apt.userId) return '';
    return [apt.userId.email, apt.userId.telephone].filter(Boolean).join(' • ');
  }

  statusLabel(status: Appointment['status']): string {
    const labels: Record<Appointment['status'], string> = {
      pending: 'En attente',
      confirmed: 'Confirmé',
      completed: 'Terminé',
      rejected: 'Refusé',
      cancelled: 'Annulé'
    };
    return labels[status] || status;
  }

  respond(id: string, action: 'confirm' | 'reject'): void {
    this.errorMsg.set('');
    this.feedback.set('');
    this.api.respondToAppointment(id, action).subscribe({
      next: (res) => {
        this.feedback.set(res.message);
        this.loadAppointments();
      },
      error: (err) => this.errorMsg.set(err.error?.message || 'Action impossible.')
    });
  }

  toggleNoteEditor(apt: Appointment): void {
    this.editingNoteId.set(apt._id);
    this.noteDraft = apt.psychologistNotes || '';
  }

  complete(id: string): void {
    this.errorMsg.set('');
    this.feedback.set('');
    this.api.completeAppointment(id, this.noteDraft.trim()).subscribe({
      next: (res) => {
        this.feedback.set(res.message);
        this.editingNoteId.set(null);
        this.noteDraft = '';
        this.loadAppointments();
      },
      error: (err) => this.errorMsg.set(err.error?.message || 'Impossible de clôturer la séance.')
    });
  }

  cancel(id: string): void {
    this.errorMsg.set('');
    this.feedback.set('');
    this.api.cancelAppointment(id, 'Annulé par le psychologue').subscribe({
      next: (res) => {
        this.feedback.set(res.message);
        this.loadAppointments();
      },
      error: (err) => this.errorMsg.set(err.error?.message || 'Impossible d’annuler.')
    });
  }
}
