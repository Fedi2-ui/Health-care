import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { getHomeRouteForRole } from './core/guards/auth.guard';
import { AuthService } from './core/services/auth.service';
import { IconComponent } from './shared/components/icon/icon.component';
import { NavbarComponent } from './shared/components/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NavbarComponent, IconComponent],
  template: `
    @if (auth.isAuthenticated()) {
      <div class="mc-workspace">
        @if (sidebarOpen()) {
          <div class="mc-sidebar-backdrop" (click)="sidebarOpen.set(false)"></div>
        }

        <aside class="mc-sidebar" [class.open]="sidebarOpen()">
          <div class="mc-sidebar-top">
            <a [routerLink]="homeRoute()" class="mc-sidebar-brand" (click)="sidebarOpen.set(false)">
              <span class="mc-brand-mark">
                <app-icon name="leaf" [size]="20" />
              </span>
              <span class="mc-brand-text">MindCare</span>
              <span class="mc-role-tag">{{ roleLabel() }}</span>
            </a>

            @if (auth.isAdmin()) {
              <div class="mc-sidebar-section-label">Administration</div>
              <nav class="mc-sidebar-nav">
                <a routerLink="/admin" [queryParams]="{ tab: 'overview' }" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="sidebarOpen.set(false)">
                  <app-icon name="dashboard" [size]="18" /><span>Vue d'ensemble</span>
                </a>
                <a routerLink="/admin" [queryParams]="{ tab: 'psychologists' }" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="sidebarOpen.set(false)">
                  <app-icon name="stethoscope" [size]="18" /><span>Validation psy</span>
                </a>
                <a routerLink="/admin" [queryParams]="{ tab: 'reports' }" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="sidebarOpen.set(false)">
                  <app-icon name="flag" [size]="18" /><span>Modération</span>
                </a>
                <a routerLink="/admin" [queryParams]="{ tab: 'users' }" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="sidebarOpen.set(false)">
                  <app-icon name="users" [size]="18" /><span>Utilisateurs</span>
                </a>
                <a routerLink="/admin" [queryParams]="{ tab: 'content' }" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="sidebarOpen.set(false)">
                  <app-icon name="book" [size]="18" /><span>Contenu & RAG</span>
                </a>
              </nav>

              <div class="mc-sidebar-section-label">Plateforme</div>
              <nav class="mc-sidebar-nav">
                <a routerLink="/community" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="users" [size]="18" /><span>Communauté</span>
                </a>
                <a routerLink="/psychologists" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="shield" [size]="18" /><span>Annuaire vérifié</span>
                </a>
                <a routerLink="/relaxation" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="wind" [size]="18" /><span>Bibliothèque</span>
                </a>
              </nav>
            } @else if (auth.isPsychologist()) {
              <div class="mc-sidebar-section-label">Espace Praticien</div>
              <nav class="mc-sidebar-nav">
                <a routerLink="/psychologist/dashboard" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="dashboard" [size]="18" /><span>Tableau de bord</span>
                </a>
                <a routerLink="/psychologist/appointments" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="calendar" [size]="18" /><span>Rendez-vous</span>
                </a>
                <a routerLink="/psychologist/shared-journals" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="journal" [size]="18" /><span>Journaux partagés</span>
                </a>
                <a routerLink="/psychologist/profile" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="briefcase" [size]="18" /><span>Mon cabinet & Docs</span>
                </a>
              </nav>

              <div class="mc-sidebar-section-label">Réseau</div>
              <nav class="mc-sidebar-nav">
                <a routerLink="/community" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="users" [size]="18" /><span>Communauté</span>
                </a>
                <a routerLink="/relaxation" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="book" [size]="18" /><span>Guides & Articles</span>
                </a>
              </nav>
            } @else {
              <div class="mc-sidebar-section-label">Mon équilibre</div>
              <nav class="mc-sidebar-nav">
                <a routerLink="/dashboard" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="dashboard" [size]="18" /><span>Tableau de bord</span>
                </a>
                <a routerLink="/moods" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="mood" [size]="18" /><span>Mood Tracker</span>
                </a>
                <a routerLink="/journals" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="journal" [size]="18" /><span>Journal privé</span>
                </a>
                <a routerLink="/questionnaires" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="clipboard" [size]="18" /><span>Bilans & Tests</span>
                </a>
                <a routerLink="/chatbot" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="bot" [size]="18" /><span>Assistant IA</span>
                </a>
                <a routerLink="/relaxation" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="wind" [size]="18" /><span>Relaxation</span>
                </a>
              </nav>

              <div class="mc-sidebar-section-label">Accompagnement</div>
              <nav class="mc-sidebar-nav">
                <a routerLink="/psychologists" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="stethoscope" [size]="18" /><span>Psychologues</span>
                </a>
                <a routerLink="/appointments" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="calendar" [size]="18" /><span>Rendez-vous</span>
                </a>
                <a routerLink="/community" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                  <app-icon name="users" [size]="18" /><span>Communauté</span>
                </a>
              </nav>
            }

            <div class="mc-sidebar-section-label">Compte</div>
            <nav class="mc-sidebar-nav">
              <a routerLink="/profile" routerLinkActive="active" (click)="sidebarOpen.set(false)">
                <app-icon name="settings" [size]="18" /><span>Profil & Confidentialité</span>
              </a>
            </nav>
          </div>

          <div class="mc-sidebar-bottom">
            @if (auth.isAdmin()) {
              <div class="mc-side-card">
                <div class="mc-side-card-icon"><app-icon name="shield" [size]="16" /></div>
                <strong>Confidentialité</strong>
                <p>Statistiques anonymisées uniquement. Aucun journal privé accessible.</p>
              </div>
            } @else if (auth.isPsychologist()) {
              <div class="mc-side-card">
                <div class="mc-side-card-icon"><app-icon name="briefcase" [size]="16" /></div>
                <strong>Dossier praticien</strong>
                <p>Gérez vos justificatifs et vos créneaux de consultation.</p>
                <a routerLink="/psychologist/profile" class="mc-btn mc-btn-primary mc-btn-sm" style="width: 100%;">
                  Ouvrir mon cabinet
                </a>
              </div>
            } @else {
              <div class="mc-side-card">
                <div class="mc-side-card-icon"><app-icon name="sparkles" [size]="16" /></div>
                <strong>Besoin d'écoute ?</strong>
                <p>Échangez librement avec l'assistant IA appuyé sur nos ressources validées.</p>
                <a routerLink="/chatbot" class="mc-btn mc-btn-primary mc-btn-sm" style="width: 100%;">
                  Ouvrir l'assistant
                </a>
              </div>
            }
            <button type="button" class="mc-logout-btn" (click)="auth.logout()">
              <app-icon name="logout" [size]="17" />
              <span>Déconnexion</span>
            </button>
          </div>
        </aside>

        <div class="mc-workspace-main">
          <app-navbar (menuToggle)="sidebarOpen.set(!sidebarOpen())" />
          <main class="mc-main">
            <router-outlet />
          </main>
          <footer class="mc-footer">
            <div class="mc-container mc-footer-inner">
              <span><strong>MindCare</strong> — Plateforme de soutien émotionnel & accompagnement psychologique.</span>
              <span class="mc-muted" style="font-size: 0.84rem;">
                Aucun diagnostic médical automatique. Urgences : <strong>3114</strong> • <strong>15</strong> • <strong>112</strong>
              </span>
            </div>
          </footer>
        </div>
      </div>
    } @else {
      <div class="mc-app-shell">
        <app-navbar />
        <main class="mc-main">
          <router-outlet />
        </main>
        <footer class="mc-footer">
          <div class="mc-container mc-footer-inner">
            <div style="display: inline-flex; align-items: center; gap: 0.5rem;">
              <app-icon name="leaf" [size]="17" />
              <span><strong>MindCare</strong> — Bien-être mental, confidentialité et psychologues vérifiés.</span>
            </div>
            <div class="mc-muted" style="font-size: 0.84rem;">
              Outils indicatifs sans diagnostic médical. Urgences : <strong>3114</strong> • <strong>15 / 112</strong>
            </div>
          </div>
        </footer>
      </div>
    }
  `,
  styles: [`
    .mc-app-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .mc-workspace {
      min-height: 100vh;
      display: flex;
      background: var(--mc-bg);
    }
    .mc-sidebar {
      width: 272px;
      flex-shrink: 0;
      background: linear-gradient(180deg, #0E1C17 0%, #12261F 100%);
      border-right: 1px solid rgba(255, 255, 255, 0.06);
      padding: 1.15rem 0.9rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
      z-index: 45;
      color: #E7F0EB;
    }
    .mc-sidebar-brand {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.2rem 0.55rem 1.15rem;
      text-decoration: none;
    }
    .mc-brand-mark {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: #1F4A3A;
      color: #E8F6EE;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .mc-brand-text {
      font-family: var(--mc-font-heading);
      font-weight: 620;
      font-size: 1.28rem;
      color: #F4FBF7;
      letter-spacing: -0.03em;
    }
    .mc-role-tag {
      margin-left: auto;
      font-size: 0.64rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 0.22rem 0.48rem;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      color: #C9DDD2;
    }
    .mc-sidebar-section-label {
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #7E968B;
      padding: 1rem 0.75rem 0.35rem;
    }
    .mc-sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 0.18rem;
    }
    .mc-sidebar-nav a {
      position: relative;
      display: flex;
      align-items: center;
      gap: 0.7rem;
      padding: 0.62rem 0.85rem;
      border-radius: 10px;
      font-size: 0.9rem;
      font-weight: 500;
      color: #C5D6CE;
      text-decoration: none;
      transition: background 0.16s ease, color 0.16s ease;
    }
    .mc-sidebar-nav a:hover {
      background: rgba(255, 255, 255, 0.06);
      color: #FFFFFF;
    }
    .mc-sidebar-nav a.active {
      background: rgba(255, 255, 255, 0.1);
      color: #FFFFFF;
      font-weight: 650;
    }
    .mc-sidebar-nav a.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 9px;
      bottom: 9px;
      width: 3px;
      border-radius: 999px;
      background: #8FCBAA;
    }
    .mc-sidebar-bottom {
      display: flex;
      flex-direction: column;
      gap: 0.7rem;
      padding-top: 1.15rem;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      margin-top: 1rem;
    }
    .mc-side-card {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      padding: 0.95rem;
      font-size: 0.84rem;
      color: #F4FBF7;
    }
    .mc-side-card-icon {
      width: 30px;
      height: 30px;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.08);
      color: #C9E6D6;
      display: grid;
      place-items: center;
      margin-bottom: 0.45rem;
    }
    .mc-side-card p {
      margin: 0.25rem 0 0.7rem;
      color: #A9C0B6;
      font-size: 0.8rem;
      line-height: 1.45;
    }
    .mc-logout-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      width: 100%;
      min-height: 40px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: transparent;
      color: #C5D6CE;
      font-family: var(--mc-font-body);
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .mc-logout-btn:hover {
      background: rgba(153, 27, 27, 0.22);
      color: #F6D4D4;
      border-color: rgba(243, 196, 196, 0.35);
    }
    .mc-workspace-main {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }
    .mc-main {
      flex: 1;
    }
    .mc-footer {
      border-top: 1px solid var(--mc-border);
      background: var(--mc-surface);
      padding: 1.15rem 0;
      margin-top: 2rem;
    }
    .mc-footer-inner {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.88rem;
    }
    .mc-sidebar-backdrop {
      display: none;
    }
    @media (max-width: 980px) {
      .mc-sidebar {
        position: fixed;
        left: -280px;
        transition: left 0.22s ease;
        box-shadow: var(--mc-shadow-lg);
      }
      .mc-sidebar.open {
        left: 0;
      }
      .mc-sidebar-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(16, 32, 26, 0.35);
        z-index: 44;
      }
    }
  `]
})
export class App {
  readonly auth = inject(AuthService);
  readonly sidebarOpen = signal(false);

  homeRoute(): string {
    return getHomeRouteForRole(this.auth.currentUser()?.role);
  }

  roleLabel(): string {
    const role = this.auth.currentUser()?.role;
    if (role === 'admin') return 'Admin';
    if (role === 'psychologist') return 'Psy';
    return 'Patient';
  }
}
