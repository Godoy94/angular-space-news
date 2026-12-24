import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Bookmark, BookmarkKind } from '../../core/models/space-news';
import { BookmarksStore } from '../../core/services/bookmarks.store';
import { StateMessage } from '../../shared/components/feedback/state-message';
import { ImgFallbackDirective } from '../../shared/directives/img-fallback.directive';
import { DataPtBrPipe, ResumoPipe } from '../../shared/pipes/format.pipes';

export const KIND_LABELS: Record<BookmarkKind, string> = {
  article: 'Notícia',
  blog: 'Blog',
  report: 'Relatório',
};

@Component({
  selector: 'app-salvos-page',
  imports: [ImgFallbackDirective, ReactiveFormsModule, RouterLink, StateMessage, DataPtBrPipe, ResumoPipe],
  templateUrl: './salvos-page.html',
  styleUrl: './salvos-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SalvosPage {
  readonly store = inject(BookmarksStore);
  readonly labels = KIND_LABELS;

  readonly editingKey = signal<string | null>(null);
  readonly noteControl = new FormControl('', { nonNullable: true });

  key(b: Bookmark): string {
    return `${b.kind}:${b.id}`;
  }

  startEdit(b: Bookmark): void {
    this.noteControl.setValue(b.note);
    this.editingKey.set(this.key(b));
  }

  saveNote(b: Bookmark): void {
    this.store.setNote(b.kind, b.id, this.noteControl.value);
    this.editingKey.set(null);
  }

  cancelEdit(): void {
    this.editingKey.set(null);
  }

  remove(b: Bookmark): void {
    if (this.editingKey() === this.key(b)) this.editingKey.set(null);
    this.store.remove(b.kind, b.id);
  }
}
