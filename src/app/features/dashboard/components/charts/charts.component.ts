import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgFor } from '@angular/common';

import { TimeSeriesPoint } from '../../../../models/dashboard.models';

interface PlotPoint {
  x: number;
  y: number;
  label: string;
  value: number;
}

@Component({
  selector: 'app-charts',
  imports: [NgFor],
  templateUrl: './charts.component.html',
  styleUrl: './charts.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartsComponent {
  readonly title = input.required<string>();
  readonly series = input.required<TimeSeriesPoint[]>();

  protected readonly chartWidth = 720;
  protected readonly chartHeight = 280;
  protected readonly padding = 32;

  protected readonly values = computed(() => this.series().map((point) => point.totalFaxes));
  protected readonly maxValue = computed(() => Math.max(...this.values(), 0));
  protected readonly minValue = computed(() => Math.min(...this.values(), 0));
  protected readonly plotPoints = computed<PlotPoint[]>(() => {
    const points = this.series();
    if (!points.length) {
      return [];
    }

    const range = Math.max(this.maxValue() - this.minValue(), 1);
    const usableWidth = this.chartWidth - this.padding * 2;
    const usableHeight = this.chartHeight - this.padding * 2;

    return points.map((point, index) => {
      const step = points.length > 1 ? usableWidth / (points.length - 1) : 0;
      const normalizedValue = (point.totalFaxes - this.minValue()) / range;

      return {
        x: this.padding + step * index,
        y: this.chartHeight - this.padding - normalizedValue * usableHeight,
        label: point.label,
        value: point.totalFaxes,
      };
    });
  });

  protected readonly linePath = computed(() => {
    const points = this.plotPoints();
    if (!points.length) {
      return '';
    }

    return points
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
      .join(' ');
  });

  protected readonly gridLines = computed(() =>
    Array.from({ length: 4 }, (_, index) => this.padding + ((this.chartHeight - this.padding * 2) / 3) * index),
  );
}
