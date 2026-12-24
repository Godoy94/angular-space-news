import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SpaceItem } from '../../core/models/space-news';
import { BookmarksStore } from '../../core/services/bookmarks.store';
import { SpaceflightNewsService } from '../../core/services/spaceflight-news.service';
import { StateMessage } from '../../shared/components/feedback/state-message';
import { ImgFallbackDirective } from '../../shared/directives/img-fallback.directive';
import { DataPtBrPipe, ResumoPipe } from '../../shared/pipes/format.pipes';

@Component({
  selector: 'app-detalhe-page',
  imports: [ImgFallbackDirective, RouterLink, StateMessage, DataPtBrPipe, ResumoPipe],
  templateUrl: './detalhe-page.html',
  styleUrl: './detalhe-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetalhePage {
  private readonly api = inject(SpaceflightNewsService);
  private readonly store = inject(BookmarksStore);

  /** Parâmetro :id da rota (withComponentInputBinding). */
  readonly id = input.required<string>();

  readonly article = signal<SpaceItem | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly notFound = signal(false);

  readonly saved = computed(() => {
    const a = this.article();
    // lê o signal de bookmarks para reagir a alterações
    this.store.bookmarks();
    return a ? this.store.isSaved('article', a.id) : false;
  });
  readonly authors = computed(() => {
    const names = this.article()?.authors?.map((a) => a.name).filter(Boolean) ?? [];
    return names.length ? names.join(', ') : 'Redação';
  });

  constructor() {
    effect(() => {
      const id = this.id();
      this.fetch(id);
    });
  }

  retry(): void {
    this.fetch(this.id());
  }

  toggleSave(): void {
    const a = this.article();
    if (a) this.store.toggle(a, 'article');
  }

  private fetch(id: string): void {
    const numericId = Number(id);
    this.loading.set(true);
    this.error.set(null);
    this.notFound.set(false);
    this.article.set(null);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      this.loading.set(false);
      this.notFound.set(true);
      return;
    }
    this.api.article(numericId).subscribe({
      next: (article) => {
        this.article.set(article);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        if (err instanceof HttpErrorResponse && err.status === 404) {
          this.notFound.set(true);
        } else {
          this.error.set('Não foi possível carregar esta notícia agora.');
        }
      },
    });
  }
}
