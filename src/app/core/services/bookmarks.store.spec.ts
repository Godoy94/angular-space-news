import { TestBed } from '@angular/core/testing';
import { makeItem } from '../../testing/fixtures';
import { BOOKMARKS_KEY, BookmarksStore } from './bookmarks.store';

describe('BookmarksStore', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('começa vazio', () => {
    const store = TestBed.inject(BookmarksStore);
    expect(store.count()).toBe(0);
    expect(store.bookmarks()).toEqual([]);
  });

  it('salva e remove com toggle', () => {
    const store = TestBed.inject(BookmarksStore);
    const item = makeItem({ id: 7 });

    expect(store.toggle(item, 'article')).toBe(true);
    expect(store.isSaved('article', 7)).toBe(true);
    expect(store.count()).toBe(1);
    expect(store.bookmarks()[0].title).toBe(item.title);

    expect(store.toggle(item, 'article')).toBe(false);
    expect(store.isSaved('article', 7)).toBe(false);
    expect(store.count()).toBe(0);
  });

  it('diferencia tipos com o mesmo id', () => {
    const store = TestBed.inject(BookmarksStore);
    store.toggle(makeItem({ id: 3 }), 'article');
    store.toggle(makeItem({ id: 3 }), 'blog');
    expect(store.count()).toBe(2);
    store.remove('blog', 3);
    expect(store.isSaved('article', 3)).toBe(true);
    expect(store.isSaved('blog', 3)).toBe(false);
  });

  it('persiste no localStorage', () => {
    const store = TestBed.inject(BookmarksStore);
    store.toggle(makeItem({ id: 9 }), 'report');
    const raw = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) ?? '[]') as { id: number }[];
    expect(raw).toHaveLength(1);
    expect(raw[0].id).toBe(9);
  });

  it('restaura itens salvos anteriormente', () => {
    localStorage.setItem(
      BOOKMARKS_KEY,
      JSON.stringify([
        { kind: 'article', id: 1, title: 'A', note: '' },
        { kind: 'blog', id: 2, title: 'B', note: 'ler' },
        { invalido: true },
      ]),
    );
    const store = TestBed.inject(BookmarksStore);
    expect(store.count()).toBe(2);
    expect(store.bookmarks()[1].note).toBe('ler');
  });

  it('ignora JSON corrompido no localStorage', () => {
    localStorage.setItem(BOOKMARKS_KEY, '{nope');
    const store = TestBed.inject(BookmarksStore);
    expect(store.count()).toBe(0);
  });

  it('atualiza notas removendo espaços extras', () => {
    const store = TestBed.inject(BookmarksStore);
    store.toggle(makeItem({ id: 5 }), 'article');
    store.setNote('article', 5, '  revisar depois  ');
    expect(store.bookmarks()[0].note).toBe('revisar depois');
    const persisted = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) ?? '[]') as { note: string }[];
    expect(persisted[0].note).toBe('revisar depois');
  });

  it('adiciona os mais recentes no topo', () => {
    const store = TestBed.inject(BookmarksStore);
    store.toggle(makeItem({ id: 1 }), 'article');
    store.toggle(makeItem({ id: 2 }), 'article');
    expect(store.bookmarks().map((b) => b.id)).toEqual([2, 1]);
  });
});
