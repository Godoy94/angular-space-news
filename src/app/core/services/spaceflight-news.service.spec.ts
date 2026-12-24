import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { makeItem, makePage, INFO } from '../../testing/fixtures';
import { API_BASE, SpaceflightNewsService } from './spaceflight-news.service';

describe('SpaceflightNewsService', () => {
  let service: SpaceflightNewsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SpaceflightNewsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista artigos com limit e offset', () => {
    const page = makePage([makeItem()], 100);
    let received: unknown;
    service.list('articles', { limit: 9, offset: 18 }).subscribe((r) => (received = r));

    const req = http.expectOne((r) => r.url === API_BASE + '/articles/');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('limit')).toBe('9');
    expect(req.request.params.get('offset')).toBe('18');
    req.flush(page);
    expect(received).toEqual(page);
  });

  it('envia busca, veículo, ordenação e has_launch', () => {
    service
      .list('articles', {
        limit: 9,
        offset: 0,
        search: '  artemis ',
        news_site: 'NASA',
        ordering: 'published_at',
        has_launch: true,
      })
      .subscribe();

    const req = http.expectOne((r) => r.url === API_BASE + '/articles/');
    const p = req.request.params;
    expect(p.get('search')).toBe('artemis');
    expect(p.get('news_site')).toBe('NASA');
    expect(p.get('ordering')).toBe('published_at');
    expect(p.get('has_launch')).toBe('true');
    req.flush(makePage([]));
  });

  it('omite filtros vazios', () => {
    const params = SpaceflightNewsService.buildParams({ limit: 5, offset: 0, search: '   ', has_launch: false });
    expect(params.has('search')).toBe(false);
    expect(params.has('news_site')).toBe(false);
    expect(params.has('ordering')).toBe(false);
    expect(params.has('has_launch')).toBe(false);
  });

  it('usa o endpoint de blogs', () => {
    service.list('blogs', { limit: 9, offset: 0 }).subscribe();
    http.expectOne((r) => r.url === API_BASE + '/blogs/').flush(makePage([]));
  });

  it('usa o endpoint de relatórios', () => {
    service.list('reports', { limit: 9, offset: 0 }).subscribe();
    http.expectOne((r) => r.url === API_BASE + '/reports/').flush(makePage([]));
  });

  it('busca um artigo pelo id', () => {
    const item = makeItem({ id: 42 });
    let received: unknown;
    service.article(42).subscribe((r) => (received = r));
    http.expectOne(API_BASE + '/articles/42/').flush(item);
    expect(received).toEqual(item);
  });

  it('busca a lista de veículos em /info/', () => {
    let received: unknown;
    service.info().subscribe((r) => (received = r));
    http.expectOne(API_BASE + '/info/').flush(INFO);
    expect(received).toEqual(INFO);
  });

  it('propaga erros HTTP', () => {
    let status = 0;
    service.article(1).subscribe({ error: (e: { status: number }) => (status = e.status) });
    http.expectOne(API_BASE + '/articles/1/').flush('erro', { status: 500, statusText: 'Server Error' });
    expect(status).toBe(500);
  });
});
