import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="mc-container" style="max-width: 520px; padding: 3rem 1rem;">
      <div class="mc-card">
        <h1>Vérification & Sécurité</h1>
        @if (message()) {
          <div class="mc-alert mc-alert-success">{{ message() }}</div>
        }
        @if (error()) {
          <div class="mc-alert mc-alert-danger">{{ error() }}</div>
        }

        @if (mode() === 'reset') {
          <form [formGroup]="resetForm" (ngSubmit)="submitReset()">
            <div class="mc-form-group">
              <label class="mc-label">Jeton de réinitialisation</label>
              <input class="mc-input" formControlName="token" />
            </div>
            <div class="mc-form-group">
              <label class="mc-label">Nouveau mot de passe</label>
              <input type="password" class="mc-input" formControlName="newPassword" />
            </div>
            <button type="submit" class="mc-btn mc-btn-primary" [disabled]="resetForm.invalid">
              Mettre à jour le mot de passe
            </button>
          </form>
        } @else {
          <form [formGroup]="verifyForm" (ngSubmit)="submitVerify()">
            <div class="mc-form-group">
              <label class="mc-label">Jeton de vérification e-mail</label>
              <input class="mc-input" formControlName="token" placeholder="Collez votre jeton" />
            </div>
            <button type="submit" class="mc-btn mc-btn-primary" [disabled]="verifyForm.invalid">
              Vérifier mon e-mail
            </button>
          </form>
        }

        <div style="margin-top: 1.25rem;">
          <a routerLink="/auth/login">← Retour à la connexion</a>
        </div>
      </div>
    </div>
  `
})
export class VerifyEmailComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);

  readonly mode = signal<'verify' | 'reset'>('verify');
  readonly message = signal('');
  readonly error = signal('');

  readonly verifyForm = this.fb.nonNullable.group({
    token: ['', Validators.required]
  });

  readonly resetForm = this.fb.nonNullable.group({
    token: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6)]]
  });

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const resetToken = params.get('resetToken');
    const verifyToken = params.get('token');
    if (resetToken) {
      this.mode.set('reset');
      this.resetForm.patchValue({ token: resetToken });
    } else if (verifyToken) {
      this.verifyForm.patchValue({ token: verifyToken });
      this.submitVerify();
    }
  }

  submitVerify(): void {
    if (this.verifyForm.invalid) return;
    this.auth.verifyEmail(this.verifyForm.getRawValue().token).subscribe({
      next: (res) => this.message.set(res.message),
      error: (err) => this.error.set(err.error?.message || 'Jeton invalide.')
    });
  }

  submitReset(): void {
    if (this.resetForm.invalid) return;
    this.auth.resetPassword(this.resetForm.getRawValue()).subscribe({
      next: (res) => this.message.set(res.message),
      error: (err) => this.error.set(err.error?.message || 'Impossible de réinitialiser.')
    });
  }
}
