import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, IconComponent],
  template: `
    <div class="mc-container mc-auth-page">
      <div class="mc-auth-shell">
        <!-- Left Column: Form -->
        <div class="mc-auth-form-col">
          <div class="mc-auth-brand">
            <span class="mc-auth-mark"><app-icon name="leaf" [size]="18" /></span>
            <span>MindCare</span>
          </div>

          <h1>Créer votre compte</h1>
          <p class="mc-muted" style="margin-bottom: 1.25rem;">
            Rejoignez un espace doux, sécurisé et adapté à votre rôle.
          </p>

          @if (errorMsg()) {
            <div class="mc-alert mc-alert-danger">{{ errorMsg() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="mc-grid mc-grid-2" style="gap: 0.9rem;">
              <div class="mc-form-group">
                <label class="mc-label" for="prenom">Prénom</label>
                <input id="prenom" type="text" class="mc-input" formControlName="prenom" placeholder="Camille" />
              </div>
              <div class="mc-form-group">
                <label class="mc-label" for="nom">Nom</label>
                <input id="nom" type="text" class="mc-input" formControlName="nom" placeholder="Dupont" />
              </div>
            </div>

            <div class="mc-grid mc-grid-2" style="gap: 0.9rem;">
              <div class="mc-form-group">
                <label class="mc-label" for="email">Adresse e-mail</label>
                <input id="email" type="email" class="mc-input" formControlName="email" placeholder="camille@exemple.fr" />
              </div>
              <div class="mc-form-group">
                <label class="mc-label" for="telephone">Téléphone</label>
                <input id="telephone" type="tel" class="mc-input" formControlName="telephone" placeholder="06 12 34 56 78" />
              </div>
            </div>

            <div class="mc-form-group">
              <label class="mc-label" for="role">Je m'inscris en tant que</label>
              <select id="role" class="mc-select" formControlName="role">
                <option value="user">Utilisateur (suivi personnel & consultations)</option>
                <option value="psychologist">Psychologue (vérification de diplôme requise)</option>
              </select>
            </div>

            <div class="mc-form-group">
              <label class="mc-label" for="password">Mot de passe (min. 6 caractères)</label>
              <input id="password" type="password" class="mc-input" formControlName="password" placeholder="••••••••" />
            </div>

            <div class="mc-consent-box">
              <label class="mc-checkbox-row">
                <input type="checkbox" formControlName="privacyAccepted" />
                <span>
                  J'accepte la politique de confidentialité de MindCare. Mes données restent privées et supprimables à tout moment.
                </span>
              </label>
              <label class="mc-checkbox-row" style="margin-top: 0.5rem;">
                <input type="checkbox" formControlName="minorNotice" />
                <span>
                  Je confirme avoir 15 ans ou plus (ou disposer de l'accord d'un représentant légal).
                </span>
              </label>
            </div>

            <button type="submit" class="mc-btn mc-btn-primary" style="width: 100%;" [disabled]="loading() || form.invalid">
              {{ loading() ? 'Création du compte...' : 'Créer mon compte' }}
            </button>
          </form>

          <div class="mc-auth-switch">
            Déjà inscrit(e) ? <a routerLink="/auth/login">Se connecter</a>
          </div>
        </div>

        <!-- Right Column: Visual Panel -->
        <div class="mc-auth-visual-col">
          <img src="/assets/mindcare-auth.jpg" alt="Illustration apaisante MindCare" class="mc-auth-art" />
          <div class="mc-auth-overlay">
            <span class="mc-auth-pill">
              <app-icon name="lock" [size]="14" />
              Données protégées
            </span>
            <h2>Avancez à votre rythme, en toute confiance.</h2>
            <p style="font-size: 0.92rem; color: #E4F1E9; margin: 0;">
              Après création de votre compte, vous serez redirigé(e) vers la connexion pour sécuriser votre première session.
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mc-auth-page {
      padding: 2rem 1.5rem 3rem;
      display: grid;
      place-items: center;
      min-height: calc(100vh - 150px);
    }
    .mc-auth-shell {
      width: 100%;
      max-width: 1080px;
      background: var(--mc-surface);
      border: 1px solid var(--mc-border);
      border-radius: 20px;
      box-shadow: var(--mc-shadow-md);
      display: grid;
      grid-template-columns: 1.25fr 0.9fr;
      overflow: hidden;
    }
    .mc-auth-form-col {
      padding: 2.35rem 2.5rem;
    }
    .mc-auth-brand {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-family: var(--mc-font-heading);
      font-weight: 620;
      font-size: 1.15rem;
      color: var(--mc-primary);
      margin-bottom: 1.1rem;
    }
    .mc-auth-mark {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: var(--mc-primary-soft);
      display: grid;
      place-items: center;
    }
    .mc-consent-box {
      background: var(--mc-primary-tint);
      border: 1px solid var(--mc-primary-border);
      border-radius: 14px;
      padding: 0.88rem 1rem;
      margin-bottom: 1.15rem;
      font-size: 0.85rem;
      color: var(--mc-text);
    }
    .mc-checkbox-row {
      display: flex;
      gap: 0.55rem;
      align-items: flex-start;
      cursor: pointer;
    }
    .mc-checkbox-row input {
      margin-top: 0.25rem;
      accent-color: var(--mc-primary);
    }
    .mc-auth-switch {
      margin-top: 1.25rem;
      text-align: center;
      font-size: 0.92rem;
      color: var(--mc-text-muted);
    }
    .mc-auth-switch a {
      font-weight: 700;
      color: var(--mc-primary);
    }
    .mc-auth-visual-col {
      position: relative;
      background: var(--mc-primary-soft);
      min-height: 480px;
      display: flex;
      align-items: flex-end;
    }
    .mc-auth-art {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .mc-auth-overlay {
      position: relative;
      z-index: 1;
      width: 100%;
      padding: 2rem;
      background: linear-gradient(180deg, rgba(18, 63, 50, 0.05) 0%, rgba(18, 63, 50, 0.86) 60%, rgba(18, 63, 50, 0.95) 100%);
      color: #FFFFFF;
    }
    .mc-auth-overlay h2 {
      color: #FFFFFF;
      font-size: 1.45rem;
      margin: 0.85rem 0 0.65rem;
    }
    .mc-auth-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.32rem 0.78rem;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.16);
      backdrop-filter: blur(8px);
      font-size: 0.8rem;
      font-weight: 600;
    }
    @media (max-width: 900px) {
      .mc-auth-shell {
        grid-template-columns: 1fr;
      }
      .mc-auth-visual-col {
        min-height: 240px;
      }
      .mc-auth-form-col {
        padding: 1.75rem 1.4rem;
      }
    }
  `]
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errorMsg = signal('');

  readonly form = this.fb.nonNullable.group({
    prenom: ['', [Validators.required]],
    nom: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    telephone: ['', [Validators.required]],
    role: ['user' as 'user' | 'psychologist', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    privacyAccepted: [false, [Validators.requiredTrue]],
    minorNotice: [false, [Validators.requiredTrue]]
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');

    const { nom, prenom, email, telephone, role, password } = this.form.getRawValue();
    this.auth.register({ nom, prenom, email, telephone, role, password }).subscribe({
      next: () => {
        this.auth.updateConsent({ privacyPolicyAccepted: true });
        this.loading.set(false);
        this.router.navigate(['/auth/login'], { queryParams: { registered: '1' } });
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err.error?.message || "Erreur lors de l'inscription.");
      }
    });
  }
}
