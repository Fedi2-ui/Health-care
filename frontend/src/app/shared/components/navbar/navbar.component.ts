import { Component, inject, output, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { getHomeRouteForRole } from '../../../core/guards/auth.guard';
import { AuthService } from '../../../core/services/auth.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent],
  template: `
    @if (!auth.isAuthenticated()) {
      <header class="mc-float-header">
        <div class="mc-container mc-float-inner">
          <a routerLink="/" class="mc-brand-left" (click)="closeMenu()">
            <span class="mc-brand-leaf"><app-icon name="leaf" [size]="19" /></span>
            <span>MindCare</span>
          </a>

          <nav class="mc-pill-nav" [class.open]="mobileOpen()">
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="closeMenu()">Accueil</a>
            <a routerLink="/relaxation" routerLinkActive="active" (click)="closeMenu()">Ressources</a>
            <a routerLink="/psychologists" routerLinkActive="active" (click)="closeMenu()">Psychologues</a>
            <a routerLink="/community" routerLinkActive="active" (click)="closeMenu()">Communauté</a>
          </nav>

          <div class="mc-float-actions">
            <button type="button" class="mc-crisis-pill" (click)="showCrisisModal.set(true)">
              <app-icon name="alert" [size]="14" />
              <span>Urgence</span>
            </button>
            <a routerLink="/auth/login" class="mc-pill-btn-outline" (click)="closeMenu()">Connexion</a>
            <a routerLink="/auth/register" class="mc-pill-btn-dark" (click)="closeMenu()">
              <span>Commencer</span>
              <app-icon name="arrow-up-right" [size]="15" />
            </a>
            <button type="button" class="mc-menu-toggle" (click)="mobileOpen.set(!mobileOpen())" aria-label="Menu">
              {{ mobileOpen() ? '✕' : '☰' }}
            </button>
          </div>
        </div>
      </header>
    } @else {
      <header class="mc-app-topbar">
        <div class="mc-app-topbar-left">
          <button type="button" class="mc-menu-toggle" (click)="menuToggle.emit()" aria-label="Ouvrir le menu">
            ☰
          </button>
          <a [routerLink]="homeRoute()" class="mc-brand-mobile">
            <span class="mc-brand-leaf-sm"><app-icon name="leaf" [size]="16" /></span>
            <span>MindCare</span>
          </a>
        </div>
        <div class="mc-app-topbar-right">
          <button type="button" class="mc-crisis-pill" (click)="showCrisisModal.set(true)">
            <app-icon name="alert" [size]="14" />
            <span>Aide urgente • 3114</span>
          </button>
          <a routerLink="/profile" class="mc-avatar-pill">
            <span class="mc-avatar-circle">{{ initials() }}</span>
            <span class="mc-avatar-name">{{ auth.currentUser()?.prenom }} {{ auth.currentUser()?.nom }}</span>
          </a>
        </div>
      </header>
    }

    @if (showCrisisModal()) {
      <div class="mc-modal-backdrop" (click)="showCrisisModal.set(false)">
        <div class="mc-modal" (click)="$event.stopPropagation()">
          <div class="mc-modal-head">
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <span class="mc-modal-alert-icon"><app-icon name="alert" [size]="19" /></span>
              <h3 style="margin: 0;">Besoin d'aide immédiate ?</h3>
            </div>
            <button type="button" class="mc-close-btn" (click)="showCrisisModal.set(false)">✕</button>
          </div>
          <p class="mc-muted" style="font-size: 0.94rem;">
            MindCare est un espace de bien-être et ne remplace pas une prise en charge médicale d'urgence.
            Si vous ou un proche êtes en détresse, contactez immédiatement :
          </p>
          <ul class="mc-crisis-list">
            <li><strong>3114</strong> — Prévention du suicide (24h/24, 7j/7, gratuit)</li>
            <li><strong>15</strong> (SAMU) ou <strong>112</strong> (Urgences européennes)</li>
            <li><strong>09 72 39 40 50</strong> — SOS Amitié (écoute anonyme)</li>
            <li><strong>119</strong> — Allô Enfance en Danger (mineurs)</li>
          </ul>
          <div style="text-align: right; margin-top: 1.25rem;">
            <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="showCrisisModal.set(false)">Fermer</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .mc-float-header {
      position: sticky;
      top: 0;
      z-index: 50;
      padding: 0.7rem 0;
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--mc-border);
    }
    .mc-float-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .mc-brand-left {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      font-family: var(--mc-font-heading);
      font-weight: 620;
      font-size: 1.35rem;
      color: var(--mc-text);
      text-decoration: none;
      letter-spacing: -0.02em;
    }
    .mc-brand-leaf {
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: var(--mc-primary);
      color: #FFFFFF;
    }
    .mc-pill-nav {
      display: flex;
      align-items: center;
      gap: 0.15rem;
    }
    .mc-pill-nav a {
      padding: 0.45rem 0.85rem;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 550;
      color: var(--mc-text-muted);
      transition: color 0.15s ease, background 0.15s ease;
    }
    .mc-pill-nav a:hover,
    .mc-pill-nav a.active {
      background: var(--mc-primary-tint);
      color: var(--mc-ink);
    }
    .mc-float-actions {
      display: flex;
      align-items: center;
      gap: 0.55rem;
    }
    .mc-pill-btn-outline {
      display: inline-flex;
      align-items: center;
      min-height: 40px;
      padding: 0 1.05rem;
      border-radius: 999px;
      border: 1px solid var(--mc-border-strong);
      background: var(--mc-surface);
      color: var(--mc-text);
      font-weight: 600;
      font-size: 0.9rem;
    }
    .mc-pill-btn-outline:hover {
      border-color: var(--mc-primary);
      color: var(--mc-primary);
    }
    .mc-pill-btn-dark {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      min-height: 40px;
      padding: 0 1.2rem;
      border-radius: 999px;
      background: var(--mc-primary);
      color: #FFFFFF;
      font-weight: 600;
      font-size: 0.9rem;
      box-shadow: 0 4px 14px rgba(18, 63, 50, 0.22);
    }
    .mc-pill-btn-dark:hover {
      background: var(--mc-primary-hover);
      color: #FFFFFF;
    }

    .mc-app-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.72rem 1.5rem;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--mc-border);
      position: sticky;
      top: 0;
      z-index: 40;
    }
    .mc-app-topbar-left {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .mc-brand-mobile {
      display: none;
      align-items: center;
      gap: 0.45rem;
      font-family: var(--mc-font-heading);
      font-weight: 800;
      font-size: 1.15rem;
      color: var(--mc-text);
    }
    .mc-brand-leaf-sm {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      background: var(--mc-primary);
      color: #FFFFFF;
      display: grid;
      place-items: center;
    }
    .mc-app-topbar-right {
      display: flex;
      align-items: center;
      gap: 0.7rem;
    }
    .mc-avatar-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding: 0.26rem 0.85rem 0.26rem 0.3rem;
      border-radius: 999px;
      background: var(--mc-bg);
      border: 1px solid var(--mc-border);
      color: var(--mc-text);
      font-weight: 600;
      font-size: 0.88rem;
    }
    .mc-avatar-circle {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--mc-primary);
      color: #FFFFFF;
      display: grid;
      place-items: center;
      font-size: 0.78rem;
      font-weight: 700;
    }
    .mc-crisis-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.38rem;
      min-height: 36px;
      padding: 0 0.88rem;
      border-radius: 999px;
      border: 1px solid #F3C4C4;
      background: var(--mc-danger-bg);
      color: var(--mc-danger);
      font-size: 0.83rem;
      font-weight: 600;
      cursor: pointer;
    }
    .mc-menu-toggle {
      display: none;
      background: var(--mc-surface-muted);
      border: 1px solid var(--mc-border);
      border-radius: 10px;
      padding: 0.42rem 0.7rem;
      font-size: 1.1rem;
      cursor: pointer;
    }
    .mc-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(16, 32, 26, 0.45);
      backdrop-filter: blur(4px);
      display: grid;
      place-items: center;
      z-index: 120;
      padding: 1rem;
    }
    .mc-modal {
      background: var(--mc-surface);
      border-radius: 22px;
      max-width: 520px;
      width: 100%;
      padding: 1.75rem;
      box-shadow: var(--mc-shadow-lg);
      border: 1px solid var(--mc-border);
    }
    .mc-modal-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.85rem;
    }
    .mc-modal-alert-icon {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: var(--mc-danger-bg);
      color: var(--mc-danger);
      display: grid;
      place-items: center;
    }
    .mc-close-btn {
      border: none;
      background: transparent;
      font-size: 1.15rem;
      cursor: pointer;
      color: var(--mc-text-muted);
    }
    .mc-crisis-list {
      margin: 0.75rem 0;
      padding-left: 1.2rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.94rem;
    }
    @media (max-width: 980px) {
      .mc-menu-toggle,
      .mc-brand-mobile {
        display: inline-flex;
      }
      .mc-avatar-name {
        display: none;
      }
      .mc-pill-nav {
        display: none;
        position: absolute;
        top: 68px;
        left: 1rem;
        right: 1rem;
        border-radius: 18px;
        flex-direction: column;
        align-items: stretch;
        padding: 0.65rem;
        box-shadow: var(--mc-shadow-md);
      }
      .mc-pill-nav.open {
        display: flex;
      }
      .mc-pill-btn-outline {
        display: none;
      }
    }
  `]
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly menuToggle = output<void>();
  readonly mobileOpen = signal(false);
  readonly showCrisisModal = signal(false);

  homeRoute(): string {
    return getHomeRouteForRole(this.auth.currentUser()?.role);
  }

  initials(): string {
    const u = this.auth.currentUser();
    if (!u) return 'MC';
    return `${u.prenom?.[0] || ''}${u.nom?.[0] || ''}`.toUpperCase();
  }

  closeMenu(): void {
    this.mobileOpen.set(false);
  }
}
