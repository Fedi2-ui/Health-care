import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Article } from '../../core/models/mindcare.models';
import { MindcareApiService } from '../../core/services/mindcare-api.service';
import { ARTICLE_CATEGORY_LABELS } from '../../core/utils/mindcare.constants';

@Component({
  selector: 'app-article-detail',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <div class="mc-container mc-page" style="max-width: 820px;">
      <a routerLink="/relaxation" class="mc-btn mc-btn-outline mc-btn-sm" style="margin-bottom: 1rem;">
        ← Retour aux ressources
      </a>

      @if (article(); as art) {
        <article class="mc-card">
          <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.75rem;">
            <span class="mc-badge mc-badge-green">{{ labels[art.category] || art.category }}</span>
            <span class="mc-muted" style="font-size: 0.85rem;">
              {{ art.readTimeMinutes }} min de lecture • Par {{ art.authorName }} • {{ art.publishedAt | date:'dd/MM/yyyy' }}
            </span>
          </div>
          <h1>{{ art.title }}</h1>
          <p class="mc-muted" style="font-size: 1.03rem;">{{ art.summary }}</p>
          <hr style="border: none; border-top: 1px solid var(--mc-border); margin: 1.25rem 0;" />
          <div style="white-space: pre-line; line-height: 1.75;">{{ art.content }}</div>
        </article>
      } @else {
        <div class="mc-card">Chargement de l'article...</div>
      }
    </div>
  `
})
export class ArticleDetailComponent implements OnInit {
  private readonly api = inject(MindcareApiService);
  readonly id = input.required<string>();
  readonly article = signal<Article | null>(null);
  readonly labels = ARTICLE_CATEGORY_LABELS;

  ngOnInit(): void {
    this.api.getArticleById(this.id()).subscribe((res) => this.article.set(res.article));
  }
}
