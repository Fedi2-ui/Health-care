import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommunityComment, CommunityPost } from '../../core/models/mindcare.models';
import { AuthService } from '../../core/services/auth.service';
import { MindcareApiService } from '../../core/services/mindcare-api.service';

@Component({
  selector: 'app-community',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, DatePipe],
  template: `
    <div class="mc-container mc-page">
      <div class="mc-page-header">
        <div>
          <h1 class="mc-page-title">Communauté bienveillante</h1>
          <p class="mc-page-subtitle">Partagez vos expériences, encouragez les autres et signalez tout contenu inapproprié.</p>
        </div>
      </div>

      @if (feedback()) {
        <div class="mc-alert mc-alert-success">{{ feedback() }}</div>
      }

      <div class="mc-grid mc-grid-2">
        <!-- Create Post -->
        @if (auth.isAuthenticated()) {
          <div class="mc-card">
            <h2 style="font-size: 1.15rem; margin-bottom: 1rem;">Publier un message</h2>
            <form [formGroup]="postForm" (ngSubmit)="createPost()">
              <div class="mc-form-group">
                <label class="mc-label">Titre</label>
                <input class="mc-input" formControlName="title" placeholder="Ex : Comment je gère mon anxiété le matin" />
              </div>
              <div class="mc-form-group">
                <label class="mc-label">Catégorie</label>
                <select class="mc-select" formControlName="category">
                  <option value="soutien">Soutien</option>
                  <option value="temoignage">Témoignage</option>
                  <option value="conseils">Conseils</option>
                  <option value="question">Question</option>
                  <option value="general">Général</option>
                </select>
              </div>
              <div class="mc-form-group">
                <label class="mc-label">Message</label>
                <textarea class="mc-textarea" formControlName="content" placeholder="Écrivez avec bienveillance..."></textarea>
              </div>
              <label style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; font-size: 0.9rem;">
                <input type="checkbox" formControlName="isAnonymous" />
                <span>Publier de manière anonyme</span>
              </label>
              <button type="submit" class="mc-btn mc-btn-primary" [disabled]="postForm.invalid">Publier</button>
            </form>
          </div>
        } @else {
          <div class="mc-card mc-card-soft">
            <h3>Rejoignez la discussion</h3>
            <p class="mc-muted">Connectez-vous pour publier un témoignage, commenter ou encourager la communauté.</p>
          </div>
        }

        <!-- Filter & Feed -->
        <div>
          <div class="mc-chips" style="margin-bottom: 1rem;">
            @for (cat of categories; track cat.value) {
              <button type="button" class="mc-chip" [class.active]="selectedCategory() === cat.value" (click)="filterCategory(cat.value)">
                {{ cat.label }}
              </button>
            }
          </div>

          <div style="display: flex; flex-direction: column; gap: 1rem;">
            @for (post of posts(); track post._id) {
              <article class="mc-card">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                  <span class="mc-badge mc-badge-blue">{{ post.category }}</span>
                  <span class="mc-muted" style="font-size: 0.82rem;">
                    {{ post.isAnonymous ? 'Anonyme' : (post.authorDisplayName || post.authorId?.prenom || 'Membre') }}
                    • {{ post.createdAt | date:'dd/MM/yyyy' }}
                  </span>
                </div>
                <h3 style="margin-top: 0.55rem;">{{ post.title }}</h3>
                <p style="white-space: pre-line; font-size: 0.93rem;">{{ post.content }}</p>

                <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
                  @if (auth.isAuthenticated()) {
                    <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="likePost(post)">
                      ❤️ {{ post.likesCount ?? post.likes.length }}
                    </button>
                    <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="openComments(post)">
                      💬 {{ post.commentsCount }} commentaires
                    </button>
                    <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="reportPost(post._id)">
                      ⚑ Signaler
                    </button>
                  }
                </div>

                @if (openedPostId() === post._id) {
                  <div style="margin-top: 1rem; padding-top: 0.85rem; border-top: 1px solid var(--mc-border);">
                    @for (c of comments(); track c._id) {
                      <div style="padding: 0.5rem 0; border-bottom: 1px solid var(--mc-border); font-size: 0.88rem;">
                        <strong>{{ c.isAnonymous ? 'Anonyme' : (c.authorDisplayName || c.authorId?.prenom || 'Membre') }} :</strong>
                        {{ c.content }}
                      </div>
                    }
                    <div style="display: flex; gap: 0.5rem; margin-top: 0.75rem;">
                      <input class="mc-input" [(ngModel)]="commentDraft" placeholder="Ajouter un commentaire bienveillant..." />
                      <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" (click)="sendComment(post._id)">Envoyer</button>
                    </div>
                  </div>
                }
              </article>
            } @empty {
              <div class="mc-empty">Aucune publication dans cette catégorie.</div>
            }
          </div>
        </div>
      </div>
    </div>
  `
})
export class CommunityComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(MindcareApiService);
  private readonly fb = inject(FormBuilder);

  readonly posts = signal<CommunityPost[]>([]);
  readonly comments = signal<CommunityComment[]>([]);
  readonly selectedCategory = signal('');
  readonly openedPostId = signal<string | null>(null);
  readonly feedback = signal('');
  commentDraft = '';

  readonly categories = [
    { value: '', label: 'Tout' },
    { value: 'soutien', label: 'Soutien' },
    { value: 'temoignage', label: 'Témoignage' },
    { value: 'conseils', label: 'Conseils' },
    { value: 'question', label: 'Questions' }
  ];

  readonly postForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    category: ['soutien' as CommunityPost['category'], Validators.required],
    content: ['', Validators.required],
    isAnonymous: [false]
  });

  ngOnInit(): void {
    this.loadPosts();
  }

  loadPosts(): void {
    this.api.getCommunityPosts(this.selectedCategory() || undefined).subscribe((res) => {
      this.posts.set(res.posts);
    });
  }

  filterCategory(cat: string): void {
    this.selectedCategory.set(cat);
    this.loadPosts();
  }

  createPost(): void {
    if (this.postForm.invalid) return;
    this.api.createCommunityPost(this.postForm.getRawValue()).subscribe(() => {
      this.feedback.set('Publication partagée avec la communauté.');
      this.postForm.reset({ title: '', category: 'soutien', content: '', isAnonymous: false });
      this.loadPosts();
    });
  }

  likePost(post: CommunityPost): void {
    this.api.toggleLikePost(post._id).subscribe((res) => {
      this.posts.update((list) =>
        list.map((p) => (p._id === post._id ? { ...p, likesCount: res.likesCount } : p))
      );
    });
  }

  openComments(post: CommunityPost): void {
    if (this.openedPostId() === post._id) {
      this.openedPostId.set(null);
      return;
    }
    this.openedPostId.set(post._id);
    this.api.getCommunityPostById(post._id).subscribe((res) => {
      this.comments.set(res.comments);
    });
  }

  sendComment(postId: string): void {
    if (!this.commentDraft.trim()) return;
    this.api.createComment(postId, { content: this.commentDraft.trim() }).subscribe(() => {
      this.commentDraft = '';
      this.api.getCommunityPostById(postId).subscribe((res) => this.comments.set(res.comments));
      this.loadPosts();
    });
  }

  reportPost(postId: string): void {
    this.api
      .createReport({
        targetType: 'post',
        targetId: postId,
        reason: 'contenu_inapproprie',
        details: 'Signalé depuis le fil communautaire'
      })
      .subscribe(() => {
        this.feedback.set('Signalement transmis à la modération. Merci.');
      });
  }
}
