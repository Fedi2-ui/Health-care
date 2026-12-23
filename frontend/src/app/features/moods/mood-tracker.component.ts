import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MoodEmotion, MoodEntry, MoodStats } from '../../core/models/mindcare.models';
import { AuthService } from '../../core/services/auth.service';
import { MindcareApiService } from '../../core/services/mindcare-api.service';
import { MOOD_LIST, MOOD_META } from '../../core/utils/mindcare.constants';

@Component({
  selector: 'app-mood-tracker',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <div class="mc-container mc-page">
      <!-- Header -->
      <div class="mc-page-header">
        <div>
          <h1 class="mc-page-title">Mood Tracker</h1>
          <p class="mc-page-subtitle">Comprenez-vous mieux, un jour à la fois.</p>
        </div>
        <div class="mc-chips">
          @for (d of [7, 30, 90]; track d) {
            <button type="button" class="mc-chip" [class.active]="periodDays() === d" (click)="changePeriod(d)">
              {{ d }} jours
            </button>
          }
        </div>
      </div>

      <!-- Top Bento Row (Inspired by Image 1) -->
      <div class="mc-bento-top">
        <!-- Today's Quick Check-in Card -->
        <div class="mc-card mc-bento-today">
          <h2 style="font-size: 1.15rem; margin-bottom: 0.25rem;">Humeur du jour</h2>
          <p class="mc-muted" style="font-size: 0.88rem; margin-bottom: 1rem;">
            <strong>Un clic</strong> pour noter votre état en 3 secondes.
          </p>
          <div class="mc-quick-face-box" (click)="scrollToForm()">
            @if (latestMood(); as lm) {
              <span class="mc-face-circle" [style.background]="moodMeta[lm.mood].color + '22'">
                {{ moodMeta[lm.mood].emoji }}
              </span>
              <div>
                <strong>{{ moodMeta[lm.mood].label }}</strong>
                <div class="mc-muted" style="font-size: 0.82rem;">Intensité {{ lm.intensity }}/10</div>
              </div>
            } @else {
              <span class="mc-face-circle">🙂</span>
              <span>Noter aujourd'hui</span>
            }
          </div>
        </div>

        <!-- Weekly Mood Trend (7 Colorful Faces) -->
        <div class="mc-card mc-bento-weekly">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
            <div>
              <h2 style="font-size: 1.15rem; margin-bottom: 0.2rem;">Tendance hebdomadaire</h2>
              <p class="mc-muted" style="font-size: 0.88rem; margin: 0;">
                @if (stats(); as s) {
                  Intensité moyenne : <strong>{{ s.averageIntensity }}/10</strong> sur {{ s.totalEntries }} entrées
                }
              </p>
            </div>
            <span class="mc-badge mc-badge-green">7 derniers jours</span>
          </div>

          <div class="mc-week-faces">
            @for (slot of weeklyFaces(); track slot.label) {
              <div class="mc-week-day">
                <div
                  class="mc-week-circle"
                  [style.background]="slot.entry ? moodMeta[slot.entry.mood].color + '26' : '#f1f5f2'"
                  [style.border-color]="slot.entry ? moodMeta[slot.entry.mood].color : '#dce8e0'"
                >
                  {{ slot.entry ? moodMeta[slot.entry.mood].emoji : '·' }}
                </div>
                <span>{{ slot.label }}</span>
              </div>
            }
          </div>
        </div>

        <!-- Daily Focus Card -->
        <div class="mc-card mc-card-soft mc-bento-focus">
          <div style="font-size: 1.4rem; font-weight: 700; color: var(--mc-btn-dark);">
            {{ todayDate | date:'dd' }}
          </div>
          <div class="mc-muted" style="font-size: 0.88rem; margin-bottom: 0.75rem;">
            {{ todayDate | date:'MMMM yyyy' }}
          </div>
          <p style="font-weight: 600; font-size: 0.96rem; margin: 0;">
            Concentrez-vous sur ce que vous pouvez contrôler aujourd'hui...
          </p>
        </div>
      </div>

      <!-- Middle Row: Daily Bar Chart + Check-in Form -->
      <div class="mc-grid mc-grid-2" style="margin-top: 1.4rem;">
        <!-- Daily Mood Bar Chart (Image 1) -->
        <div class="mc-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <div>
              <h2 style="font-size: 1.2rem; margin-bottom: 0.15rem;">Évolution quotidienne</h2>
              <p class="mc-muted" style="font-size: 0.88rem; margin: 0;">Survolez ou cliquez sur une barre pour voir le détail.</p>
            </div>
          </div>

          @if (chartBars().length === 0) {
            <div class="mc-empty">Ajoutez votre première humeur pour afficher le graphique.</div>
          } @else {
            @if (selectedBar(); as sb) {
              <div class="mc-bar-tooltip">
                {{ moodMeta[sb.mood].emoji }} Vous avez noté <strong>{{ moodMeta[sb.mood].label }}</strong> ({{ sb.intensity }}/10)
                @if (sb.note) { — « {{ sb.note }} » }
              </div>
            }
            <div class="mc-bars-wrap">
              @for (b of chartBars(); track b._id; let idx = $index) {
                <button
                  type="button"
                  class="mc-bar-col"
                  (click)="selectedBarIndex.set(idx)"
                  [title]="moodMeta[b.mood].label + ' (' + b.intensity + '/10)'"
                >
                  <div class="mc-bar-track">
                    <div
                      class="mc-bar-fill"
                      [class.selected]="selectedBarIndex() === idx"
                      [style.height.%]="b.intensity * 10"
                      [style.background]="selectedBarIndex() === idx ? moodMeta[b.mood].color : '#c5dfd0'"
                    ></div>
                  </div>
                  <span class="mc-bar-day">{{ b.date | date:'dd' }}</span>
                </button>
              }
            </div>
          }

          <!-- Bottom Daily Insight Banner -->
          <div class="mc-insight-strip">
            <span>💡 <strong>Votre Insight du jour :</strong></span>
            @if (!auth.consent().aiMoodAnalysisConsent) {
              <span>Activez l'analyse IA pour résumer vos tendances.</span>
              <button type="button" class="mc-btn mc-btn-secondary mc-btn-sm" (click)="auth.updateConsent({ aiMoodAnalysisConsent: true })">
                Activer
              </button>
            } @else {
              <span>{{ progressionSummary() }}</span>
            }
          </div>
        </div>

        <!-- Log / Edit Mood Form -->
        <div class="mc-card" id="mood-form-card">
          <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">
            {{ editingId() ? 'Modifier cette humeur' : 'Enregistrer mon humeur' }}
          </h2>
          @if (feedback()) {
            <div class="mc-alert mc-alert-success">{{ feedback() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="mc-form-group">
              <label class="mc-label">Comment vous sentez-vous ?</label>
              <div class="mc-chips">
                @for (m of moodList; track m) {
                  <button
                    type="button"
                    class="mc-chip"
                    [class.active]="form.controls.mood.value === m"
                    (click)="form.controls.mood.setValue(m)"
                  >
                    {{ moodMeta[m].emoji }} {{ moodMeta[m].label }}
                  </button>
                }
              </div>
            </div>

            <div class="mc-form-group">
              <label class="mc-label" for="intensity">
                Intensité : <strong>{{ form.controls.intensity.value }}/10</strong>
              </label>
              <input id="intensity" type="range" min="1" max="10" formControlName="intensity" />
            </div>

            <div class="mc-form-group">
              <label class="mc-label" for="factors">Facteurs (séparés par des virgules)</label>
              <input id="factors" class="mc-input" formControlName="factorsText" placeholder="sommeil, travail, sport, famille" />
            </div>

            <div class="mc-form-group">
              <label class="mc-label" for="note">Note rapide</label>
              <textarea id="note" class="mc-textarea" formControlName="note" placeholder="Qu'est-ce qui a influencé votre humeur ?"></textarea>
            </div>

            <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
              <button type="submit" class="mc-btn mc-btn-primary" [disabled]="form.invalid">
                {{ editingId() ? 'Enregistrer la modification' : 'Enregistrer mon humeur' }}
              </button>
              @if (editingId()) {
                <button type="button" class="mc-btn mc-btn-outline" (click)="cancelEdit()">Annuler</button>
              }
            </div>
          </form>
        </div>
      </div>

      <!-- History -->
      <div class="mc-card" style="margin-top: 1.4rem;">
        <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">Historique complet</h2>
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          @for (entry of moods(); track entry._id) {
            <div class="mc-mood-row">
              <div>
                <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;">
                  <strong style="font-size: 1.02rem;">{{ moodMeta[entry.mood].emoji }} {{ moodMeta[entry.mood].label }}</strong>
                  <span class="mc-badge mc-badge-green">Intensité {{ entry.intensity }}/10</span>
                  <span class="mc-muted" style="font-size: 0.88rem;">{{ entry.date | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>
                @if (entry.note) {
                  <p style="margin: 0.4rem 0 0; font-size: 0.95rem;">{{ entry.note }}</p>
                }
                @if (entry.factors.length > 0) {
                  <div class="mc-chips" style="margin-top: 0.5rem;">
                    @for (f of entry.factors; track f) {
                      <span class="mc-badge mc-badge-neutral">#{{ f }}</span>
                    }
                  </div>
                }
              </div>
              <div style="display: flex; gap: 0.5rem;">
                <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" (click)="startEdit(entry)">Modifier</button>
                <button type="button" class="mc-btn mc-btn-danger mc-btn-sm" (click)="deleteEntry(entry._id)">Supprimer</button>
              </div>
            </div>
          } @empty {
            <div class="mc-empty">Aucune entrée d'humeur sur cette période.</div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mc-bento-top {
      display: grid;
      grid-template-columns: 1fr 1.8fr 0.9fr;
      gap: 1.25rem;
    }
    .mc-quick-face-box {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      padding: 0.9rem 1rem;
      border-radius: 14px;
      background: var(--mc-surface-muted);
      border: 1px solid var(--mc-border);
      cursor: pointer;
    }
    .mc-face-circle {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--mc-primary-soft);
      display: grid;
      place-items: center;
      font-size: 1.45rem;
      flex-shrink: 0;
    }
    .mc-week-faces {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.5rem;
      margin-top: 1.1rem;
    }
    .mc-week-day {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--mc-text-muted);
    }
    .mc-week-circle {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 2px solid var(--mc-border);
      display: grid;
      place-items: center;
      font-size: 1.25rem;
    }
    .mc-bar-tooltip {
      display: inline-block;
      background: #1c2833;
      color: #ffffff;
      padding: 0.5rem 0.9rem;
      border-radius: 10px;
      font-size: 0.88rem;
      margin-bottom: 0.85rem;
    }
    .mc-bars-wrap {
      display: flex;
      align-items: flex-end;
      gap: 0.5rem;
      height: 175px;
      padding: 0.5rem 0.25rem;
    }
    .mc-bar-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.4rem;
      background: none;
      border: none;
      cursor: pointer;
      padding: 0;
      height: 100%;
    }
    .mc-bar-track {
      flex: 1;
      width: 100%;
      max-width: 28px;
      background: var(--mc-surface-muted);
      border-radius: 999px;
      display: flex;
      align-items: flex-end;
      overflow: hidden;
    }
    .mc-bar-fill {
      width: 100%;
      border-radius: 999px;
      transition: height 0.25s ease, background-color 0.2s ease;
    }
    .mc-bar-day {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--mc-text-muted);
    }
    .mc-insight-strip {
      margin-top: 1rem;
      padding: 0.85rem 1rem;
      border-radius: 12px;
      background: var(--mc-secondary-soft);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
    }
    .mc-mood-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      padding: 1rem 1.15rem;
      border-radius: var(--mc-radius-md);
      background: var(--mc-surface-muted);
      border: 1px solid var(--mc-border);
      flex-wrap: wrap;
    }
    @media (max-width: 1040px) {
      .mc-bento-top {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class MoodTrackerComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(MindcareApiService);
  private readonly fb = inject(FormBuilder);

  readonly todayDate = new Date();
  readonly moodList = MOOD_LIST;
  readonly moodMeta = MOOD_META;
  readonly periodDays = signal(30);
  readonly moods = signal<MoodEntry[]>([]);
  readonly stats = signal<MoodStats | null>(null);
  readonly editingId = signal<string | null>(null);
  readonly feedback = signal('');
  readonly selectedBarIndex = signal(0);

  readonly form = this.fb.nonNullable.group({
    mood: ['calm' as MoodEmotion, Validators.required],
    intensity: [6, [Validators.required, Validators.min(1), Validators.max(10)]],
    factorsText: [''],
    note: ['']
  });

  readonly latestMood = computed(() => this.moods()[0] || null);
  readonly chartBars = computed(() => [...this.moods()].slice(0, 14).reverse());
  readonly selectedBar = computed(() => {
    const bars = this.chartBars();
    return bars[this.selectedBarIndex()] || bars[bars.length - 1] || null;
  });

  readonly weeklyFaces = computed(() => {
    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const entries = this.moods();
    const result: { label: string; entry: MoodEntry | null }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const match = entries.find((e) => new Date(e.date).toDateString() === d.toDateString()) || null;
      result.push({ label: days[d.getDay()], entry: match });
    }
    return result;
  });

  readonly progressionSummary = computed(() => {
    const s = this.stats();
    if (!s || s.totalEntries === 0) return 'Ajoutez des entrées pour obtenir une synthèse de vos tendances.';
    const dominant = s.mostFrequentMood ? MOOD_META[s.mostFrequentMood]?.label.toLowerCase() : 'variée';
    return `Sur ${s.periodDays} jours (${s.totalEntries} entrées), votre émotion dominante est « ${dominant} » (moyenne ${s.averageIntensity}/10).`;
  });

  ngOnInit(): void {
    this.loadData();
  }

  changePeriod(days: number): void {
    this.periodDays.set(days);
    this.loadData();
  }

  loadData(): void {
    this.api.getMoods(this.periodDays()).subscribe((res) => {
      this.moods.set(res.moods);
      const len = Math.min(res.moods.length, 14);
      this.selectedBarIndex.set(Math.max(0, len - 1));
    });
    this.api.getMoodStats(this.periodDays()).subscribe((res) => this.stats.set(res));
  }

  scrollToForm(): void {
    document.getElementById('mood-form-card')?.scrollIntoView({ behavior: 'smooth' });
  }

  onSubmit(): void {
    const { mood, intensity, factorsText, note } = this.form.getRawValue();
    const factors = factorsText.split(',').map((s) => s.trim()).filter(Boolean);
    const id = this.editingId();

    if (id) {
      this.api.updateMood(id, { mood, intensity, note, factors }).subscribe(() => {
        this.feedback.set('Humeur mise à jour.');
        this.cancelEdit();
        this.loadData();
      });
    } else {
      this.api.createMood({ mood, intensity, note, factors }).subscribe(() => {
        this.feedback.set('Humeur enregistrée.');
        this.form.reset({ mood: 'calm', intensity: 6, factorsText: '', note: '' });
        this.loadData();
      });
    }
  }

  startEdit(entry: MoodEntry): void {
    this.editingId.set(entry._id);
    this.form.patchValue({
      mood: entry.mood,
      intensity: entry.intensity,
      factorsText: entry.factors.join(', '),
      note: entry.note
    });
    this.scrollToForm();
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ mood: 'calm', intensity: 6, factorsText: '', note: '' });
  }

  deleteEntry(id: string): void {
    this.api.deleteMood(id).subscribe(() => {
      this.feedback.set('Entrée supprimée.');
      this.loadData();
    });
  }
}
