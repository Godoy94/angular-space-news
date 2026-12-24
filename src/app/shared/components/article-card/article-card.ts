import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookmarkKind, SpaceItem } from '../../../core/models/space-news';
import { BookmarksStore } from '../../../core/services/bookmarks.store';
import { DataPtBrPipe, ResumoPipe } from '../../pipes/format.pipes';
import { ImgFallbackDirective } from '../../directives/img-fallback.directive';

@Component({
  selector: 'app-article-card',
  imports: [ImgFallbackDirective, RouterLink, DataPtBrPipe, ResumoPipe],
  templateUrl: './article-card.html',
  styleUrl: './article-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleCard {
  readonly item = input.required<SpaceItem>();
  readonly kind = input<BookmarkKind>('article');

  private readonly store = inject(BookmarksStore);
  readonly saved = computed(() => this.store.isSaved(this.kind(), this.item().id));

  toggleSave(): void {
    this.store.toggle(this.item(), this.kind());
  }
}
