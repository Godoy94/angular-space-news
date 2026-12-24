import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_BASE } from '../../core/services/spaceflight-news.service';
import { makeItems, makePage } from '../../testing/fixtures';
import { SEARCH_DEBOUNCE_MS } from '../noticias/noticias-page';
import { FeedPage } from './feed-page';

describe('FeedPage', () => {
  let fixture: ComponentFixture<FeedPage>;
  let http: HttpTestingController;
  let el: HTMLElement;

  async function create(kind: 'blogs' | 'reports') {
    await TestBed.configureTestingModule({
      imports: [FeedPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(FeedPage);
    fixture.componentRef.setInput('kind', kind);
    fixture.componentRef.setInput('heading', kind === 'blogs' ? 'Blogs' : 'Relatórios');
    el = fixture.nativeElement as HTMLElement;
    await settle();
  }

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => http.verify());

  it('carrega blogs de /v4/blogs/', async () => {
    await create('blogs');
    expect(el.querySelector('app-skeleton-grid')).toBeTruthy();
    const req = http.expectOne((r) => r.url === API_BASE + '/blogs/');
    req.flush(makePage(makeItems(9), 40));
    await settle();
    expect(el.querySelector('h1')?.textContent).toBe('Blogs');
    expect(el.querySelectorAll('app-article-card')).toHaveLength(9);
    expect(el.textContent).toContain('40 resultado(s)');
  });

  it('carrega relatórios de /v4/reports/ e pagina', async () => {
    await create('reports');
    http.expectOne((r) => r.url === API_BASE + '/reports/').flush(makePage(makeItems(9), 40));
    await settle();
    el.querySelectorAll<HTMLButtonElement>('.pager button')[1].click();
    await settle();
    const req = http.expectOne((r) => r.url === API_BASE + '/reports/');
    expect(req.request.params.get('offset')).toBe('9');
    req.flush(makePage(makeItems(9, 10), 40));
  });

  it('busca com debounce', async () => {
    await create('blogs');
    http.expectOne((r) => r.url === API_BASE + '/blogs/').flush(makePage(makeItems(3)));
    await settle();

    vi.useFakeTimers();
    try {
      const input = el.querySelector('input[type="search"]') as HTMLInputElement;
      input.value = 'iss';
      input.dispatchEvent(new Event('input'));
      await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS + 10);
      const req = http.expectOne((r) => r.url === API_BASE + '/blogs/');
      expect(req.request.params.get('search')).toBe('iss');
      req.flush(makePage([], 0));
    } finally {
      vi.useRealTimers();
    }
    await settle();
    expect(el.textContent).toContain('Nenhum resultado encontrado');
    expect(el.textContent).toContain('iss');
  });

  it('mostra erro e permite tentar novamente', async () => {
    await create('reports');
    http.expectOne((r) => r.url === API_BASE + '/reports/').flush('x', { status: 503, statusText: 'Unavailable' });
    await settle();
    expect(el.querySelector('[role="alert"]')).toBeTruthy();
    (el.querySelector('app-state-message button') as HTMLButtonElement).click();
    await settle();
    http.expectOne((r) => r.url === API_BASE + '/reports/').flush(makePage(makeItems(2)));
    await settle();
    expect(el.querySelector('[role="alert"]')).toBeFalsy();
    expect(el.querySelectorAll('app-article-card')).toHaveLength(2);
  });

  it('salva um blog na lista de leitura', async () => {
    await create('blogs');
    http.expectOne((r) => r.url === API_BASE + '/blogs/').flush(makePage(makeItems(1)));
    await settle();
    (el.querySelector('.btn--icon') as HTMLButtonElement).click();
    await settle();
    expect(localStorage.getItem('orbita-news:salvos')).toContain('"kind":"blog"');
  });
});
