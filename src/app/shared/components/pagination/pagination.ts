import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { totalPages } from '../../../core/utils/format';

@Component({
  selector: 'app-pagination',
  template: `
    @if (pages() > 1) {
      <nav class="pager" aria-label="Paginação">
        <button type="button" class="btn" [disabled]="page() <= 1" (click)="go(page() - 1)">
          <span aria-hidden="true">‹</span> Anterior
        </button>
        <span class="pager__info" aria-live="polite">Página {{ page() }} de {{ pages() }}</span>
        <button type="button" class="btn" [disabled]="page() >= pages()" (click)="go(page() + 1)">
          Próxima <span aria-hidden="true">›</span>
        </button>
      </nav>
    }
  `,
  styles: `
    .pager { display: flex; gap: 1rem; align-items: center; justify-content: center; margin: 2rem 0 1rem; flex-wrap: wrap; }
    .pager__info { color: var(--muted); font-variant-numeric: tabular-nums; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly count = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly pageChange = output<number>();

  readonly pages = computed(() => totalPages(this.count(), this.pageSize()));

  go(target: number): void {
    if (target < 1 || target > this.pages() || target === this.page()) return;
    this.pageChange.emit(target);
  }
}
