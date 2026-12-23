import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Appointment, PsychologistProfile } from '../../core/models/mindcare.models';
import { AuthService } from '../../core/services/auth.service';
import { MindcareApiService } from '../../core/services/mindcare-api.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

interface CalendarDay {
  day: number | null;
  dateKey: string;
  isToday: boolean;
  count: number;
}

@Component({
  selector: 'app-psychologist-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe, IconComponent],
  template: `
    <div class="mc-container mc-page">
      <div class="mc-page-header">
        <div>
          <span class="mc-badge mc-badge-blue" style="margin-bottom: 0.45rem;">Espace Praticien</span>
          <h1 class="mc-page-title">Dr {{ auth.currentUser()?.prenom }} {{ auth.currentUser()?.nom }}</h1>
          <p class="mc-page-subtitle">Calendrier des consultations, demandes patients et suivi de votre cabinet.</p>
        </div>
        <div class="mc-chips">
          <a routerLink="/psychologist/appointments" class="mc-btn mc-btn-primary mc-btn-sm">
            <app-icon name="calendar" [size]="15" />
            <span>Planning complet</span>
          </a>
          <a routerLink="/psychologist/shared-journals" class="mc-btn mc-btn-secondary mc-btn-sm">
            <app-icon name="journal" [size]="15" />
            <span>Journaux partagés</span>
          </a>
          <a routerLink="/psychologist/profile" class="mc-btn mc-btn-outline mc-btn-sm">
            <app-icon name="briefcase" [size]="15" />
            <span>Mon cabinet & Docs</span>
          </a>
        </div>
      </div>

      @if (feedback()) {
        <div class="mc-alert mc-alert-success">{{ feedback() }}</div>
      }
      @if (errorMsg()) {
        <div class="mc-alert mc-alert-danger">{{ errorMsg() }}</div>
      }

      @if (loading()) {
        <div class="mc-card">Chargement de votre espace praticien...</div>
      } @else {
        <!-- Validation Status Banners -->
        @if (!profile()) {
          <div class="mc-card mc-card-soft mc-status-banner">
            <div>
              <h2 style="margin-bottom: 0.25rem;">Finalisez votre dossier praticien</h2>
              <p class="mc-muted" style="margin: 0;">
                Déposez votre diplôme et votre pièce d'identité pour apparaître dans l'annuaire et recevoir des rendez-vous.
              </p>
            </div>
            <a routerLink="/psychologist/profile" class="mc-btn mc-btn-primary mc-btn-sm">Compléter mon dossier</a>
          </div>
        } @else if (profile()?.status === 'pending') {
          <div class="mc-alert mc-alert-info mc-status-banner">
            <span><strong>Dossier en attente de validation :</strong> Vos justificatifs sont en cours d'examen par l'administration.</span>
            <a routerLink="/psychologist/profile" class="mc-btn mc-btn-secondary mc-btn-sm">Voir mes documents</a>
          </div>
        } @else if (profile()?.status === 'rejected') {
          <div class="mc-alert mc-alert-danger mc-status-banner">
            <span><strong>Dossier refusé :</strong> {{ profile()?.rejectionReason || 'Veuillez vérifier vos justificatifs.' }}</span>
            <a routerLink="/psychologist/profile" class="mc-btn mc-btn-danger mc-btn-sm">Mettre à jour</a>
          </div>
        }

        <!-- KPI Row -->
        <div class="mc-grid mc-grid-4" style="margin-bottom: 1.4rem;">
          <div class="mc-card-deep">
            <div style="font-size: 0.8rem; color: #C6E2D1; font-weight: 600;">Statut du cabinet</div>
            <div style="font-family: var(--mc-font-heading); font-size: 1.45rem; font-weight: 800; margin-top: 0.35rem;">
              {{ statusTitle() }}
            </div>
            <div style="font-size: 0.82rem; color: #DCECE3; margin-top: 0.25rem;">
              {{ activeSlotsCount() }} créneaux actifs
            </div>
          </div>

          <div class="mc-card">
            <div class="mc-kpi-lbl">Demandes en attente</div>
            <strong class="mc-kpi-num">{{ pendingAppointments().length }}</strong>
            <span class="mc-badge mc-badge-warning">À traiter</span>
          </div>

          <div class="mc-card">
            <div class="mc-kpi-lbl">Séances confirmées</div>
            <strong class="mc-kpi-num">{{ confirmedAppointments().length }}</strong>
            <span class="mc-badge mc-badge-green">À venir</span>
          </div>

          <div class="mc-card mc-card-blue">
            <div class="mc-kpi-lbl">Patients suivis</div>
            <strong class="mc-kpi-num">{{ uniquePatients().length }}</strong>
            <span class="mc-muted" style="font-size: 0.8rem;">{{ completedCount() }} séance(s) terminée(s)</span>
          </div>
        </div>

        <!-- Main Workspace Grid: Calendar + Requests & Patients -->
        <div class="mc-psy-grid">
          <!-- Monthly Interactive Calendar -->
          <div class="mc-card">
            <div class="mc-cal-head">
              <div>
                <h2 style="font-size: 1.18rem; margin: 0;">Calendrier — {{ currentMonthLabel() }}</h2>
                <p class="mc-muted" style="font-size: 0.84rem; margin: 0;">Les jours colorés contiennent des consultations.</p>
              </div>
              <div style="display: flex; gap: 0.4rem;">
                <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="shiftMonth(-1)">‹</button>
                <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="shiftMonth(1)">›</button>
              </div>
            </div>

            <div class="mc-cal-weekdays">
              @for (d of weekDays; track d) {
                <span>{{ d }}</span>
              }
            </div>

            <div class="mc-cal-days">
              @for (cell of calendarDays(); track $index) {
                @if (cell.day === null) {
                  <div class="mc-cal-empty"></div>
                } @else {
                  <button
                    type="button"
                    class="mc-cal-cell"
                    [class.today]="cell.isToday"
                    [class.has-apt]="cell.count > 0"
                    [class.selected]="selectedDateKey() === cell.dateKey"
                    (click)="selectedDateKey.set(cell.dateKey)"
                  >
                    <span>{{ cell.day }}</span>
                    @if (cell.count > 0) {
                      <small>{{ cell.count }} rdv</small>
                    }
                  </button>
                }
              }
            </div>

            @if (selectedDayAppointments().length > 0) {
              <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--mc-border);">
                <strong style="font-size: 0.9rem; display: block; margin-bottom: 0.6rem;">
                  Consultations du {{ selectedDateKey() }}
                </strong>
                @for (apt of selectedDayAppointments(); track apt._id) {
                  <div class="mc-mini-apt">
                    <span><strong>{{ apt.scheduledAt | date:'HH:mm' }}</strong> — {{ patientName(apt) }}</span>
                    <span class="mc-badge mc-badge-green">{{ apt.status }}</span>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Right Column: Pending Requests & Patients -->
          <div style="display: flex; flex-direction: column; gap: 1.25rem;">
            <div class="mc-card">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.9rem;">
                <h2 style="font-size: 1.15rem; margin: 0;">Demandes en attente</h2>
                <a routerLink="/psychologist/appointments" style="font-size: 0.86rem; font-weight: 700;">Tout gérer</a>
              </div>

              @for (apt of pendingAppointments().slice(0, 4); track apt._id) {
                <div class="mc-psy-req">
                  <div>
                    <strong>{{ patientName(apt) }}</strong>
                    <div class="mc-muted" style="font-size: 0.84rem;">
                      {{ apt.scheduledAt | date:'dd/MM/yyyy HH:mm' }} • {{ apt.mode === 'en_ligne' ? 'Visio' : 'Présentiel' }}
                    </div>
                  </div>
                  <div style="display: flex; gap: 0.4rem;">
                    <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="respond(apt._id, 'confirm')">Accepter</button>
                    <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="respond(apt._id, 'reject')">Refuser</button>
                  </div>
                </div>
              } @empty {
                <div class="mc-empty" style="padding: 1.4rem;">
                  Aucune demande en attente.
                </div>
              }
            </div>

            <div class="mc-card">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem;">
                <h2 style="font-size: 1.15rem; margin: 0;">Mes patients</h2>
                <a routerLink="/psychologist/shared-journals" style="font-size: 0.86rem; font-weight: 700;">Journaux partagés</a>
              </div>
              @for (pat of uniquePatients().slice(0, 5); track pat.key) {
                <div class="mc-patient-row">
                  <div class="mc-pat-avatar">{{ pat.initials }}</div>
                  <div style="flex: 1;">
                    <strong style="font-size: 0.92rem; display: block;">{{ pat.name }}</strong>
                    <small class="mc-muted">{{ pat.count }} rendez-vous</small>
                  </div>
                  <span class="mc-badge mc-badge-neutral">Confidentiel</span>
                </div>
              } @empty {
                <p class="mc-muted" style="font-size: 0.9rem; margin: 0;">Vos patients apparaîtront dès qu'une demande sera reçue.</p>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .mc-status-banner {
      margin-bottom: 1.4rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .mc-kpi-lbl {
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--mc-text-muted);
    }
    .mc-kpi-num {
      display: block;
      font-family: var(--mc-font-heading);
      font-size: 1.95rem;
      margin: 0.2rem 0 0.35rem;
      line-height: 1.1;
    }
    .mc-psy-grid {
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 1.25rem;
      align-items: start;
    }
    .mc-cal-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.1rem;
      gap: 0.75rem;
    }
    .mc-cal-weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.4rem;
      text-align: center;
      font-size: 0.76rem;
      font-weight: 700;
      color: var(--mc-text-subtle);
      text-transform: uppercase;
      margin-bottom: 0.4rem;
    }
    .mc-cal-days {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.4rem;
    }
    .mc-cal-empty {
      min-height: 54px;
    }
    .mc-cal-cell {
      min-height: 54px;
      border-radius: 12px;
      border: 1px solid var(--mc-border);
      background: var(--mc-bg);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.15rem;
      cursor: pointer;
      font-family: var(--mc-font-body);
      font-weight: 600;
      color: var(--mc-text);
      transition: all 0.15s ease;
    }
    .mc-cal-cell:hover {
      border-color: var(--mc-primary);
    }
    .mc-cal-cell.today {
      border-color: var(--mc-primary);
      background: var(--mc-primary-soft);
      color: var(--mc-primary);
    }
    .mc-cal-cell.has-apt {
      background: var(--mc-secondary);
      border-color: #B4D3E0;
      color: var(--mc-secondary-deep);
    }
    .mc-cal-cell.selected {
      background: var(--mc-primary);
      border-color: var(--mc-primary);
      color: #FFFFFF;
    }
    .mc-cal-cell small {
      font-size: 0.68rem;
      font-weight: 700;
    }
    .mc-mini-apt {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.55rem 0.8rem;
      background: var(--mc-bg);
      border-radius: 10px;
      margin-bottom: 0.4rem;
      font-size: 0.88rem;
    }
    .mc-psy-req {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      padding: 0.8rem 0.9rem;
      border-radius: 12px;
      background: var(--mc-bg);
      border: 1px solid var(--mc-border);
      margin-bottom: 0.55rem;
      flex-wrap: wrap;
    }
    .mc-patient-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.58rem 0;
      border-bottom: 1px solid var(--mc-border);
    }
    .mc-patient-row:last-child {
      border-bottom: none;
    }
    .mc-pat-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--mc-primary-soft);
      color: var(--mc-primary);
      font-weight: 700;
      font-size: 0.82rem;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    @media (max-width: 1020px) {
      .mc-psy-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PsychologistDashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(MindcareApiService);

  readonly loading = signal(true);
  readonly profile = signal<PsychologistProfile | null>(null);
  readonly appointments = signal<Appointment[]>([]);
  readonly feedback = signal('');
  readonly errorMsg = signal('');

  readonly weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  readonly viewDate = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  readonly selectedDateKey = signal(new Date().toISOString().slice(0, 10));

  readonly pendingAppointments = computed(() =>
    this.appointments().filter((a) => a.status === 'pending')
  );
  readonly confirmedAppointments = computed(() =>
    this.appointments().filter((a) => a.status === 'confirmed')
  );
  readonly completedCount = computed(
    () => this.appointments().filter((a) => a.status === 'completed').length
  );
  readonly activeSlotsCount = computed(
    () => (this.profile()?.availabilities || []).filter((s) => s.isActive).length
  );

  readonly statusTitle = computed(() => {
    const p = this.profile();
    if (!p) return 'Dossier à créer';
    if (p.status === 'approved') return 'Cabinet vérifié';
    if (p.status === 'rejected') return 'À corriger';
    return 'En vérification';
  });

  readonly currentMonthLabel = computed(() =>
    this.viewDate().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
  );

  readonly calendarDays = computed<CalendarDay[]>(() => {
    const base = this.viewDate();
    const year = base.getFullYear();
    const month = base.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const mondayOffset = (firstDay + 6) % 7;
    const totalDays = new Date(year, month + 1, 0).getDate();
    const todayKey = new Date().toISOString().slice(0, 10);

    const counts: Record<string, number> = {};
    for (const apt of this.appointments()) {
      const k = new Date(apt.scheduledAt).toISOString().slice(0, 10);
      counts[k] = (counts[k] || 0) + 1;
    }

    const cells: CalendarDay[] = [];
    for (let i = 0; i < mondayOffset; i++) {
      cells.push({ day: null, dateKey: '', isToday: false, count: 0 });
    }
    for (let d = 1; d <= totalDays; d++) {
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({
        day: d,
        dateKey,
        isToday: dateKey === todayKey,
        count: counts[dateKey] || 0
      });
    }
    return cells;
  });

  readonly selectedDayAppointments = computed(() =>
    this.appointments().filter(
      (a) => new Date(a.scheduledAt).toISOString().slice(0, 10) === this.selectedDateKey()
    )
  );

  readonly uniquePatients = computed(() => {
    const map = new Map<string, { key: string; name: string; initials: string; count: number }>();
    for (const apt of this.appointments()) {
      if (typeof apt.userId === 'object' && apt.userId) {
        const key = apt.userId._id;
        const name = `${apt.userId.prenom} ${apt.userId.nom}`;
        const initials = `${apt.userId.prenom?.[0] || ''}${apt.userId.nom?.[0] || ''}`.toUpperCase();
        const prev = map.get(key);
        map.set(key, { key, name, initials, count: (prev?.count || 0) + 1 });
      }
    }
    return Array.from(map.values());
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
      error: () => {
        this.profile.set(null);
        this.loading.set(false);
      }
    });
  }

  shiftMonth(delta: number): void {
    const d = this.viewDate();
    this.viewDate.set(new Date(d.getFullYear(), d.getMonth() + delta, 1));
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
}
