import { AsyncPipe, DatePipe, NgFor } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ChartsComponent } from './components/charts/charts.component';
import { MetricsCardComponent } from './components/metrics-card/metrics-card.component';
import { DashboardService } from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  imports: [AsyncPipe, ChartsComponent, DatePipe, MetricsCardComponent, NgFor],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private readonly dashboardService = inject(DashboardService);

  protected readonly dashboardState$ = this.dashboardService.watchDashboard();
}
