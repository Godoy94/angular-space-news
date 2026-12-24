import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, catchError, debounceTime, distinctUntilChanged, of, switchMap, tap } from 'rxjs';
import { ListQuery, Ordering, SpaceItem } from '../../core/models/space-news';
import { SpaceflightNewsService } from '../../core/services/spaceflight-news.service';
import { PAGE_SIZE, pageOffset } from '../../core/utils/format';
import { ArticleCard } from '../../shared/components/article-card/article-card';
import { ImgFallbackDirective } from '../../shared/directives/img-fallback.directive';
import { SkeletonGrid } from '../../shared/components/feedback/feedback';
import { StateMessage } from '../../shared/components/feedback/state-message';
import { Pagination } from '../../shared/components/pagination/pagination';
import { DataPtBrPipe, ResumoPipe } from '../../shared/pipes/format.pipes';

export const SEARCH_DEBOUNCE_MS = 400;

@Component({
  selector: 'app-noticias-page',
  imports: [ImgFallbackDirective, 
    ReactiveFormsModule,
    RouterLink,
    ArticleCard,
    SkeletonGrid,
    StateMessage,
    Pagination,
    DataPtBrPipe,
    ResumoPipe,
  ],
  templateUrl: './noticias-page.html',
  styleUrl: './noticias-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoticiasPage {
  private readonly api = inject(SpaceflightNewsService);
  private readonly destroyRef = inject(DestroyRef);

  readonly pageSize = PAGE_SIZE;
  readonly filters = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    newsSite: new FormControl('', { nonNullable: true }),
    ordering: new FormControl<Ordering>('-published_at', { nonNullable: true }),
    hasLaunch: new FormControl(false, { nonNullable: true }),
  });

  readonly newsSites = signal<string[]>([]);
  readonly items = signal<SpaceItem[]>([]);
  readonly count = signal(0);
  readonly page = signal(1);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly hero = computed(() => (this.page() === 1 ? (this.items()[0] ?? null) : null));
  readonly feed = computed(() => (this.page() === 1 ? this.items().slice(1) : this.items()));
  readonly isEmpty = computed(() => !this.loading() && !this.error() && this.items().length === 0);
  readonly hasActiveFilters = computed(() => {
    const v = this.filters.getRawValue();
    return !!v.search.trim() || !!v.newsSite || v.hasLaunch || v.ordering !== '-published_at';
  });

  private readonly reload$ = new Subject<void>();

  constructor() {
    this.reload$
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap(() =>
          this.api.list('articles', this.currentQuery()).pipe(
            catchError(() => {
              this.error.set('Não foi possível carregar as notícias. Verifique sua conexão e tente novamente.');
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

    const { search, newsSite, ordering, hasLaunch } = this.filters.controls;
    search.valueChanges
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(() => this.resetAndLoad());
    newsSite.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.resetAndLoad());
    ordering.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.resetAndLoad());
    hasLaunch.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.resetAndLoad());

    this.api
      .info()
      .pipe(takeUntilDestroyed())
      .subscribe({ next: (info) => this.newsSites.set(info.news_sites), error: () => this.newsSites.set([]) });

    this.load();
    this.destroyRef.onDestroy(() => this.reload$.complete());
  }

  currentQuery(): ListQuery {
    const v = this.filters.getRawValue();
    return {
      limit: this.pageSize,
      offset: pageOffset(this.page(), this.pageSize),
      search: v.search,
      news_site: v.newsSite || undefined,
      ordering: v.ordering,
      has_launch: v.hasLaunch,
    };
  }

  load(): void {
    this.reload$.next();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.load();
    globalThis.scrollTo?.({ top: 0, behavior: 'smooth' });
  }

  toggleOrdering(): void {
    const current = this.filters.controls.ordering.value;
    this.filters.controls.ordering.setValue(current === '-published_at' ? 'published_at' : '-published_at');
  }

  clearFilters(): void {
    this.filters.setValue(
      { search: '', newsSite: '', ordering: '-published_at', hasLaunch: false },
      { emitEvent: false },
    );
    this.resetAndLoad();
  }

  private resetAndLoad(): void {
    this.page.set(1);
    this.load();
  }
}
