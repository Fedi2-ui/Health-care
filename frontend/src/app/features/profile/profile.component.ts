import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="mc-container mc-page" style="max-width: 820px;">
      <div class="mc-page-header">
        <div>
          <h1 class="mc-page-title">Mon profil & Confidentialité</h1>
          <p class="mc-page-subtitle">Gérez vos informations, vos consentements IA et votre droit à l'effacement.</p>
        </div>
      </div>

      @if (feedback()) {
        <div class="mc-alert mc-alert-success">{{ feedback() }}</div>
      }
      @if (errorMsg()) {
        <div class="mc-alert mc-alert-danger">{{ errorMsg() }}</div>
      }

      <div class="mc-card" style="margin-bottom: 1.25rem;">
        <h2 style="font-size: 1.15rem; margin-bottom: 1rem;">Informations personnelles</h2>
        <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
          <div class="mc-grid mc-grid-2">
            <div class="mc-form-group">
              <label class="mc-label">Prénom</label>
              <input class="mc-input" formControlName="prenom" />
            </div>
            <div class="mc-form-group">
              <label class="mc-label">Nom</label>
              <input class="mc-input" formControlName="nom" />
            </div>
          </div>
          <div class="mc-form-group">
            <label class="mc-label">Téléphone</label>
            <input class="mc-input" formControlName="telephone" />
          </div>
          <div class="mc-form-group">
            <label class="mc-label">Bio</label>
            <textarea class="mc-textarea" formControlName="bio"></textarea>
          </div>
          <button type="submit" class="mc-btn mc-btn-primary">Enregistrer</button>
        </form>
      </div>

      <div class="mc-card mc-card-blue" style="margin-bottom: 1.25rem;">
        <h2 style="font-size: 1.15rem; margin-bottom: 0.75rem;">Consentements IA & Données psychologiques</h2>
        <label class="mc-consent-row">
          <input
            type="checkbox"
            [checked]="auth.consent().aiChatbotConsent"
            (change)="toggleConsent('aiChatbotConsent', $event)"
          />
          <span>Autoriser l'utilisation de l'Assistant IA (RAG)</span>
        </label>
        <label class="mc-consent-row">
          <input
            type="checkbox"
            [checked]="auth.consent().aiMoodAnalysisConsent"
            (change)="toggleConsent('aiMoodAnalysisConsent', $event)"
          />
          <span>Autoriser l'analyse de progression sur mon Mood Tracker</span>
        </label>
        <label class="mc-consent-row">
          <input
            type="checkbox"
            [checked]="auth.consent().saveChatHistory"
            (change)="toggleConsent('saveChatHistory', $event)"
          />
          <span>Conserver l'historique de mes conversations IA</span>
        </label>
      </div>

      <div class="mc-card">
        <h2 style="font-size: 1.15rem; color: var(--mc-danger);">Zone sensible — Droit à l'effacement</h2>
        <p class="mc-muted" style="font-size: 0.9rem;">
          Vous pouvez supprimer définitivement votre compte ainsi que vos humeurs, journaux, bilans et conversations.
        </p>
        @if (!confirmDelete()) {
          <button type="button" class="mc-btn mc-btn-danger btn-sm" (click)="confirmDelete.set(true)">
            Supprimer mon compte et mes données
          </button>
        } @else {
          <div style="display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap;">
            <span style="font-weight: 600; color: var(--mc-danger);">Confirmer la suppression définitive ?</span>
            <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="deleteAccount()">Oui, supprimer tout</button>
            <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="confirmDelete.set(false)">Annuler</button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .mc-consent-row {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      margin-bottom: 0.55rem;
      cursor: pointer;
    }
  `]
})
export class ProfileComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);

  readonly feedback = signal('');
  readonly errorMsg = signal('');
  readonly confirmDelete = signal(false);

  readonly profileForm = this.fb.nonNullable.group({
    prenom: ['', Validators.required],
    nom: ['', Validators.required],
    telephone: ['', Validators.required],
    bio: ['']
  });

  ngOnInit(): void {
    const u = this.auth.currentUser();
    if (u) {
      this.profileForm.patchValue({
        prenom: u.prenom,
        nom: u.nom,
        telephone: u.telephone,
        bio: u.bio || ''
      });
    }
  }

  saveProfile(): void {
    this.auth.updateMe(this.profileForm.getRawValue()).subscribe({
      next: () => this.feedback.set('Profil mis à jour.'),
      error: (err) => this.errorMsg.set(err.error?.message || 'Erreur lors de la mise à jour.')
    });
  }

  toggleConsent(key: 'aiChatbotConsent' | 'aiMoodAnalysisConsent' | 'saveChatHistory', event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.auth.updateConsent({ [key]: checked });
    this.feedback.set('Préférences de confidentialité enregistrées.');
  }

  deleteAccount(): void {
    this.auth.deleteAccount().subscribe();
  }
}
