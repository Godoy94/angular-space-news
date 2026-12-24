import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_BASE } from '../../core/services/spaceflight-news.service';
import { INFO, makeItems, makePage } from '../../testing/fixtures';
import { NoticiasPage, SEARCH_DEBOUNCE_MS } from './noticias-page';

describe('NoticiasPage', () => {
  let fixture: ComponentFixture<NoticiasPage>;
  let http: HttpTestingController;
  let el: HTMLElement;

  const articles = () => http.match((r) => r.url === API_BASE + '/articles/');
  const flushInfo = () => http.expectOne(API_BASE + '/info/').flush(INFO);

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [NoticiasPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(NoticiasPage);
    el = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => http.verify());

  it('mostra skeletons enquanto carrega', async () => {
    await settle();
    expect(el.querySelector('app-skeleton-grid')).toBeTruthy();
    flushInfo();
    articles()[0].flush(makePage(makeItems(9), 90));
    await settle();
    expect(el.querySelector('app-skeleton-grid')).toBeFalsy();
  });

  it('renderiza o destaque e o feed com dados da API', async () => {
    await settle();
    flushInfo();
    const [req] = articles();
    expect(req.request.params.get('limit')).toBe('9');
    expect(req.request.params.get('offset')).toBe('0');
    expect(req.request.params.get('ordering')).toBe('-published_at');
    req.flush(makePage(makeItems(9), 90));
    await settle();

    expect(el.querySelector('.hero h2')?.textContent).toContain('Notícia 1');
    expect(el.querySelectorAll('app-article-card')).toHaveLength(8);
    expect(el.textContent).toContain('90 notícia(s) encontrada(s)');
  });

  it('preenche o filtro de veículos a partir de /v4/info/', async () => {
    await settle();
    flushInfo();
    articles()[0].flush(makePage(makeItems(2)));
    await settle();
    const options = Array.from(el.querySelectorAll('select option')).map((o) => o.textContent?.trim());
    expect(options).toEqual(['Todos os veículos', 'NASA', 'SpaceNews', 'ESA']);
  });

  it('mostra erro com botão de tentar novamente e recarrega', async () => {
    await settle();
    flushInfo();
    articles()[0].flush('falha', { status: 500, statusText: 'Server Error' });
    await settle();

    const retry = el.querySelector('app-state-message button') as HTMLButtonElement;
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Falha ao carregar notícias');
    expect(retry.textContent).toContain('Tentar novamente');

    retry.click();
    await settle();
    expect(el.querySelector('app-skeleton-grid')).toBeTruthy();
    articles()[0].flush(makePage(makeItems(3)));
    await settle();
    expect(el.querySelector('[role="alert"]')).toBeFalsy();
    expect(el.querySelector('.hero')).toBeTruthy();
  });

  it('mostra estado vazio quando a busca não retorna resultados', async () => {
    await settle();
    flushInfo();
    articles()[0].flush(makePage([], 0));
    await settle();
    expect(el.textContent).toContain('Nenhuma notícia encontrada');
    expect(el.querySelector('.hero')).toBeFalsy();
  });

  it('aplica a busca com debounce e volta para a página 1', async () => {
    vi.useFakeTimers();
    try {
      await settle();
      flushInfo();
      articles()[0].flush(makePage(makeItems(9), 90));
      await settle();

      const input = el.querySelector('input[type="search"]') as HTMLInputElement;
      input.value = 'artemis';
      input.dispatchEvent(new Event('input'));
      await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS - 50);
      expect(articles()).toHaveLength(0);

      await vi.advanceTimersByTimeAsync(60);
      const reqs = articles();
      expect(reqs).toHaveLength(1);
      expect(reqs[0].request.params.get('search')).toBe('artemis');
      expect(reqs[0].request.params.get('offset')).toBe('0');
      reqs[0].flush(makePage(makeItems(1), 1));
    } finally {
      vi.useRealTimers();
    }
  });

  it('filtra por veículo selecionado', async () => {
    await settle();
    flushInfo();
    articles()[0].flush(makePage(makeItems(9), 90));
    await settle();

    const select = el.querySelector('select') as HTMLSelectElement;
    select.value = 'NASA';
    select.dispatchEvent(new Event('change'));
    await settle();
    const [req] = articles();
    expect(req.request.params.get('news_site')).toBe('NASA');
    req.flush(makePage(makeItems(2)));
  });

  it('alterna a ordenação entre mais recentes e mais antigas', async () => {
    await settle();
    flushInfo();
    articles()[0].flush(makePage(makeItems(9), 90));
    await settle();

    const toggle = el.querySelector('.toggle') as HTMLButtonElement;
    expect(toggle.textContent).toContain('Mais recentes');
    toggle.click();
    await settle();
    const [req] = articles();
    expect(req.request.params.get('ordering')).toBe('published_at');
    req.flush(makePage(makeItems(9), 90));
    await settle();
    expect(toggle.textContent).toContain('Mais antigas');
  });

  it('filtra por lançamento associado', async () => {
    await settle();
    flushInfo();
    articles()[0].flush(makePage(makeItems(9), 90));
    await settle();

    const check = el.querySelector('.check input') as HTMLInputElement;
    check.click();
    await settle();
    const [req] = articles();
    expect(req.request.params.get('has_launch')).toBe('true');
    req.flush(makePage(makeItems(4)));
  });

  it('pagina usando limit e offset e esconde o destaque nas páginas seguintes', async () => {
    await settle();
    flushInfo();
    articles()[0].flush(makePage(makeItems(9), 30));
    await settle();

    const buttons = el.querySelectorAll<HTMLButtonElement>('.pager button');
    expect(buttons[0].disabled).toBe(true);
    expect(el.querySelector('.pager__info')?.textContent).toContain('Página 1 de 4');

    buttons[1].click();
    await settle();
    const [req] = articles();
    expect(req.request.params.get('offset')).toBe('9');
    req.flush(makePage(makeItems(9, 10), 30));
    await settle();
    expect(el.querySelector('.hero')).toBeFalsy();
    expect(el.querySelectorAll('app-article-card')).toHaveLength(9);
    expect(el.querySelector('.pager__info')?.textContent).toContain('Página 2 de 4');
  });

  it('limpa filtros a partir do estado vazio', async () => {
    await settle();
    flushInfo();
    articles()[0].flush(makePage(makeItems(9), 90));
    await settle();

    const select = el.querySelector('select') as HTMLSelectElement;
    select.value = 'ESA';
    select.dispatchEvent(new Event('change'));
    await settle();
    articles()[0].flush(makePage([], 0));
    await settle();

    const clear = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Limpar filtros'))!;
    clear.click();
    await settle();
    const [req] = articles();
    expect(req.request.params.has('news_site')).toBe(false);
    req.flush(makePage(makeItems(9), 90));
    await settle();
    expect(el.querySelector('.hero')).toBeTruthy();
  });
});
