import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LowerCasePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subject, catchError, debounceTime, distinctUntilChanged, of, switchMap, tap } from 'rxjs';
import { BookmarkKind, ContentKind, SpaceItem } from '../../core/models/space-news';
import { SpaceflightNewsService } from '../../core/services/spaceflight-news.service';
import { PAGE_SIZE, pageOffset } from '../../core/utils/format';
import { ArticleCard } from '../../shared/components/article-card/article-card';
import { SkeletonGrid } from '../../shared/components/feedback/feedback';
import { StateMessage } from '../../shared/components/feedback/state-message';
import { Pagination } from '../../shared/components/pagination/pagination';
import { SEARCH_DEBOUNCE_MS } from '../noticias/noticias-page';

@Component({
  selector: 'app-feed-page',
  imports: [LowerCasePipe, ReactiveFormsModule, ArticleCard, SkeletonGrid, StateMessage, Pagination],
  templateUrl: './feed-page.html',
  styleUrl: './feed-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeedPage implements OnInit {
  private readonly api = inject(SpaceflightNewsService);

  /** Dados da rota (withComponentInputBinding). */
  readonly kind = input.required<Exclude<ContentKind, 'articles'>>();
  readonly heading = input.required<string>();
  readonly description = input('');

  readonly pageSize = PAGE_SIZE;
  readonly search = new FormControl('', { nonNullable: true });
  readonly items = signal<SpaceItem[]>([]);
  readonly count = signal(0);
  readonly page = signal(1);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly term = signal('');

  readonly isEmpty = computed(() => !this.loading() && !this.error() && this.items().length === 0);
  readonly bookmarkKind = computed<BookmarkKind>(() => (this.kind() === 'blogs' ? 'blog' : 'report'));

  private readonly reload$ = new Subject<void>();
  private initialized = false;

  constructor() {
    this.reload$
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap(() =>
          this.api
            .list(this.kind(), {
              limit: this.pageSize,
              offset: pageOffset(this.page(), this.pageSize),
              search: this.term(),
              ordering: '-published_at',
            })
            .pipe(
              catchError(() => {
                this.error.set('Não foi possível carregar o conteúdo. Tente novamente em instantes.');
                return of(null);
              }),
            ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((res) => {
        this.loading.set(false);
        if (res) {
          this.items.set(res.results);
          this.count.set(res.count);
        }
      });

    this.search.valueChanges
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((value) => {
        this.term.set(value);
        this.page.set(1);
        this.load();
      });
  }

  ngOnInit(): void {
    this.initialized = true;
    this.load();
  }

  load(): void {
    if (this.initialized) this.reload$.next();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.load();
    globalThis.scrollTo?.({ top: 0, behavior: 'smooth' });
  }
}
