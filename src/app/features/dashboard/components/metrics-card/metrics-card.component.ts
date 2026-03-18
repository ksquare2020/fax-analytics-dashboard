import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-metrics-card',
  imports: [DecimalPipe],
  templateUrl: './metrics-card.component.html',
  styleUrl: './metrics-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MetricsCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly tone = input<'neutral' | 'success' | 'danger'>('neutral');
  readonly suffix = input('');

  protected readonly cardClass = computed(() => `metric-card metric-card--${this.tone()}`);
}
