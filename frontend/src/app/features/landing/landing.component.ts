import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { getHomeRouteForRole } from '../../core/guards/auth.guard';
import { CommunityPost, PsychologistProfile } from '../../core/models/mindcare.models';
import { AuthService } from '../../core/services/auth.service';
import { MindcareApiService } from '../../core/services/mindcare-api.service';
import { IconComponent, McIconName } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, DatePipe, IconComponent],
  template: `
    <!-- 1. EDITORIAL HERO -->
    <section class="mc-hero-wrap">
      <div class="mc-container mc-hero-grid">
        <div class="mc-hero-copy">
          <div class="mc-eyebrow">
            <span class="mc-eyebrow-dot"></span>
            <span>Plateforme française de bien-être mental</span>
          </div>

          <h1 class="mc-hero-title">
            Un esprit plus clair.<br />
            Un accompagnement <span>humain & serein.</span>
          </h1>

          <p class="mc-hero-desc">
            MindCare réunit suivi émotionnel quotidien, journal intime privé, exercices de respiration guidés,
            assistant IA appuyé sur des ressources validées et prise de rendez-vous avec des psychologues vérifiés.
          </p>

          <div class="mc-hero-actions">
            @if (auth.isAuthenticated()) {
              <a [routerLink]="homeRoute()" class="mc-btn mc-btn-primary mc-btn-pill">
                <span>Accéder à mon espace</span>
                <app-icon name="arrow-up-right" [size]="16" />
              </a>
              <a routerLink="/relaxation" class="mc-btn mc-btn-outline mc-btn-pill">Explorer les exercices</a>
            } @else {
              <a routerLink="/auth/register" class="mc-btn mc-btn-primary mc-btn-pill">
                <span>Créer mon compte gratuit</span>
                <app-icon name="arrow-up-right" [size]="16" />
              </a>
              <a routerLink="/psychologists" class="mc-btn mc-btn-outline mc-btn-pill">Découvrir les psychologues</a>
            }
          </div>

          <div class="mc-hero-meta">
            <span><app-icon name="shield" [size]="15" /> Données strictement privées</span>
            <span><app-icon name="check" [size]="15" /> Praticiens vérifiés</span>
            <span><app-icon name="sparkles" [size]="15" /> Consentement IA explicite</span>
          </div>
        </div>

        <div class="mc-hero-media">
          <div class="mc-hero-photo-frame">
            <img src="/assets/mindcare-hero.jpg" alt="Bien-être et sérénité avec MindCare" class="mc-hero-photo" />
            <div class="mc-float-badge mc-float-top-left">
              <span class="mc-fb-icon"><app-icon name="stethoscope" [size]="16" /></span>
              <div>
                <strong>Psychologues certifiés</strong>
                <small>Diplômes vérifiés manuellement</small>
              </div>
            </div>
            <div class="mc-float-badge mc-float-bottom-right">
              <span class="mc-fb-icon-dark"><app-icon name="mood" [size]="18" /></span>
              <div>
                <strong>Suivi quotidien</strong>
                <small>Humeur, journal & bilans</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. DEEP GREEN TRUST BAND -->
    <section class="mc-trust-band">
      <div class="mc-container mc-trust-grid">
        <div class="mc-trust-item">
          <strong>Espace complet</strong>
          <span>Humeur, journal, bilans, relaxation & rendez-vous</span>
        </div>
        <div class="mc-trust-item">
          <strong>100% privé</strong>
          <span>Vos écrits personnels vous appartiennent seul</span>
        </div>
        <div class="mc-trust-item">
          <strong>Ressources validées</strong>
          <span>Assistant IA fondé sur des articles vérifiés</span>
        </div>
        <div class="mc-trust-item">
          <strong>Aide urgente • 3114</strong>
          <span>Orientation immédiate en cas de détresse</span>
        </div>
      </div>
    </section>

    <!-- 3. SERVICES SHOWCASE -->
    <section class="mc-container mc-section">
      <div class="mc-section-head">
        <span class="mc-badge mc-badge-green">Nos services</span>
        <h2>Tout ce dont vous avez besoin pour avancer à votre rythme</h2>
        <p class="mc-muted">Une suite cohérente, minimaliste et bienveillante — sans diagnostic médical automatique.</p>
      </div>

      <div class="mc-grid mc-grid-3">
        @for (f of features; track f.title) {
          <article class="mc-card mc-service-card">
            <div class="mc-service-icon" [class.blue]="f.tint === 'blue'">
              <app-icon [name]="f.icon" [size]="21" />
            </div>
            <h3>{{ f.title }}</h3>
            <p class="mc-muted">{{ f.desc }}</p>
            <a [routerLink]="f.link" class="mc-service-link">
              <span>Découvrir</span>
              <app-icon name="arrow-up-right" [size]="15" />
            </a>
          </article>
        }
      </div>
    </section>

    <!-- 4. RECOMMENDED PSYCHOLOGISTS (REAL DB RECORDS) -->
    <section class="mc-band-soft">
      <div class="mc-container">
        <div class="mc-band-head">
          <div>
            <span class="mc-badge mc-badge-blue">Accompagnement humain</span>
            <h2 style="margin-top: 0.55rem;">Nos psychologues vérifiés</h2>
            <p class="mc-muted" style="margin: 0;">Tous les praticiens sont vérifiés manuellement avant ouverture des rendez-vous.</p>
          </div>
          <a routerLink="/psychologists" class="mc-btn mc-btn-outline mc-btn-pill mc-btn-sm">
            Voir l'annuaire complet
            <app-icon name="arrow-right" [size]="15" />
          </a>
        </div>

        @if (psychologists().length > 0) {
          <div class="mc-psy-grid" style="margin-top: 1.5rem;">
            @for (psy of psychologists().slice(0, 3); track psy._id) {
              <article class="mc-card mc-psy-preview">
                <div class="mc-psy-preview-head">
                  <div class="mc-psy-avatar">{{ initials(psy) }}</div>
                  <div style="min-width: 0;">
                    <h3 style="margin: 0; font-size: 1.05rem;">Dr {{ formatName(psy.userId.prenom, psy.userId.nom) }}</h3>
                    <div class="mc-muted" style="font-size: 0.86rem;">
                      {{ capitalize(psy.specialite) }} • {{ psy.experience }} ans d'expérience
                    </div>
                  </div>
                </div>
                <p class="mc-muted mc-psy-bio">{{ displayBio(psy) }}</p>
                <div class="mc-psy-foot">
                  <strong>{{ psy.tarif }} € / séance</strong>
                  <a [routerLink]="['/appointments']" [queryParams]="{ psychologistId: psy._id }" class="mc-btn mc-btn-primary mc-btn-sm">
                    Réserver
                  </a>
                </div>
              </article>
            }
          </div>
        } @else {
          <div class="mc-empty" style="margin-top: 1.5rem; background: var(--mc-surface);">
            Aucun psychologue vérifié n'est encore affiché. Revenez bientôt ou inscrivez-vous en tant que praticien.
          </div>
        }
      </div>
    </section>

    <!-- 5. REAL COMMUNITY TESTIMONIALS FROM DATABASE -->
    <section class="mc-container mc-section">
      <div class="mc-band-head" style="margin-bottom: 1.75rem;">
        <div>
          <span class="mc-badge mc-badge-green">Témoignages de la communauté</span>
          <h2 style="margin-top: 0.55rem; margin-bottom: 0.25rem;">Retours réels de nos membres</h2>
          <p class="mc-muted" style="margin: 0;">Partagés directement dans l'espace Communauté et modérés pour garantir la bienveillance.</p>
        </div>
        <a routerLink="/community" class="mc-btn mc-btn-outline mc-btn-pill mc-btn-sm">
          <span>Partager mon expérience</span>
          <app-icon name="arrow-right" [size]="15" />
        </a>
      </div>

      @if (testimonials().length > 0) {
        <div class="mc-psy-grid">
          @for (post of testimonials(); track post._id) {
            <article class="mc-card mc-quote-card">
              <div class="mc-quote-top">
                <span class="mc-badge mc-badge-blue">Témoignage</span>
                <span class="mc-muted" style="font-size: 0.8rem;">{{ post.createdAt | date:'dd/MM/yyyy' }}</span>
              </div>
              <h3 style="font-size: 1.02rem; margin: 0.7rem 0 0.4rem;">{{ post.title }}</h3>
              <p class="mc-muted" style="font-size: 0.93rem; flex: 1; margin-bottom: 1rem;">
                « {{ excerpt(post.content) }} »
              </p>
              <div class="mc-quote-author">
                <strong>{{ authorLabel(post) }}</strong>
                <span class="mc-muted" style="font-size: 0.82rem;">
                  Membre MindCare • {{ post.likesCount ?? post.likes.length }} j'aime
                </span>
              </div>
            </article>
          }
        </div>
      } @else {
        <div class="mc-empty">
          <p style="margin-bottom: 0.9rem;">
            Aucun témoignage n'a encore été publié par la communauté. Soyez le premier à partager votre expérience !
          </p>
          <a [routerLink]="auth.isAuthenticated() ? '/community' : '/auth/login'" class="mc-btn mc-btn-primary mc-btn-sm mc-btn-pill">
            Publier un témoignage
          </a>
        </div>
      }
    </section>

    <!-- 6. PRIVACY & ETHICS CALLOUT -->
    <section class="mc-container mc-section" style="padding-bottom: 1.5rem;">
      <div class="mc-privacy-panel">
        <div>
          <span class="mc-badge mc-badge-green">Confidentialité & Éthique</span>
          <h2 style="margin: 0.75rem 0 0.6rem;">Vos pensées vous appartiennent intégralement</h2>
          <p class="mc-muted" style="max-width: 560px;">
            Les données du journal et les conversations privées ne sont jamais envoyées automatiquement à un modèle d'IA.
            Vous maîtrisez votre consentement, votre historique et la suppression de vos données.
          </p>
          <a [routerLink]="auth.isAuthenticated() ? homeRoute() : '/auth/register'" class="mc-btn mc-btn-primary mc-btn-pill" style="margin-top: 0.75rem;">
            <span>{{ auth.isAuthenticated() ? 'Accéder à mon espace' : 'Commencer en toute confiance' }}</span>
            <app-icon name="arrow-up-right" [size]="16" />
          </a>
        </div>
        <div class="mc-privacy-list">
          <div><app-icon name="lock" [size]="17" /> <span>Contrôle strict des accès selon votre rôle</span></div>
          <div><app-icon name="shield" [size]="17" /> <span>Aucune clé API IA exposée côté navigateur</span></div>
          <div><app-icon name="heart" [size]="17" /> <span>Orientation rapide en cas de détresse (3114)</span></div>
          <div><app-icon name="check" [size]="17" /> <span>Protection adaptée aux utilisateurs mineurs</span></div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .mc-hero-wrap {
      padding: 2.75rem 0 3.5rem;
      background:
        radial-gradient(circle at 8% 15%, rgba(228, 241, 233, 0.9) 0%, transparent 45%),
        radial-gradient(circle at 92% 85%, rgba(217, 234, 240, 0.85) 0%, transparent 42%),
        var(--mc-bg);
    }
    .mc-hero-grid {
      display: grid;
      grid-template-columns: 1.12fr 0.92fr;
      gap: 3rem;
      align-items: center;
    }
    .mc-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding: 0.38rem 0.92rem;
      border-radius: 999px;
      background: var(--mc-surface);
      border: 1px solid var(--mc-border);
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--mc-primary);
      margin-bottom: 1.25rem;
      box-shadow: var(--mc-shadow-xs);
    }
    .mc-eyebrow-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--mc-primary);
    }
    .mc-hero-title {
      font-size: clamp(2.4rem, 4.2vw, 3.7rem);
      font-weight: 560;
      line-height: 1.08;
      letter-spacing: -0.03em;
      margin-bottom: 1.15rem;
    }
    .mc-hero-title span {
      font-style: italic;
      font-weight: 520;
      color: var(--mc-primary);
    }
    .mc-hero-desc {
      font-size: 1.04rem;
      color: var(--mc-text-muted);
      max-width: 540px;
      margin-bottom: 1.75rem;
    }
    .mc-hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.8rem;
      margin-bottom: 1.6rem;
    }
    .mc-hero-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 1.15rem;
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--mc-text-muted);
    }
    .mc-hero-meta span {
      display: inline-flex;
      align-items: center;
      gap: 0.38rem;
    }
    .mc-hero-photo-frame {
      position: relative;
      border-radius: 22px;
      padding: 0.7rem;
      background: var(--mc-surface);
      border: 1px solid var(--mc-border);
      box-shadow: var(--mc-shadow-lg);
    }
    .mc-hero-photo {
      width: 100%;
      height: 460px;
      object-fit: cover;
      border-radius: 22px;
      display: block;
    }
    .mc-float-badge {
      position: absolute;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(10px);
      border: 1px solid var(--mc-border);
      border-radius: 16px;
      padding: 0.75rem 1rem;
      box-shadow: var(--mc-shadow-md);
      display: flex;
      align-items: center;
      gap: 0.7rem;
    }
    .mc-float-badge strong {
      display: block;
      font-size: 0.88rem;
      line-height: 1.2;
    }
    .mc-float-badge small {
      display: block;
      font-size: 0.76rem;
      color: var(--mc-text-muted);
    }
    .mc-float-top-left {
      top: 26px;
      left: -24px;
    }
    .mc-float-bottom-right {
      bottom: 26px;
      right: -20px;
      background: var(--mc-primary);
      color: #FFFFFF;
      border-color: var(--mc-primary);
    }
    .mc-float-bottom-right small {
      color: #D7EAE0;
    }
    .mc-fb-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: var(--mc-primary-soft);
      color: var(--mc-primary);
      display: grid;
      place-items: center;
    }
    .mc-fb-icon-dark {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.16);
      color: #FFFFFF;
      display: grid;
      place-items: center;
    }

    /* Trust Band */
    .mc-trust-band {
      background: var(--mc-primary);
      color: #FFFFFF;
      padding: 2rem 0;
    }
    .mc-trust-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 1.5rem;
    }
    .mc-trust-item strong {
      display: block;
      font-family: var(--mc-font-heading);
      font-size: 1.35rem;
      font-weight: 620;
      margin-bottom: 0.15rem;
    }
    .mc-trust-item span {
      font-size: 0.88rem;
      color: #CFE3D8;
    }

    /* Sections */
    .mc-section {
      padding-top: 3.75rem;
    }
    .mc-section-head {
      max-width: 640px;
      margin-bottom: 2rem;
    }
    .mc-section-head h2 {
      margin-top: 0.65rem;
      font-size: 1.85rem;
    }
    .mc-service-card {
      display: flex;
      flex-direction: column;
    }
    .mc-service-card:hover {
      border-color: var(--mc-primary-border);
      box-shadow: var(--mc-shadow-sm);
    }
    .mc-service-icon {
      width: 46px;
      height: 46px;
      border-radius: 13px;
      background: var(--mc-primary-soft);
      color: var(--mc-primary);
      display: grid;
      place-items: center;
      margin-bottom: 1rem;
    }
    .mc-service-icon.blue {
      background: var(--mc-secondary);
      color: var(--mc-secondary-deep);
    }
    .mc-service-link {
      margin-top: auto;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-weight: 700;
      font-size: 0.9rem;
    }

    /* Psychologists & Testimonials Band — prevents single card from stretching full width */
    .mc-band-soft {
      margin-top: 3.75rem;
      padding: 3.5rem 0;
      background: var(--mc-primary-tint);
      border-top: 1px solid var(--mc-primary-border);
      border-bottom: 1px solid var(--mc-primary-border);
    }
    .mc-band-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .mc-psy-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 390px));
      gap: 1.25rem;
    }
    .mc-psy-preview {
      display: flex;
      flex-direction: column;
    }
    .mc-psy-preview-head {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }
    .mc-psy-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: var(--mc-primary-soft);
      color: var(--mc-primary);
      font-family: var(--mc-font-heading);
      font-weight: 800;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .mc-psy-bio {
      font-size: 0.92rem;
      margin: 0.9rem 0 1.1rem;
      flex: 1;
    }
    .mc-psy-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 0.85rem;
      border-top: 1px solid var(--mc-border);
    }

    /* Testimonials */
    .mc-quote-card {
      display: flex;
      flex-direction: column;
    }
    .mc-quote-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }
    .mc-quote-author {
      display: flex;
      flex-direction: column;
      padding-top: 0.75rem;
      border-top: 1px solid var(--mc-border);
      font-size: 0.9rem;
    }

    /* Privacy Panel */
    .mc-privacy-panel {
      background: var(--mc-secondary);
      border: 1px solid #C2DAE3;
      border-radius: 26px;
      padding: 2.75rem;
      display: grid;
      grid-template-columns: 1.2fr 0.95fr;
      gap: 2.25rem;
      align-items: center;
    }
    .mc-privacy-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      background: rgba(255, 255, 255, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.95);
      border-radius: 18px;
      padding: 1.45rem;
    }
    .mc-privacy-list div {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      font-size: 0.92rem;
      font-weight: 600;
      color: var(--mc-primary);
    }

    @media (max-width: 960px) {
      .mc-hero-grid,
      .mc-privacy-panel {
        grid-template-columns: 1fr;
      }
      .mc-psy-grid {
        grid-template-columns: 1fr;
      }
      .mc-float-top-left,
      .mc-float-bottom-right {
        position: static;
        margin-top: 0.75rem;
      }
      .mc-hero-photo {
        height: 320px;
      }
      .mc-privacy-panel {
        padding: 1.75rem;
      }
    }
  `]
})
export class LandingComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(MindcareApiService);

  readonly psychologists = signal<PsychologistProfile[]>([]);
  readonly testimonials = signal<CommunityPost[]>([]);

  readonly features: { icon: McIconName; title: string; desc: string; link: string; tint: 'green' | 'blue' }[] = [
    {
      icon: 'mood',
      title: 'Mood Tracker',
      desc: 'Suivez votre humeur, son intensité et vos facteurs au fil des semaines avec des tendances lisibles.',
      link: '/moods',
      tint: 'green'
    },
    {
      icon: 'journal',
      title: 'Journal privé',
      desc: 'Un espace strictement personnel que vous choisissez ou non de partager avec votre psychologue.',
      link: '/journals',
      tint: 'blue'
    },
    {
      icon: 'clipboard',
      title: 'Bilans & Questionnaires',
      desc: 'Évaluations indicatives de stress, sommeil et bien-être accompagnées de recommandations pratiques.',
      link: '/questionnaires',
      tint: 'green'
    },
    {
      icon: 'bot',
      title: 'Assistant IA',
      desc: 'Soutien émotionnel fondé sur des articles validés par des professionnels, sous consentement explicite.',
      link: '/chatbot',
      tint: 'blue'
    },
    {
      icon: 'wind',
      title: 'Respiration & Guides',
      desc: 'Séances immersives de respiration guidée (4·4·6·2) et bibliothèque d’articles vérifiés.',
      link: '/relaxation',
      tint: 'green'
    },
    {
      icon: 'stethoscope',
      title: 'Psychologues & Communauté',
      desc: 'Praticiens vérifiés avec prise de rendez-vous sans double réservation et communauté modérée.',
      link: '/psychologists',
      tint: 'blue'
    }
  ];

  ngOnInit(): void {
    this.api.getApprovedPsychologists().subscribe({
      next: (res) => this.psychologists.set(res.psychologists || []),
      error: () => {}
    });

    // Real published testimonials from the community database
    this.api.getCommunityPosts('temoignage').subscribe({
      next: (res) => this.testimonials.set((res.posts || []).slice(0, 3)),
      error: () => {}
    });
  }

  homeRoute(): string {
    return getHomeRouteForRole(this.auth.currentUser()?.role);
  }

  capitalize(value?: string): string {
    if (!value) return '';
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  formatName(prenom?: string, nom?: string): string {
    return [this.capitalize(prenom), this.capitalize(nom)].filter(Boolean).join(' ');
  }

  initials(psy: PsychologistProfile): string {
    return `${psy.userId?.prenom?.[0] || ''}${psy.userId?.nom?.[0] || ''}`.toUpperCase() || 'DR';
  }

  displayBio(psy: PsychologistProfile): string {
    const desc = (psy.description || '').trim();
    if (desc.length >= 15) return desc;
    return `Psychologue ${psy.specialite} • Diplôme : ${this.capitalize(psy.diplome)}.`;
  }

  authorLabel(post: CommunityPost): string {
    if (post.isAnonymous) return 'Membre anonyme';
    const first = this.capitalize(post.authorId?.prenom);
    const lastInitial = post.authorId?.nom ? `${post.authorId.nom[0].toUpperCase()}.` : '';
    return [first, lastInitial].filter(Boolean).join(' ') || 'Membre MindCare';
  }

  excerpt(text: string): string {
    const clean = (text || '').trim();
    return clean.length > 200 ? `${clean.slice(0, 197)}…` : clean;
  }
}
