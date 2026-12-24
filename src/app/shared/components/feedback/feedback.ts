import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton-grid',
  template: `
    <div class="grid" role="status" aria-label="Carregando conteúdo">
      @for (n of placeholders(); track n) {
        <div class="skeleton" aria-hidden="true">
          <div class="skeleton__media shimmer"></div>
          <div class="skeleton__line shimmer"></div>
          <div class="skeleton__line shimmer short"></div>
        </div>
      }
      <span class="sr-only">Carregando…</span>
    </div>
  `,
  styles: `
    .skeleton { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; padding-bottom: 1rem; }
    .skeleton__media { aspect-ratio: 16 / 9; }
    .skeleton__line { height: .9rem; margin: 1rem 1rem 0; border-radius: 6px; }
    .skeleton__line.short { width: 60%; }
    .shimmer { background: linear-gradient(90deg, var(--surface-2) 25%, #26304f 50%, var(--surface-2) 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite; }
    @keyframes shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
    @media (prefers-reduced-motion: reduce) { .shimmer { animation: none; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonGrid {
  readonly amount = input(6);
  readonly placeholders = () => Array.from({ length: this.amount() }, (_, i) => i);
}
