import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ChatMessage, ChatSession } from '../../core/models/mindcare.models';
import { AuthService } from '../../core/services/auth.service';
import { MindcareApiService } from '../../core/services/mindcare-api.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  template: `
    <div class="mc-container mc-page">
      <div class="mc-page-header">
        <div>
          <h1 class="mc-page-title">Assistant IA & Soutien Émotionnel</h1>
          <p class="mc-page-subtitle">
            Appuyé sur des articles validés. Ne pose jamais de diagnostic médical.
          </p>
        </div>
        <button type="button" class="mc-btn mc-btn-outline" (click)="newSession()">
          + Nouvelle conversation
        </button>
      </div>

      @if (!auth.consent().aiChatbotConsent) {
        <div class="mc-card mc-card-blue" style="max-width: 740px; margin: 1rem auto;">
          <h2>Consentement & Confidentialité de l'Assistant IA</h2>
          <p>Avant d'échanger avec l'assistant MindCare, veuillez noter :</p>
          <ul>
            <li>Vos journaux privés et votre humeur ne sont <strong>jamais</strong> envoyés automatiquement à l'IA.</li>
            <li>Seuls les messages que vous écrivez ici sont analysés pour vous proposer des exercices et articles validés (RAG).</li>
            <li>L'assistant IA ne remplace pas un psychologue et ne pose aucun diagnostic médical.</li>
          </ul>
          <label style="display: flex; align-items: center; gap: 0.6rem; margin: 1rem 0;">
            <input type="checkbox" [checked]="saveHistoryPref()" (change)="toggleSaveHistory($event)" />
            <span>Conserver l'historique de mes conversations (modifiable dans mon profil)</span>
          </label>
          <button type="button" class="mc-btn mc-btn-primary" (click)="acceptConsent()">
            J'ai compris et j'accepte d'utiliser l'Assistant IA
          </button>
        </div>
      } @else {
        <div class="mc-chat-layout">
          <!-- Sessions Sidebar -->
          <aside class="mc-card mc-chat-sidebar">
            <h3 style="font-size: 1.05rem; margin-bottom: 0.85rem;">Mes conversations</h3>
            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
              @for (s of sessions(); track s._id) {
                <div class="mc-session-item" [class.active]="activeSessionId() === s._id">
                  <button type="button" class="mc-session-btn" (click)="loadSession(s._id)">
                    <span class="mc-session-title">{{ s.title || 'Conversation' }}</span>
                    <span class="mc-muted" style="font-size: 0.78rem;">{{ s.lastMessageAt | date:'dd/MM HH:mm' }}</span>
                  </button>
                  <button type="button" class="mc-del-btn" title="Supprimer" (click)="deleteSession(s._id)">✕</button>
                </div>
              } @empty {
                <p class="mc-muted" style="font-size: 0.9rem;">Aucune conversation enregistrée.</p>
              }
            </div>
          </aside>

          <!-- Main Chat Box (Image 3 style) -->
          <section class="mc-card mc-chat-main">
            <div class="mc-chips" style="margin-bottom: 1rem;">
              @for (prompt of quickPrompts; track prompt) {
                <button type="button" class="mc-chip" (click)="usePrompt(prompt)">{{ prompt }}</button>
              }
            </div>

            <div class="mc-messages">
              @if (messages().length === 0) {
                <div class="mc-bubble-row bot">
                  <div class="mc-chat-avatar bot">🤖</div>
                  <div class="mc-msg assistant">
                    Bonjour ! Je suis là pour vous offrir un soutien émotionnel et vous orienter vers des ressources validées.
                    Comment vous sentez-vous aujourd'hui ?
                  </div>
                </div>
              }

              @for (m of messages(); track $index) {
                <div class="mc-bubble-row" [class.user]="m.role === 'user'" [class.bot]="m.role === 'assistant'">
                  @if (m.role === 'assistant') {
                    <div class="mc-chat-avatar bot">🤖</div>
                  }
                  <div class="mc-msg" [class.user]="m.role === 'user'" [class.assistant]="m.role === 'assistant'">
                    @if (m.isCrisis) {
                      <div class="mc-alert mc-alert-danger" style="margin-bottom: 0.6rem;">
                        <strong>Aide humaine immédiate :</strong> Appelez le <strong>3114</strong>, le <strong>15</strong> ou le <strong>112</strong>.
                      </div>
                    }
                    <div>{{ m.content }}</div>

                    @if (m.detectedEmotions?.length) {
                      <div class="mc-chips" style="margin-top: 0.5rem;">
                        @for (em of m.detectedEmotions; track em) {
                          <span class="mc-badge mc-badge-blue">Émotion : {{ em }}</span>
                        }
                      </div>
                    }

                    @if (m.suggestedExercises?.length) {
                      <div class="mc-rag-box">
                        <strong>Exercices recommandés :</strong>
                        <div class="mc-chips" style="margin-top: 0.4rem;">
                          @for (ex of m.suggestedExercises; track ex._id) {
                            <a routerLink="/relaxation" class="mc-badge mc-badge-green">
                              🧘 {{ ex.title }} ({{ ex.durationMinutes }} min)
                            </a>
                          }
                        </div>
                      </div>
                    }

                    @if (m.suggestedArticles?.length) {
                      <div class="mc-rag-box">
                        <strong>Articles validés (RAG) :</strong>
                        <div class="mc-chips" style="margin-top: 0.4rem;">
                          @for (art of m.suggestedArticles; track art._id) {
                            <a [routerLink]="['/articles', art._id]" class="mc-badge mc-badge-blue">
                              📖 {{ art.title }}
                            </a>
                          }
                        </div>
                      </div>
                    }

                    @if (m.suggestProfessionalHelp) {
                      <div style="margin-top: 0.6rem;">
                        <a routerLink="/psychologists" class="mc-btn mc-btn-secondary mc-btn-sm">
                          Consulter un psychologue vérifié ↗
                        </a>
                      </div>
                    }
                  </div>
                  @if (m.role === 'user') {
                    <div class="mc-chat-avatar user">👤</div>
                  }
                </div>
              }

              @if (sending()) {
                <div class="mc-bubble-row bot">
                  <div class="mc-chat-avatar bot">🤖</div>
                  <div class="mc-msg assistant"><em>L'assistant rédige une réponse...</em></div>
                </div>
              }
            </div>

            <form class="mc-chat-input-row" (ngSubmit)="send()">
              <input
                class="mc-input"
                name="draft"
                [(ngModel)]="draft"
                placeholder="Partagez ce que vous avez sur le cœur..."
                [disabled]="sending()"
              />
              <button type="submit" class="mc-btn mc-btn-primary" [disabled]="sending() || !draft.trim()">
                Envoyer ➤
              </button>
            </form>
          </section>
        </div>

        <!-- 3 Feature Cards Below Chat (Image 3) -->
        <div class="mc-grid mc-grid-3" style="margin-top: 1.4rem;">
          <div class="mc-card">
            <h3 style="font-size: 1.05rem;">💚 Soutien 24/7</h3>
            <p class="mc-muted" style="margin: 0; font-size: 0.92rem;">
              Un espace d'écoute disponible à tout moment pour mettre des mots sur vos émotions.
            </p>
          </div>
          <div class="mc-card">
            <h3 style="font-size: 1.05rem;">💡 Ressources validées (RAG)</h3>
            <p class="mc-muted" style="margin: 0; font-size: 0.92rem;">
              Des conseils et exercices issus de notre bibliothèque validée par des professionnels.
            </p>
          </div>
          <div class="mc-card">
            <h3 style="font-size: 1.05rem;">🛡️ Espace sûr & contrôlé</h3>
            <p class="mc-muted" style="margin: 0; font-size: 0.92rem;">
              Sans jugement, sans diagnostic médical et avec suppression libre de vos échanges.
            </p>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .mc-chat-layout {
      display: grid;
      grid-template-columns: 270px 1fr;
      gap: 1.25rem;
      align-items: start;
    }
    .mc-session-item {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      border-radius: var(--mc-radius-sm);
      border: 1px solid var(--mc-border);
      background: var(--mc-surface-muted);
      padding: 0.4rem 0.55rem;
    }
    .mc-session-item.active {
      background: var(--mc-primary-soft);
      border-color: var(--mc-primary-pastel);
    }
    .mc-session-btn {
      flex: 1;
      text-align: left;
      background: none;
      border: none;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      padding: 0.25rem;
    }
    .mc-session-title {
      font-weight: 600;
      font-size: 0.9rem;
      color: var(--mc-text);
    }
    .mc-del-btn {
      background: none;
      border: none;
      color: var(--mc-text-muted);
      cursor: pointer;
      padding: 0.3rem;
      font-size: 0.95rem;
    }
    .mc-chat-main {
      display: flex;
      flex-direction: column;
      min-height: 520px;
    }
    .mc-messages {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      max-height: 440px;
      overflow-y: auto;
      padding: 0.5rem 0.25rem;
      margin-bottom: 1rem;
    }
    .mc-bubble-row {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
    }
    .mc-bubble-row.user {
      justify-content: flex-end;
    }
    .mc-chat-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      font-size: 1.05rem;
    }
    .mc-chat-avatar.bot {
      background: var(--mc-secondary-soft);
      border: 1px solid var(--mc-secondary-blue);
    }
    .mc-chat-avatar.user {
      background: var(--mc-primary-soft);
      border: 1px solid var(--mc-primary-pastel);
    }
    .mc-msg {
      padding: 0.95rem 1.15rem;
      border-radius: 16px;
      max-width: 78%;
      white-space: pre-line;
      font-size: 0.97rem;
      line-height: 1.55;
    }
    .mc-msg.user {
      background: var(--mc-btn-dark);
      color: #ffffff;
    }
    .mc-msg.assistant {
      background: var(--mc-surface-muted);
      border: 1px solid var(--mc-border);
    }
    .mc-rag-box {
      margin-top: 0.65rem;
      padding-top: 0.55rem;
      border-top: 1px solid var(--mc-border);
      font-size: 0.88rem;
    }
    .mc-chat-input-row {
      display: flex;
      gap: 0.75rem;
    }
    @media (max-width: 860px) {
      .mc-chat-layout {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ChatbotComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(MindcareApiService);

  readonly sessions = signal<ChatSession[]>([]);
  readonly activeSessionId = signal<string | undefined>(undefined);
  readonly messages = signal<ChatMessage[]>([]);
  readonly sending = signal(false);
  readonly saveHistoryPref = signal(true);
  draft = '';

  readonly quickPrompts = [
    'Je me sens stressé(e) et débordé(e)',
    'Aide-moi à mettre des mots sur mes émotions',
    "J'ai du mal à dormir ces derniers jours",
    'Quels exercices de respiration recommandes-tu ?'
  ];

  ngOnInit(): void {
    this.saveHistoryPref.set(this.auth.consent().saveChatHistory);
    if (this.auth.consent().aiChatbotConsent) {
      this.loadSessions();
    }
  }

  toggleSaveHistory(event: Event): void {
    this.saveHistoryPref.set((event.target as HTMLInputElement).checked);
  }

  acceptConsent(): void {
    this.auth.updateConsent({
      aiChatbotConsent: true,
      saveChatHistory: this.saveHistoryPref()
    });
    this.loadSessions();
  }

  loadSessions(): void {
    this.api.getChatSessions().subscribe((res) => this.sessions.set(res.sessions));
  }

  loadSession(id: string): void {
    this.activeSessionId.set(id);
    this.api.getChatSessionById(id).subscribe((res) => {
      this.messages.set(res.session.messages || []);
    });
  }

  newSession(): void {
    this.activeSessionId.set(undefined);
    this.messages.set([]);
  }

  deleteSession(id: string): void {
    this.api.deleteChatSession(id).subscribe(() => {
      if (this.activeSessionId() === id) this.newSession();
      this.loadSessions();
    });
  }

  usePrompt(text: string): void {
    this.draft = text;
    this.send();
  }

  send(): void {
    const text = this.draft.trim();
    if (!text || this.sending()) return;

    this.messages.update((list) => [...list, { role: 'user', content: text }]);
    this.draft = '';
    this.sending.set(true);

    this.api.sendChatMessage(text, this.activeSessionId()).subscribe({
      next: (res) => {
        this.sending.set(false);
        this.activeSessionId.set(res.sessionId);
        this.messages.update((list) => [...list, res.reply]);
        this.loadSessions();
      },
      error: () => {
        this.sending.set(false);
        this.messages.update((list) => [
          ...list,
          { role: 'assistant', content: "Une erreur est survenue lors de l'envoi. Veuillez réessayer." }
        ]);
      }
    });
  }
}
