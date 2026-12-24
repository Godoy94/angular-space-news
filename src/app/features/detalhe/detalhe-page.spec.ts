import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_BASE } from '../../core/services/spaceflight-news.service';
import { makeItem } from '../../testing/fixtures';
import { DetalhePage } from './detalhe-page';

describe('DetalhePage', () => {
  let fixture: ComponentFixture<DetalhePage>;
  let http: HttpTestingController;
  let el: HTMLElement;

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function create(id: string) {
    fixture = TestBed.createComponent(DetalhePage);
    fixture.componentRef.setInput('id', id);
    el = fixture.nativeElement as HTMLElement;
    await settle();
  }

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [DetalhePage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('mostra skeleton e depois o artigo completo', async () => {
    await create('41518');
    expect(el.querySelector('.detail-skeleton')).toBeTruthy();
    http.expectOne(API_BASE + '/articles/41518/').flush(
      makeItem({
        id: 41518,
        title: 'Cobertura ao vivo',
        authors: [
          { name: 'Ana', socials: null },
          { name: 'Bruno', socials: null },
        ],
        launches: [{ launch_id: '22e117bf-041c-49d5-9d09-7b180036e143', provider: 'Launch Library 2' }],
        events: [{ event_id: 394, provider: 'Launch Library 2' }],
      }),
    );
    await settle();
    expect(el.querySelector('h1')?.textContent).toContain('Cobertura ao vivo');
    expect(el.textContent).toContain('Ana, Bruno');
    expect(el.textContent).toContain('Lançamento 22e117bf');
    expect(el.textContent).toContain('Evento #394');
    const link = el.querySelector('.detail__actions a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('https://example.com/noticia-1');
    expect(link.getAttribute('rel')).toContain('noopener');
  });

  it('alterna o salvamento do artigo', async () => {
    await create('5');
    http.expectOne(API_BASE + '/articles/5/').flush(makeItem({ id: 5 }));
    await settle();
    const button = el.querySelector('.detail__actions button') as HTMLButtonElement;
    expect(button.textContent).toContain('Salvar para ler depois');
    button.click();
    await settle();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toContain('Salvo');
    button.click();
    await settle();
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('mostra "não encontrada" para 404', async () => {
    await create('99999999');
    http.expectOne(API_BASE + '/articles/99999999/').flush('nope', { status: 404, statusText: 'Not Found' });
    await settle();
    expect(el.textContent).toContain('Notícia não encontrada');
  });

  it('não chama a API para id inválido', async () => {
    await create('abc');
    http.expectNone(() => true);
    expect(el.textContent).toContain('Notícia não encontrada');
  });

  it('mostra erro e tenta novamente', async () => {
    await create('8');
    http.expectOne(API_BASE + '/articles/8/').flush('x', { status: 500, statusText: 'err' });
    await settle();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Falha ao carregar a notícia');
    (el.querySelector('app-state-message button') as HTMLButtonElement).click();
    await settle();
    http.expectOne(API_BASE + '/articles/8/').flush(makeItem({ id: 8, title: 'Recuperada' }));
    await settle();
    expect(el.querySelector('h1')?.textContent).toContain('Recuperada');
  });
});
