import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AvailabilitySlot,
  PsychologistDocument,
  PsychologistDocumentType,
  PsychologistProfile
} from '../../core/models/mindcare.models';
import { MindcareApiService } from '../../core/services/mindcare-api.service';

const DAYS_FR = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

interface DocumentFieldMeta {
  type: PsychologistDocumentType;
  label: string;
  description: string;
  required: boolean;
}

@Component({
  selector: 'app-psychologist-profile',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <div class="mc-container mc-page" style="max-width: 920px;">
      <div class="mc-page-header">
        <div>
          <h1 class="mc-page-title">Mon profil praticien</h1>
          <p class="mc-page-subtitle">
            Complétez vos informations et téléversez vos justificatifs pour validation administrative.
          </p>
        </div>
        @if (profile(); as p) {
          <span
            class="mc-badge"
            [class.mc-badge-green]="p.status === 'approved'"
            [class.mc-badge-warning]="p.status === 'pending'"
            [class.mc-badge-danger]="p.status === 'rejected'"
          >
            {{ statusLabel(p.status) }}
          </span>
        }
      </div>

      @if (feedback()) {
        <div class="mc-alert mc-alert-success">{{ feedback() }}</div>
      }
      @if (errorMsg()) {
        <div class="mc-alert mc-alert-danger">{{ errorMsg() }}</div>
      }

      @if (profile(); as p) {
        @if (p.status === 'rejected' && p.rejectionReason) {
          <div class="mc-alert mc-alert-danger">
            <strong>Dossier refusé :</strong> {{ p.rejectionReason }}.
            Vous pouvez remplacer vos justificatifs ci-dessous.
          </div>
        } @else if (p.status === 'pending') {
          <div class="mc-alert mc-alert-info">
            Votre dossier et vos justificatifs sont en cours de vérification par un administrateur.
            Vous ne pourrez recevoir des rendez-vous qu'après validation.
          </div>
        }
      }

      <!-- Profile info form -->
      <div class="mc-card" style="margin-bottom: 1.5rem;">
        <h2 style="font-size: 1.25rem; margin-bottom: 1rem;">Informations professionnelles</h2>
        <form [formGroup]="form" (ngSubmit)="saveProfile()">
          <div class="mc-grid mc-grid-2">
            <div class="mc-form-group">
              <label class="mc-label" for="specialite">Spécialité *</label>
              <input id="specialite" class="mc-input" formControlName="specialite" placeholder="Psychologue clinicien / TCC" />
            </div>
            <div class="mc-form-group">
              <label class="mc-label" for="diplome">Diplôme *</label>
              <input id="diplome" class="mc-input" formControlName="diplome" placeholder="Master 2 Psychologie Clinique" />
            </div>
            <div class="mc-form-group">
              <label class="mc-label" for="experience">Années d'expérience *</label>
              <input id="experience" type="number" min="0" class="mc-input" formControlName="experience" />
            </div>
            <div class="mc-form-group">
              <label class="mc-label" for="tarif">Tarif par séance (€) *</label>
              <input id="tarif" type="number" min="0" class="mc-input" formControlName="tarif" />
            </div>
          </div>

          <div class="mc-form-group">
            <label class="mc-label" for="description">Présentation & approche thérapeutique</label>
            <textarea id="description" class="mc-textarea" formControlName="description" placeholder="Présentez votre approche thérapeutique..."></textarea>
          </div>

          <!-- Initial document upload when creating profile -->
          @if (!profile()) {
            <div class="mc-docs-section">
              <h3 style="font-size: 1.1rem; margin-bottom: 0.25rem;">Justificatifs obligatoires</h3>
              <p class="mc-muted" style="font-size: 0.9rem; margin-bottom: 1rem;">
                Formats acceptés : <strong>PDF, JPG, PNG</strong> (5 Mo max par fichier).
                Ces documents restent strictement confidentiels et visibles uniquement par vous et l'administrateur.
              </p>

              <div class="mc-grid mc-grid-2">
                @for (doc of documentFields; track doc.type) {
                  <label class="mc-upload-box" [class.has-file]="!!selectedFiles()[doc.type]" [class.required-missing]="doc.required && !selectedFiles()[doc.type]">
                    <div class="mc-upload-head">
                      <strong>
                        {{ doc.label }}
                        @if (doc.required) { <span style="color: var(--mc-danger);">*</span> }
                      </strong>
                      <span class="mc-badge" [class.mc-badge-green]="!!selectedFiles()[doc.type]" [class.mc-badge-neutral]="!selectedFiles()[doc.type]">
                        {{ selectedFiles()[doc.type] ? 'Ajouté' : (doc.required ? 'Requis' : 'Optionnel') }}
                      </span>
                    </div>
                    <span class="mc-muted" style="font-size: 0.85rem;">{{ doc.description }}</span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      class="mc-file-input"
                      (change)="onFileSelected(doc.type, $event)"
                    />
                    @if (selectedFiles()[doc.type]; as f) {
                      <div class="mc-selected-file">
                        <span>📄 {{ f.name }} ({{ formatSize(f.size) }})</span>
                        <button type="button" class="mc-clear-file" (click)="clearSelectedFile(doc.type, $event)">✕</button>
                      </div>
                    }
                  </label>
                }
              </div>
            </div>
          }

          <button
            type="submit"
            class="mc-btn mc-btn-primary"
            [disabled]="form.invalid || submitting() || (!profile() && !hasRequiredFiles())"
            style="margin-top: 1rem;"
          >
            {{ submitting() ? 'Envoi en cours...' : (profile() ? 'Mettre à jour mes informations' : 'Soumettre mon profil et mes justificatifs') }}
          </button>
        </form>
      </div>

      <!-- Existing profile documents management -->
      @if (profile(); as p) {
        <div class="mc-card" style="margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.25rem; margin-bottom: 0.35rem;">Mes justificatifs confidentiels</h2>
          <p class="mc-muted" style="font-size: 0.92rem; margin-bottom: 1rem;">
            Visible uniquement par vous et les administrateurs habilités. Formats : PDF, JPG, PNG (5 Mo max).
          </p>

          <div class="mc-docs-list">
            @for (doc of documentFields; track doc.type) {
              @let existing = findDocument(doc.type);
              <div class="mc-doc-row">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                    <strong>{{ doc.label }}</strong>
                    @if (existing) {
                      <span class="mc-badge mc-badge-green">Téléversé</span>
                    } @else if (doc.required) {
                      <span class="mc-badge mc-badge-danger">Manquant</span>
                    } @else {
                      <span class="mc-badge mc-badge-neutral">Optionnel</span>
                    }
                  </div>
                  @if (existing) {
                    <div class="mc-muted" style="font-size: 0.86rem; margin-top: 0.2rem;">
                      📄 {{ existing.originalName || doc.label }}
                      @if (existing.size) { • {{ formatSize(existing.size) }} }
                      @if (existing.uploadedAt) { • {{ existing.uploadedAt | date:'dd/MM/yyyy' }} }
                    </div>
                  } @else {
                    <div class="mc-muted" style="font-size: 0.86rem; margin-top: 0.2rem;">{{ doc.description }}</div>
                  }
                </div>

                <div class="mc-doc-actions">
                  @if (existing?._id) {
                    <button type="button" class="mc-btn mc-btn-secondary mc-btn-sm" (click)="viewDocument(p._id, existing!)">
                      Consulter
                    </button>
                  }
                  <label class="mc-btn mc-btn-outline mc-btn-sm" style="cursor: pointer;">
                    {{ uploadingType() === doc.type ? 'Envoi...' : (existing ? 'Remplacer' : 'Ajouter') }}
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      hidden
                      [disabled]="uploadingType() === doc.type"
                      (change)="uploadAdditionalDoc(doc.type, $event)"
                    />
                  </label>
                  @if (existing?._id && !doc.required && p.status !== 'approved') {
                    <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="deleteDoc(existing!._id!)">
                      Supprimer
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Availability Slots -->
        <div class="mc-card">
          <h2 style="font-size: 1.25rem; margin-bottom: 0.75rem;">Mes disponibilités hebdomadaires</h2>
          <form [formGroup]="slotForm" (ngSubmit)="addSlot()" style="display: flex; flex-wrap: wrap; gap: 0.6rem; margin-bottom: 1rem;">
            <select class="mc-select" style="max-width: 170px;" formControlName="dayOfWeek">
              @for (d of days; track $index) {
                <option [value]="$index">{{ d }}</option>
              }
            </select>
            <input type="time" class="mc-input" style="max-width: 140px;" formControlName="startTime" />
            <input type="time" class="mc-input" style="max-width: 140px;" formControlName="endTime" />
            <button type="submit" class="mc-btn mc-btn-secondary mc-btn-sm">Ajouter créneau</button>
          </form>

          @for (slot of slots(); track $index) {
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.65rem 0; border-bottom: 1px solid var(--mc-border);">
              <span><strong>{{ days[slot.dayOfWeek] }}</strong> : {{ slot.startTime }} - {{ slot.endTime }}</span>
              <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="removeSlot($index)">Retirer</button>
            </div>
          } @empty {
            <p class="mc-muted">Aucun créneau configuré pour le moment.</p>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .mc-docs-section {
      margin-top: 1.25rem;
      padding: 1.25rem;
      background: var(--mc-primary-tint);
      border: 1px solid var(--mc-primary-pastel);
      border-radius: var(--mc-radius-md);
    }
    .mc-upload-box {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 1rem;
      border-radius: var(--mc-radius-md);
      background: var(--mc-surface);
      border: 1.5px dashed var(--mc-border);
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .mc-upload-box:hover {
      border-color: var(--mc-btn-dark);
    }
    .mc-upload-box.has-file {
      border-style: solid;
      border-color: var(--mc-btn-dark);
      background: #f5fbf7;
    }
    .mc-upload-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }
    .mc-file-input {
      font-size: 0.88rem;
      margin-top: 0.25rem;
    }
    .mc-selected-file {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
      padding: 0.45rem 0.65rem;
      border-radius: 8px;
      background: var(--mc-primary-soft);
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--mc-btn-dark);
    }
    .mc-clear-file {
      background: none;
      border: none;
      color: var(--mc-danger);
      font-weight: 700;
      cursor: pointer;
      padding: 0 0.25rem;
    }
    .mc-docs-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .mc-doc-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      padding: 0.9rem 1.05rem;
      border-radius: var(--mc-radius-md);
      background: var(--mc-surface-muted);
      border: 1px solid var(--mc-border);
      flex-wrap: wrap;
    }
    .mc-doc-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
  `]
})
export class PsychologistProfileComponent implements OnInit {
  private readonly api = inject(MindcareApiService);
  private readonly fb = inject(FormBuilder);

  readonly profile = signal<PsychologistProfile | null>(null);
  readonly slots = signal<AvailabilitySlot[]>([]);
  readonly selectedFiles = signal<Partial<Record<PsychologistDocumentType, File>>>({});
  readonly uploadingType = signal<PsychologistDocumentType | null>(null);
  readonly submitting = signal(false);
  readonly feedback = signal('');
  readonly errorMsg = signal('');
  readonly days = DAYS_FR;

  readonly documentFields: DocumentFieldMeta[] = [
    {
      type: 'diplome',
      label: 'Diplôme de psychologie',
      description: 'Copie de votre diplôme (Master 2, Doctorat ou équivalent).',
      required: true
    },
    {
      type: 'identite',
      label: "Pièce d'identité",
      description: "Carte d'identité ou passeport en cours de validité.",
      required: true
    },
    {
      type: 'attestation_professionnelle',
      label: 'Attestation professionnelle',
      description: "Inscription RPPS / ADELI ou attestation d'exercice.",
      required: false
    },
    {
      type: 'attestation_experience',
      label: "Attestation d'expérience",
      description: 'Certificat de travail ou référence de cabinet.',
      required: false
    }
  ];

  readonly form = this.fb.nonNullable.group({
    specialite: ['', Validators.required],
    diplome: ['', Validators.required],
    experience: [2, [Validators.required, Validators.min(0)]],
    tarif: [60, [Validators.required, Validators.min(0)]],
    description: ['']
  });

  readonly slotForm = this.fb.nonNullable.group({
    dayOfWeek: [1],
    startTime: ['09:00'],
    endTime: ['17:00']
  });

  ngOnInit(): void {
    this.api.getMyPsychologistProfile().subscribe({
      next: (res) => {
        this.profile.set(res.psychologist);
        this.slots.set(res.psychologist.availabilities || []);
        this.form.patchValue({
          specialite: res.psychologist.specialite,
          diplome: res.psychologist.diplome,
          experience: res.psychologist.experience,
          tarif: res.psychologist.tarif,
          description: res.psychologist.description
        });
      },
      error: () => {}
    });
  }

  hasRequiredFiles(): boolean {
    const files = this.selectedFiles();
    return !!files.diplome && !!files.identite;
  }

  statusLabel(status: PsychologistProfile['status']): string {
    if (status === 'approved') return '✓ Vérifié';
    if (status === 'rejected') return 'Refusé';
    return 'En attente de validation';
  }

  findDocument(type: PsychologistDocumentType): PsychologistDocument | undefined {
    return this.profile()?.documents?.find((d) => d.type === type);
  }

  private validateFile(file: File): string | null {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Format non autorisé. Seuls les fichiers PDF, JPG et PNG sont acceptés.';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'Le fichier dépasse la taille maximale autorisée (5 Mo).';
    }
    return null;
  }

  onFileSelected(type: PsychologistDocumentType, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const validationError = this.validateFile(file);
    if (validationError) {
      this.errorMsg.set(validationError);
      input.value = '';
      return;
    }

    this.errorMsg.set('');
    this.selectedFiles.update((prev) => ({ ...prev, [type]: file }));
  }

  clearSelectedFile(type: PsychologistDocumentType, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.selectedFiles.update((prev) => {
      const next = { ...prev };
      delete next[type];
      return next;
    });
  }

  saveProfile(): void {
    this.errorMsg.set('');
    this.feedback.set('');
    const val = this.form.getRawValue();

    if (this.profile()) {
      this.submitting.set(true);
      this.api.updateMyPsychologistProfile(val).subscribe({
        next: (res) => {
          this.submitting.set(false);
          this.profile.set(res.psychologist);
          this.feedback.set(res.message);
        },
        error: (err) => {
          this.submitting.set(false);
          this.errorMsg.set(err.error?.message || 'Erreur lors de la mise à jour.');
        }
      });
      return;
    }

    if (!this.hasRequiredFiles()) {
      this.errorMsg.set("Veuillez joindre votre diplôme et votre pièce d'identité avant de soumettre votre profil.");
      return;
    }

    const formData = new FormData();
    formData.append('specialite', val.specialite);
    formData.append('diplome', val.diplome);
    formData.append('experience', String(val.experience));
    formData.append('tarif', String(val.tarif));
    formData.append('description', val.description || '');
    formData.append('languages', JSON.stringify(['Francais']));
    formData.append('consultationModes', JSON.stringify(['en_ligne', 'presentiel']));

    const files = this.selectedFiles();
    for (const doc of this.documentFields) {
      const file = files[doc.type];
      if (file) {
        formData.append(doc.type, file);
      }
    }

    this.submitting.set(true);
    this.api.createPsychologistProfile(formData).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.profile.set(res.psychologist);
        this.selectedFiles.set({});
        this.feedback.set(res.message);
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(err.error?.message || 'Erreur lors de la création du profil.');
      }
    });
  }

  uploadAdditionalDoc(type: PsychologistDocumentType, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    const validationError = this.validateFile(file);
    if (validationError) {
      this.errorMsg.set(validationError);
      return;
    }

    this.uploadingType.set(type);
    this.errorMsg.set('');
    this.api.uploadPsychologistDocument(type, file).subscribe({
      next: (res) => {
        this.uploadingType.set(null);
        this.profile.set(res.psychologist);
        this.feedback.set(res.message);
      },
      error: (err) => {
        this.uploadingType.set(null);
        this.errorMsg.set(err.error?.message || 'Erreur lors du téléversement.');
      }
    });
  }

  deleteDoc(docId: string): void {
    this.api.deletePsychologistDocument(docId).subscribe({
      next: (res) => {
        this.profile.update((p) => (p ? { ...p, documents: res.documents } : p));
        this.feedback.set(res.message);
      },
      error: (err) => this.errorMsg.set(err.error?.message || 'Impossible de supprimer ce document.')
    });
  }

  viewDocument(psychologistId: string, doc: PsychologistDocument): void {
    if (!doc._id) return;
    this.api.getPsychologistDocumentBlob(psychologistId, doc._id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank', 'noopener');
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      },
      error: () => this.errorMsg.set('Impossible d’ouvrir ce document.')
    });
  }

  addSlot(): void {
    const raw = this.slotForm.getRawValue();
    const updated = [
      ...this.slots(),
      { dayOfWeek: Number(raw.dayOfWeek), startTime: raw.startTime, endTime: raw.endTime, isActive: true }
    ];
    this.api.updatePsychologistAvailability(updated).subscribe((res) => {
      this.slots.set(res.availabilities);
      this.feedback.set('Disponibilités enregistrées.');
    });
  }

  removeSlot(index: number): void {
    const updated = this.slots().filter((_, i) => i !== index);
    this.api.updatePsychologistAvailability(updated).subscribe((res) => {
      this.slots.set(res.availabilities);
    });
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} o`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
  }
}
