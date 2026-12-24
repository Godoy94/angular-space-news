import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BookmarksStore } from '../../core/services/bookmarks.store';
import { makeItem } from '../../testing/fixtures';
import { SalvosPage } from './salvos-page';

describe('SalvosPage', () => {
  let fixture: ComponentFixture<SalvosPage>;
  let store: BookmarksStore;
  let el: HTMLElement;

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SalvosPage],
      providers: [provideRouter([])],
    }).compileComponents();
    store = TestBed.inject(BookmarksStore);
    fixture = TestBed.createComponent(SalvosPage);
    el = fixture.nativeElement as HTMLElement;
  });

  it('mostra estado vazio sem itens salvos', async () => {
    await settle();
    expect(el.textContent).toContain('Nenhum conteúdo salvo ainda');
  });

  it('lista os itens salvos', async () => {
    store.toggle(makeItem({ id: 1, title: 'Salva A' }), 'article');
    store.toggle(makeItem({ id: 2, title: 'Salva B' }), 'report');
    await settle();
    expect(el.querySelectorAll('.saved')).toHaveLength(2);
    expect(el.textContent).toContain('Salva A');
    expect(el.textContent).toContain('Relatório');
  });

  it('adiciona uma nota', async () => {
    store.toggle(makeItem({ id: 1 }), 'article');
    await settle();
    const add = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Adicionar nota'))!;
    add.click();
    await settle();
    const textarea = el.querySelector('textarea') as HTMLTextAreaElement;
    textarea.value = 'Ler no fim de semana';
    textarea.dispatchEvent(new Event('input'));
    await settle();
    const save = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Salvar nota'))!;
    save.click();
    await settle();
    expect(el.querySelector('.note')?.textContent).toContain('Ler no fim de semana');
    expect(store.bookmarks()[0].note).toBe('Ler no fim de semana');
  });

  it('remove um item e volta ao estado vazio', async () => {
    store.toggle(makeItem({ id: 1 }), 'article');
    await settle();
    (el.querySelector('.btn--danger') as HTMLButtonElement).click();
    await settle();
    expect(store.count()).toBe(0);
    expect(el.textContent).toContain('Nenhum conteúdo salvo ainda');
  });
});
