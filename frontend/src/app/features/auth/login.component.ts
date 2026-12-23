import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { getHomeRouteForRole } from '../../core/guards/auth.guard';
import { AuthService } from '../../core/services/auth.service';
import { MindcareApiService } from '../../core/services/mindcare-api.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-login',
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

          <h1>Bon retour parmi nous</h1>
          <p class="mc-muted" style="margin-bottom: 1.5rem;">
            Connectez-vous pour retrouver votre espace confidentiel et votre suivi quotidien.
          </p>

          @if (errorMsg()) {
            <div class="mc-alert mc-alert-danger">{{ errorMsg() }}</div>
          }
          @if (infoMsg()) {
            <div class="mc-alert mc-alert-success">{{ infoMsg() }}</div>
          }

          @if (!forgotMode()) {
            <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
              <div class="mc-form-group">
                <label class="mc-label" for="email">Adresse e-mail</label>
                <input id="email" type="email" class="mc-input" formControlName="email" placeholder="nom@exemple.fr" />
              </div>

              <div class="mc-form-group">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <label class="mc-label" for="password" style="margin: 0;">Mot de passe</label>
                  <button type="button" class="mc-link-btn" (click)="forgotMode.set(true)">Mot de passe oublié ?</button>
                </div>
                <input id="password" type="password" class="mc-input" formControlName="password" placeholder="••••••••" />
              </div>

              <button type="submit" class="mc-btn mc-btn-primary" style="width: 100%; margin-top: 0.4rem;" [disabled]="loading() || loginForm.invalid">
                <span>{{ loading() ? 'Connexion en cours...' : 'Se connecter' }}</span>
                @if (!loading()) { <app-icon name="arrow-right" [size]="16" /> }
              </button>
            </form>

            <div class="mc-auth-switch">
              Vous n'avez pas encore de compte ? <a routerLink="/auth/register">Créer un compte</a>
            </div>
          } @else {
            <form [formGroup]="forgotForm" (ngSubmit)="onForgotPassword()">
              <div class="mc-form-group">
                <label class="mc-label" for="forgotEmail">Votre adresse e-mail</label>
                <input id="forgotEmail" type="email" class="mc-input" formControlName="email" placeholder="nom@exemple.fr" />
              </div>
              <button type="submit" class="mc-btn mc-btn-primary" style="width: 100%;" [disabled]="loading() || forgotForm.invalid">
                Envoyer le lien de réinitialisation
              </button>
            </form>
            @if (devResetToken()) {
              <div class="mc-alert mc-alert-info" style="margin-top: 1rem;">
                Mode développement — Jeton : <code>{{ devResetToken() }}</code><br />
                <a [routerLink]="['/auth/verify']" [queryParams]="{ resetToken: devResetToken() }">Réinitialiser maintenant →</a>
              </div>
            }
            <div class="mc-auth-switch">
              <button type="button" class="mc-link-btn" (click)="forgotMode.set(false)">← Retour à la connexion</button>
            </div>
          }
        </div>

        <!-- Right Column: Visual Panel & Reassurance -->
        <div class="mc-auth-visual-col">
          <img src="/assets/mindcare-auth.jpg" alt="Illustration apaisante MindCare" class="mc-auth-art" />
          <div class="mc-auth-overlay">
            <span class="mc-auth-pill">
              <app-icon name="shield" [size]="14" />
              Espace 100% confidentiel
            </span>
            <h2>Votre sérénité mérite un espace pensé pour vous.</h2>
            <ul class="mc-auth-trust">
              <li><app-icon name="check" [size]="15" /> Journal privé strictement personnel</li>
              <li><app-icon name="check" [size]="15" /> Psychologues diplômés et vérifiés</li>
              <li><app-icon name="check" [size]="15" /> Assistant IA éthique sans diagnostic médical</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mc-auth-page {
      padding: 2.25rem 1.5rem 3rem;
      display: grid;
      place-items: center;
      min-height: calc(100vh - 150px);
    }
    .mc-auth-shell {
      width: 100%;
      max-width: 1020px;
      background: var(--mc-surface);
      border: 1px solid var(--mc-border);
      border-radius: 20px;
      box-shadow: var(--mc-shadow-md);
      display: grid;
      grid-template-columns: 1fr 1.05fr;
      overflow: hidden;
    }
    .mc-auth-form-col {
      padding: 3rem 2.75rem;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .mc-auth-brand {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-family: var(--mc-font-heading);
      font-weight: 620;
      font-size: 1.15rem;
      color: var(--mc-primary);
      margin-bottom: 1.5rem;
    }
    .mc-auth-mark {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: var(--mc-primary-soft);
      display: grid;
      place-items: center;
    }
    .mc-link-btn {
      background: none;
      border: none;
      color: var(--mc-primary);
      font-weight: 600;
      font-size: 0.86rem;
      cursor: pointer;
      padding: 0;
    }
    .mc-auth-switch {
      margin-top: 1.5rem;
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
      min-height: 520px;
      overflow: hidden;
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
      background: linear-gradient(180deg, rgba(18, 63, 50, 0.05) 0%, rgba(18, 63, 50, 0.84) 55%, rgba(18, 63, 50, 0.94) 100%);
      color: #FFFFFF;
    }
    .mc-auth-overlay h2 {
      color: #FFFFFF;
      font-size: 1.45rem;
      margin: 0.85rem 0 0.9rem;
      line-height: 1.28;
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
    .mc-auth-trust {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.48rem;
      font-size: 0.9rem;
      color: #E4F1E9;
    }
    .mc-auth-trust li {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    @media (max-width: 860px) {
      .mc-auth-shell {
        grid-template-columns: 1fr;
      }
      .mc-auth-visual-col {
        min-height: 280px;
      }
      .mc-auth-form-col {
        padding: 2rem 1.5rem;
      }
    }
  `]
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly api = inject(MindcareApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly infoMsg = signal('');
  readonly forgotMode = signal(false);
  readonly devResetToken = signal('');

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  readonly forgotForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]]
  });

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('registered') === '1') {
      this.infoMsg.set(
        'Compte créé avec succès ! Veuillez maintenant saisir votre adresse e-mail et votre mot de passe pour vous connecter.'
      );
    }
  }

  onLogin(): void {
    if (this.loginForm.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');

    this.auth.login(this.loginForm.getRawValue()).subscribe({
      next: (res) => {
        if (res.user.role === 'psychologist') {
          this.api.getMyPsychologistProfile().subscribe({
            next: () => {
              this.loading.set(false);
              this.router.navigate(['/psychologist/dashboard']);
            },
            error: () => {
              this.loading.set(false);
              this.router.navigate(['/psychologist/profile']);
            }
          });
          return;
        }
        this.loading.set(false);
        this.router.navigate([getHomeRouteForRole(res.user.role)]);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err.error?.message || 'Identifiants invalides.');
      }
    });
  }

  onForgotPassword(): void {
    if (this.forgotForm.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');
    this.infoMsg.set('');

    this.auth.forgotPassword(this.forgotForm.getRawValue().email).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.infoMsg.set(res.message);
        if (res.resetToken) {
          this.devResetToken.set(res.resetToken);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err.error?.message || 'Impossible de traiter la demande.');
      }
    });
  }
}
