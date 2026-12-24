import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-state-message',
  template: `
    <div class="state" [class.state--error]="variant() === 'error'" [attr.role]="variant() === 'error' ? 'alert' : 'status'">
      <div class="state__icon" aria-hidden="true">{{ variant() === 'error' ? '🛰️' : '🔭' }}</div>
      <h2>{{ title() }}</h2>
      @if (message()) { <p>{{ message() }}</p> }
      @if (variant() === 'error') {
        <button type="button" class="btn btn--primary" (click)="retry.emit()">Tentar novamente</button>
      }
    </div>
  `,
  styles: `
    .state { text-align: center; padding: 3rem 1rem; background: var(--surface); border: 1px dashed var(--border); border-radius: var(--radius); margin: 1.5rem 0; }
    .state--error { border-color: var(--danger); }
    .state__icon { font-size: 2.5rem; }
    .state h2 { margin: .5rem 0; font-size: 1.25rem; }
    .state p { color: var(--muted); margin: 0 0 1.25rem; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StateMessage {
  readonly variant = input<'error' | 'empty'>('empty');
  readonly title = input.required<string>();
  readonly message = input('');
  readonly retry = output<void>();
}
