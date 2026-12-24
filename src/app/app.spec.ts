import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { BookmarksStore } from './core/services/bookmarks.store';
import { makeItem } from './testing/fixtures';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renderiza a marca e a navegação em pt-BR', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.brand')?.textContent).toContain('Órbita');
    const links = Array.from(el.querySelectorAll('.nav a')).map((a) => a.textContent?.trim());
    expect(links).toEqual(['Notícias', 'Blogs', 'Relatórios', 'Salvos']);
  });

  it('mostra o contador de salvos na navegação', async () => {
    const fixture = TestBed.createComponent(App);
    TestBed.inject(BookmarksStore).toggle(makeItem({ id: 1 }), 'article');
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.nav__badge')?.textContent?.trim()).toBe('1');
  });

  it('define rotas com carregamento lazy', () => {
    const lazy = routes.filter((r) => r.loadComponent).map((r) => r.path);
    expect(lazy).toEqual(['noticias', 'noticias/:id', 'blogs', 'relatorios', 'salvos']);
  });
});
