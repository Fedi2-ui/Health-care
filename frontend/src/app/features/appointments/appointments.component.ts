import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Appointment, PsychologistProfile } from '../../core/models/mindcare.models';
import { AuthService } from '../../core/services/auth.service';
import { MindcareApiService } from '../../core/services/mindcare-api.service';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  template: `
    <div class="mc-container mc-page">
      <div class="mc-page-header">
        <div>
          <h1 class="mc-page-title">Réservation & Rendez-vous</h1>
          <p class="mc-page-subtitle">
            Planifiez vos consultations avec des psychologues vérifiés.
          </p>
        </div>
      </div>

      @if (feedback()) {
        <div class="mc-alert mc-alert-success">{{ feedback() }}</div>
      }
      @if (errorMsg()) {
        <div class="mc-alert mc-alert-danger">{{ errorMsg() }}</div>
      }

      @if (auth.isPsychologist()) {
        <div class="mc-alert mc-alert-info" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.25rem;">
          <span>Vous recherchez la gestion de vos demandes patients ?</span>
          <a routerLink="/psychologist/appointments" class="mc-btn mc-btn-secondary mc-btn-sm">
            Ouvrir mon planning praticien ↗
          </a>
        </div>
      }

      <div class="mc-grid mc-grid-2">
        <!-- Book Appointment -->
        <div class="mc-card">
          <h2 style="font-size: 1.15rem; margin-bottom: 1rem;">Demander un rendez-vous</h2>
          <form [formGroup]="form" (ngSubmit)="book()">
            <div class="mc-form-group">
              <label class="mc-label" for="psy">Psychologue vérifié</label>
              <select id="psy" class="mc-select" formControlName="psychologistId">
                <option value="">Choisir un psychologue...</option>
                @for (p of psychologists(); track p._id) {
                  <option [value]="p._id">Dr {{ p.userId.prenom }} {{ p.userId.nom }} — {{ p.specialite }}</option>
                }
              </select>
            </div>

            <div class="mc-grid mc-grid-2">
              <div class="mc-form-group">
                <label class="mc-label" for="date">Date et heure</label>
                <input id="date" type="datetime-local" class="mc-input" formControlName="scheduledAt" />
              </div>
              <div class="mc-form-group">
                <label class="mc-label" for="mode">Mode</label>
                <select id="mode" class="mc-select" formControlName="mode">
                  <option value="en_ligne">En ligne (visioconférence)</option>
                  <option value="presentiel">En présentiel</option>
                </select>
              </div>
            </div>

            <div class="mc-form-group">
              <label class="mc-label" for="reason">Motif (optionnel)</label>
              <textarea id="reason" class="mc-textarea" formControlName="reason" placeholder="Ex : Gestion du stress ou suivi régulier..."></textarea>
            </div>

            <button type="submit" class="mc-btn mc-btn-primary" [disabled]="form.invalid">
              Confirmer la demande
            </button>
          </form>
        </div>

        <!-- My Appointments -->
        <div class="mc-card">
          <h2 style="font-size: 1.15rem; margin-bottom: 1rem;">Mes rendez-vous</h2>
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            @for (apt of myAppointments(); track apt._id) {
              <div class="mc-apt-card">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem;">
                  <strong>{{ apt.scheduledAt | date:'dd/MM/yyyy HH:mm' }}</strong>
                  <span
                    class="mc-badge"
                    [class.mc-badge-green]="apt.status === 'confirmed' || apt.status === 'completed'"
                    [class.mc-badge-warning]="apt.status === 'pending'"
                    [class.mc-badge-danger]="apt.status === 'cancelled' || apt.status === 'rejected'"
                  >
                    {{ apt.status }}
                  </span>
                </div>
                <div class="mc-muted" style="font-size: 0.86rem; margin: 0.3rem 0;">
                  Mode : {{ apt.mode === 'en_ligne' ? 'En ligne' : 'Présentiel' }} • {{ apt.durationMinutes }} min
                </div>
                @if (apt.reason) {
                  <p style="font-size: 0.88rem; margin: 0.25rem 0;">{{ apt.reason }}</p>
                }
                @if (apt.status === 'pending' || apt.status === 'confirmed') {
                  <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="cancel(apt._id)">
                    Annuler
                  </button>
                }
              </div>
            } @empty {
              <div class="mc-empty">Vous n'avez aucun rendez-vous pour le moment.</div>
            }
          </div>
        </div>
      </div>

      @if (auth.isPsychologist()) {
        <div class="mc-card" style="margin-top: 1.5rem;">
          <h2 style="font-size: 1.15rem; margin-bottom: 1rem;">Rendez-vous de mes patients</h2>
          @for (apt of psyAppointments(); track apt._id) {
            <div class="mc-apt-card" style="margin-bottom: 0.75rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                <div>
                  <strong>{{ apt.scheduledAt | date:'dd/MM/yyyy HH:mm' }}</strong>
                  <span class="mc-badge mc-badge-blue" style="margin-left: 0.5rem;">{{ apt.status }}</span>
                </div>
                @if (apt.status === 'pending') {
                  <div style="display: flex; gap: 0.45rem;">
                    <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="respond(apt._id, 'confirm')">Accepter</button>
                    <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="respond(apt._id, 'reject')">Refuser</button>
                  </div>
                }
              </div>
            </div>
          } @empty {
            <p class="mc-muted">Aucune demande de rendez-vous patient.</p>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .mc-apt-card {
      padding: 0.9rem 1rem;
      border-radius: var(--mc-radius-md);
      background: var(--mc-surface-muted);
      border: 1px solid var(--mc-border);
    }
  `]
})
export class AppointmentsComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(MindcareApiService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  readonly psychologists = signal<PsychologistProfile[]>([]);
  readonly myAppointments = signal<Appointment[]>([]);
  readonly psyAppointments = signal<Appointment[]>([]);
  readonly feedback = signal('');
  readonly errorMsg = signal('');

  readonly form = this.fb.nonNullable.group({
    psychologistId: ['', Validators.required],
    scheduledAt: ['', Validators.required],
    mode: ['en_ligne' as 'en_ligne' | 'presentiel', Validators.required],
    reason: ['']
  });

  ngOnInit(): void {
    const preselectedPsy = this.route.snapshot.queryParamMap.get('psychologistId');
    if (preselectedPsy) {
      this.form.patchValue({ psychologistId: preselectedPsy });
    }
    this.api.getApprovedPsychologists().subscribe((res) => this.psychologists.set(res.psychologists));
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.api.getMyAppointments().subscribe((res) => this.myAppointments.set(res.appointments));
    if (this.auth.isPsychologist()) {
      this.api.getPsychologistAppointments().subscribe({
        next: (res) => this.psyAppointments.set(res.appointments),
        error: () => {}
      });
    }
  }

  book(): void {
    if (this.form.invalid) return;
    this.errorMsg.set('');
    this.feedback.set('');

    const raw = this.form.getRawValue();
    this.api
      .requestAppointment({
        ...raw,
        scheduledAt: new Date(raw.scheduledAt).toISOString(),
        durationMinutes: 50
      })
      .subscribe({
        next: (res) => {
          this.feedback.set(res.message);
          this.form.patchValue({ reason: '' });
          this.loadAppointments();
        },
        error: (err) => this.errorMsg.set(err.error?.message || 'Ce créneau n’est plus disponible.')
      });
  }

  cancel(id: string): void {
    this.api.cancelAppointment(id, 'Annulation par l’utilisateur').subscribe(() => {
      this.feedback.set('Rendez-vous annulé.');
      this.loadAppointments();
    });
  }

  respond(id: string, action: 'confirm' | 'reject'): void {
    this.api.respondToAppointment(id, action).subscribe(() => {
      this.feedback.set('Statut du rendez-vous mis à jour.');
      this.loadAppointments();
    });
  }
}
