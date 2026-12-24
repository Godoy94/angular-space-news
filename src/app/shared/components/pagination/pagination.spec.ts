import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Pagination } from './pagination';

describe('Pagination', () => {
  let fixture: ComponentFixture<Pagination>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Pagination] }).compileComponents();
    fixture = TestBed.createComponent(Pagination);
    el = fixture.nativeElement as HTMLElement;
  });

  it('não aparece quando há apenas uma página', async () => {
    fixture.componentRef.setInput('page', 1);
    fixture.componentRef.setInput('count', 5);
    fixture.componentRef.setInput('pageSize', 9);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.querySelector('.pager')).toBeFalsy();
  });

  it('emite a próxima página', async () => {
    fixture.componentRef.setInput('page', 2);
    fixture.componentRef.setInput('count', 30);
    fixture.componentRef.setInput('pageSize', 9);
    fixture.detectChanges();
    await fixture.whenStable();
    const emitted: number[] = [];
    fixture.componentInstance.pageChange.subscribe((p) => emitted.push(p));
    const [prev, next] = Array.from(el.querySelectorAll<HTMLButtonElement>('button'));
    next.click();
    prev.click();
    expect(emitted).toEqual([3, 1]);
  });

  it('desabilita próxima na última página', async () => {
    fixture.componentRef.setInput('page', 4);
    fixture.componentRef.setInput('count', 30);
    fixture.componentRef.setInput('pageSize', 9);
    fixture.detectChanges();
    await fixture.whenStable();
    const buttons = el.querySelectorAll<HTMLButtonElement>('button');
    expect(buttons[1].disabled).toBe(true);
    expect(buttons[0].disabled).toBe(false);
  });
});
