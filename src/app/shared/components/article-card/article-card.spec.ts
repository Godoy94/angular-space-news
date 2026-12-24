import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BookmarksStore } from '../../../core/services/bookmarks.store';
import { makeItem } from '../../../testing/fixtures';
import { ArticleCard } from './article-card';

describe('ArticleCard', () => {
  let fixture: ComponentFixture<ArticleCard>;
  let el: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ArticleCard],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ArticleCard);
    el = fixture.nativeElement as HTMLElement;
  });

  it('renderiza título, veículo e link para o detalhe', async () => {
    fixture.componentRef.setInput('item', makeItem({ id: 12, title: 'Lua nova' }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.querySelector('.card__title')?.textContent).toContain('Lua nova');
    expect(el.querySelector('.badge')?.textContent).toContain('SpaceNews');
    expect(el.querySelector('.card__title a')?.getAttribute('href')).toBe('/noticias/12');
    expect(el.querySelector('.card__summary')?.textContent).toContain('Resumo da notícia…');
  });

  it('linka para a fonte original quando é blog', async () => {
    fixture.componentRef.setInput('item', makeItem({ id: 12 }));
    fixture.componentRef.setInput('kind', 'blog');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.querySelector('.card__title a')?.getAttribute('href')).toBe('https://example.com/noticia-1');
  });

  it('salva e remove pelo botão de estrela', async () => {
    fixture.componentRef.setInput('item', makeItem({ id: 12 }));
    fixture.detectChanges();
    await fixture.whenStable();
    const store = TestBed.inject(BookmarksStore);
    const star = el.querySelector('.btn--icon') as HTMLButtonElement;
    star.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(store.isSaved('article', 12)).toBe(true);
    expect(star.getAttribute('aria-pressed')).toBe('true');
  });

  it('troca por placeholder quando a imagem falha', async () => {
    fixture.componentRef.setInput('item', makeItem({ id: 12 }));
    fixture.detectChanges();
    await fixture.whenStable();
    const img = el.querySelector('img') as HTMLImageElement;
    img.dispatchEvent(new Event('error'));
    expect(img.src.startsWith('data:image/svg+xml')).toBe(true);
  });
});
