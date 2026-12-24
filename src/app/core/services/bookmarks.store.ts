import { Injectable, computed, signal } from '@angular/core';
import { Bookmark, BookmarkKind, SpaceItem } from '../models/space-news';

export const BOOKMARKS_KEY = 'orbita-news:salvos';

function isBookmark(value: unknown): value is Bookmark {
  if (!value || typeof value !== 'object') return false;
  const b = value as Record<string, unknown>;
  return typeof b['id'] === 'number' && typeof b['kind'] === 'string' && typeof b['title'] === 'string';
}

function readStorage(): Bookmark[] {
  try {
    const raw = globalThis.localStorage?.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isBookmark) : [];
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class BookmarksStore {
  private readonly items = signal<Bookmark[]>(readStorage());

  readonly bookmarks = this.items.asReadonly();
  readonly count = computed(() => this.items().length);

  isSaved(kind: BookmarkKind, id: number): boolean {
    return this.items().some((b) => b.kind === kind && b.id === id);
  }

  /** Salva ou remove o item. Retorna true se ficou salvo. */
  toggle(item: SpaceItem, kind: BookmarkKind): boolean {
    if (this.isSaved(kind, item.id)) {
      this.remove(kind, item.id);
      return false;
    }
    const bookmark: Bookmark = {
      kind,
      id: item.id,
      title: item.title,
      imageUrl: item.image_url,
      newsSite: item.news_site,
      publishedAt: item.published_at,
      summary: item.summary,
      url: item.url,
      note: '',
      savedAt: new Date().toISOString(),
    };
    this.commit([bookmark, ...this.items()]);
    return true;
  }

  remove(kind: BookmarkKind, id: number): void {
    this.commit(this.items().filter((b) => !(b.kind === kind && b.id === id)));
  }

  setNote(kind: BookmarkKind, id: number, note: string): void {
    this.commit(this.items().map((b) => (b.kind === kind && b.id === id ? { ...b, note: note.trim() } : b)));
  }

  private commit(next: Bookmark[]): void {
    this.items.set(next);
    try {
      globalThis.localStorage?.setItem(BOOKMARKS_KEY, JSON.stringify(next));
    } catch {
      // armazenamento indisponível (modo privado/quota): mantém apenas em memória
    }
  }
}
